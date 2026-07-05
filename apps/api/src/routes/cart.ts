import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { asyncHandler, HttpError } from "../utils/http";

const router = Router();
router.use(requireAuth);

const cartInclude = {
  items: {
    include: {
      product: { include: { images: { orderBy: { position: "asc" as const }, take: 1 } } },
      variant: true,
    },
  },
};

async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: cartInclude,
  });
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.auth!.sub);
    res.json({ cart });
  })
);

const addItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(99).default(1),
});

router.post(
  "/items",
  validateBody(addItemSchema),
  asyncHandler(async (req, res) => {
    const { productId, variantId, quantity } = req.body;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isActive) throw new HttpError(404, "Product not found");
    const cart = await getOrCreateCart(req.auth!.sub);
    const existing = cart.items.find((i) => i.productId === productId && i.variantId === (variantId ?? null));
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity, savedForLater: false },
      });
    } else {
      await prisma.cartItem.create({ data: { cartId: cart.id, productId, variantId, quantity } });
    }
    res.status(201).json({ cart: await getOrCreateCart(req.auth!.sub) });
  })
);

const updateItemSchema = z.object({
  quantity: z.number().int().min(1).max(99).optional(),
  savedForLater: z.boolean().optional(),
});

router.patch(
  "/items/:itemId",
  validateBody(updateItemSchema),
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.auth!.sub);
    const item = cart.items.find((i) => i.id === req.params.itemId);
    if (!item) throw new HttpError(404, "Cart item not found");
    await prisma.cartItem.update({ where: { id: item.id }, data: req.body });
    res.json({ cart: await getOrCreateCart(req.auth!.sub) });
  })
);

router.delete(
  "/items/:itemId",
  asyncHandler(async (req, res) => {
    const cart = await getOrCreateCart(req.auth!.sub);
    const item = cart.items.find((i) => i.id === req.params.itemId);
    if (!item) throw new HttpError(404, "Cart item not found");
    await prisma.cartItem.delete({ where: { id: item.id } });
    res.json({ cart: await getOrCreateCart(req.auth!.sub) });
  })
);

export default router;
