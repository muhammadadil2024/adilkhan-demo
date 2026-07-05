import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../prisma";
import { asyncHandler, HttpError } from "../utils/http";
import {
  generateOpaqueToken,
  hashToken,
  refreshTokenExpiry,
  signAccessToken,
} from "../utils/tokens";
import { validateBody } from "../middleware/validate";
import { requireAuth } from "../middleware/auth";
import { config } from "../config";

const router = Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50, standardHeaders: true });
router.use(authLimiter);

const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const REFRESH_COOKIE = "refresh_token";

function setRefreshCookie(res: import("express").Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: config.nodeEnv === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: config.jwt.refreshTtlDays * 24 * 60 * 60 * 1000,
  });
}

async function issueTokens(res: import("express").Response, user: { id: string; role: import("@prisma/client").Role; email: string }) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role, email: user.email });
  const refreshToken = generateOpaqueToken();
  await prisma.refreshToken.create({
    data: { tokenHash: hashToken(refreshToken), userId: user.id, expiresAt: refreshTokenExpiry() },
  });
  setRefreshCookie(res, refreshToken);
  return accessToken;
}

router.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new HttpError(409, "Email already registered");
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { name, email, passwordHash } });
    const verifyToken = generateOpaqueToken();
    await prisma.emailVerificationToken.create({
      data: { tokenHash: hashToken(verifyToken), userId: user.id, expiresAt: new Date(Date.now() + 24 * 3600_000) },
    });
    // In production, send verifyToken via email provider here.
    const accessToken = await issueTokens(res, user);
    res.status(201).json({
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified },
    });
  })
);

router.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }
    const accessToken = await issueTokens(res, user);
    res.json({
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified },
    });
  })
);

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) throw new HttpError(401, "Missing refresh token");
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new HttpError(401, "Invalid refresh token");
    }
    // Rotate: revoke old, issue new
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    const accessToken = await issueTokens(res, stored.user);
    res.json({ accessToken });
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(token), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
    res.json({ ok: true });
  })
);

router.post(
  "/forgot-password",
  validateBody(z.object({ email: z.string().email() })),
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { email: req.body.email } });
    if (user) {
      const token = generateOpaqueToken();
      await prisma.passwordResetToken.create({
        data: { tokenHash: hashToken(token), userId: user.id, expiresAt: new Date(Date.now() + 3600_000) },
      });
      // In production, send token via email provider here.
    }
    res.json({ ok: true, message: "If the email exists, a reset link has been sent." });
  })
);

router.post(
  "/reset-password",
  validateBody(z.object({ token: z.string().min(1), password: z.string().min(8).max(128) })),
  asyncHandler(async (req, res) => {
    const stored = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(req.body.token) } });
    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new HttpError(400, "Invalid or expired reset token");
    }
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    await prisma.$transaction([
      prisma.user.update({ where: { id: stored.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({ where: { id: stored.id }, data: { usedAt: new Date() } }),
      prisma.refreshToken.updateMany({ where: { userId: stored.userId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    res.json({ ok: true });
  })
);

router.post(
  "/verify-email",
  validateBody(z.object({ token: z.string().min(1) })),
  asyncHandler(async (req, res) => {
    const stored = await prisma.emailVerificationToken.findUnique({ where: { tokenHash: hashToken(req.body.token) } });
    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new HttpError(400, "Invalid or expired verification token");
    }
    await prisma.$transaction([
      prisma.user.update({ where: { id: stored.userId }, data: { emailVerified: true } }),
      prisma.emailVerificationToken.update({ where: { id: stored.id }, data: { usedAt: new Date() } }),
    ]);
    res.json({ ok: true });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.auth!.sub },
      select: { id: true, name: true, email: true, role: true, emailVerified: true, avatarUrl: true, phone: true, createdAt: true },
    });
    if (!user) throw new HttpError(404, "User not found");
    res.json({ user });
  })
);

export default router;
