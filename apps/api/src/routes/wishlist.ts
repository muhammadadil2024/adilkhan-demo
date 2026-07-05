import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { asyncHandler, HttpError } from "../utils/http";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const items = await prisma.wishlistItem.findMany({
      where: { userId: req.auth!.sub },
      include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ items });
  })
);

router.post(
  "/",
  validateBody(z.object({ productId: z.string().min(1) })),
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: req.body.productId } });
    if (!product) throw new HttpError(404, "Product not found");
    const item = await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: req.auth!.sub, productId: req.body.productId } },
      update: {},
      create: { userId: req.auth!.sub, productId: req.body.productId },
    });
    res.status(201).json({ item });
  })
);

router.delete(
  "/:productId",
  asyncHandler(async (req, res) => {
    await prisma.wishlistItem.deleteMany({ where: { userId: req.auth!.sub, productId: req.params.productId } });
    res.json({ ok: true });
  })
);

export default router;
