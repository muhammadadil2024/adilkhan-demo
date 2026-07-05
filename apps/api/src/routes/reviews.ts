import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { prisma } from "../prisma";
import { asyncHandler, HttpError } from "../utils/http";

const router = Router();

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  body: z.string().max(5000).optional(),
});

router.post(
  "/",
  requireAuth,
  validateBody(reviewSchema),
  asyncHandler(async (req, res) => {
    const { productId, rating, title, body } = req.body;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new HttpError(404, "Product not found");

    const review = await prisma.review.upsert({
      where: { productId_userId: { productId, userId: req.auth!.sub } },
      update: { rating, title, body },
      create: { productId, userId: req.auth!.sub, rating, title, body },
    });

    const agg = await prisma.review.aggregate({
      where: { productId, isApproved: true },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: productId },
      data: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count },
    });

    res.status(201).json({ review });
  })
);

router.get(
  "/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await prisma.review.findMany({
      where: { userId: req.auth!.sub },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ items });
  })
);

export default router;
