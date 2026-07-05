import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { prisma } from "../prisma";
import { asyncHandler, getPagination, HttpError } from "../utils/http";

const router = Router();

const registerSchema = z.object({
  storeName: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(2000).optional(),
});

router.post(
  "/register",
  requireAuth,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.vendor.findUnique({ where: { userId: req.auth!.sub } });
    if (existing) throw new HttpError(409, "Vendor account already exists");
    const vendor = await prisma.$transaction(async (tx) => {
      const created = await tx.vendor.create({ data: { ...req.body, userId: req.auth!.sub } });
      await tx.user.update({ where: { id: req.auth!.sub }, data: { role: "VENDOR" } });
      return created;
    });
    res.status(201).json({ vendor, message: "Vendor registration submitted for approval. Please log in again to refresh your role." });
  })
);

router.use(requireAuth, requireRole("VENDOR", "ADMIN"));

async function getVendor(userId: string) {
  const vendor = await prisma.vendor.findUnique({ where: { userId } });
  if (!vendor) throw new HttpError(404, "Vendor profile not found");
  return vendor;
}

router.get(
  "/me",
  asyncHandler(async (req, res) => {
    res.json({ vendor: await getVendor(req.auth!.sub) });
  })
);

router.get(
  "/analytics",
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    const [productCount, orderItems] = await Promise.all([
      prisma.product.count({ where: { vendorId: vendor.id } }),
      prisma.orderItem.findMany({
        where: { product: { vendorId: vendor.id }, order: { status: { notIn: ["CANCELLED", "RETURNED"] } } },
        select: { unitPrice: true, quantity: true },
      }),
    ]);
    const revenue = orderItems.reduce((sum, i) => sum.add(i.unitPrice.mul(i.quantity)), new Prisma.Decimal(0));
    const unitsSold = orderItems.reduce((sum, i) => sum + i.quantity, 0);
    res.json({ productCount, revenue, unitsSold, balance: vendor.balance, status: vendor.status });
  })
);

const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  sku: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0).default(0),
  categoryId: z.string().min(1),
  brandId: z.string().nullable().optional(),
  images: z.array(z.object({ url: z.string().url(), alt: z.string().optional() })).default([]),
});

router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    const { page, limit, skip, take } = getPagination(req);
    const where = { vendorId: vendor.id };
    const [items, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take, orderBy: { createdAt: "desc" }, include: { images: { take: 1 }, category: true } }),
      prisma.product.count({ where }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.post(
  "/products",
  validateBody(productSchema),
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    if (vendor.status !== "APPROVED") throw new HttpError(403, "Vendor account is not approved yet");
    const { images, ...data } = req.body;
    const product = await prisma.product.create({
      data: {
        ...data,
        vendorId: vendor.id,
        images: { create: images.map((img: { url: string; alt?: string }, i: number) => ({ ...img, position: i })) },
      },
      include: { images: true },
    });
    res.status(201).json({ product });
  })
);

router.put(
  "/products/:id",
  validateBody(productSchema.partial()),
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    const existing = await prisma.product.findFirst({ where: { id: req.params.id, vendorId: vendor.id } });
    if (!existing) throw new HttpError(404, "Product not found");
    const { images, ...data } = req.body;
    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...data,
        ...(images
          ? { images: { deleteMany: {}, create: images.map((img: { url: string; alt?: string }, i: number) => ({ ...img, position: i })) } }
          : {}),
      },
      include: { images: true },
    });
    res.json({ product });
  })
);

router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    const { page, limit, skip, take } = getPagination(req);
    const where = { items: { some: { product: { vendorId: vendor.id } } } };
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { items: { where: { product: { vendorId: vendor.id } } } },
      }),
      prisma.order.count({ where }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.post(
  "/withdrawals",
  validateBody(z.object({ amount: z.number().positive() })),
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    const amount = new Prisma.Decimal(req.body.amount);
    if (vendor.balance.lt(amount)) throw new HttpError(400, "Insufficient balance");
    const withdrawal = await prisma.$transaction(async (tx) => {
      await tx.vendor.update({ where: { id: vendor.id }, data: { balance: { decrement: amount } } });
      return tx.withdrawal.create({ data: { vendorId: vendor.id, amount } });
    });
    res.status(201).json({ withdrawal });
  })
);

router.get(
  "/withdrawals",
  asyncHandler(async (req, res) => {
    const vendor = await getVendor(req.auth!.sub);
    const items = await prisma.withdrawal.findMany({ where: { vendorId: vendor.id }, orderBy: { createdAt: "desc" } });
    res.json({ items });
  })
);

export default router;
