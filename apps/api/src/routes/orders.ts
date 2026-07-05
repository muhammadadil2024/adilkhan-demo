import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { config } from "../config";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { prisma } from "../prisma";
import { asyncHandler, getPagination, HttpError } from "../utils/http";

const router = Router();
router.use(requireAuth);

const addressSchema = z.object({
  fullName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().optional(),
});

const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  paymentProvider: z.enum(["STRIPE", "PAYPAL", "COD"]).default("STRIPE"),
  couponCode: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

function orderNumber(): string {
  return `ORD-${Date.now()}-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;
}

router.post(
  "/checkout",
  validateBody(checkoutSchema),
  asyncHandler(async (req, res) => {
    const userId = req.auth!.sub;
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { where: { savedForLater: false }, include: { product: true, variant: true } } },
    });
    if (!cart || cart.items.length === 0) throw new HttpError(400, "Cart is empty");

    for (const item of cart.items) {
      const available = item.variant ? item.variant.stock : item.product.stock;
      if (available < item.quantity) {
        throw new HttpError(409, `Insufficient stock for ${item.product.name}`);
      }
    }

    let subtotal = new Prisma.Decimal(0);
    for (const item of cart.items) {
      const unit = item.variant ? item.variant.price : item.product.price;
      subtotal = subtotal.add(unit.mul(item.quantity));
    }

    let discount = new Prisma.Decimal(0);
    let couponId: string | undefined;
    if (req.body.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: req.body.couponCode.toUpperCase() } });
      const now = new Date();
      if (
        !coupon ||
        !coupon.isActive ||
        (coupon.startsAt && coupon.startsAt > now) ||
        (coupon.expiresAt && coupon.expiresAt < now) ||
        (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) ||
        (coupon.minSubtotal && subtotal.lt(coupon.minSubtotal))
      ) {
        throw new HttpError(400, "Invalid or expired coupon");
      }
      discount =
        coupon.discountType === "PERCENTAGE"
          ? subtotal.mul(coupon.discountValue).div(100)
          : Prisma.Decimal.min(coupon.discountValue, subtotal);
      couponId = coupon.id;
    }

    const discounted = subtotal.sub(discount);
    const shippingCost = discounted.gte(config.freeShippingThreshold)
      ? new Prisma.Decimal(0)
      : new Prisma.Decimal(config.flatShippingCost);
    const tax = discounted.mul(config.taxRate).toDecimalPlaces(2);
    const total = discounted.add(shippingCost).add(tax);

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber: orderNumber(),
          userId,
          paymentProvider: req.body.paymentProvider,
          subtotal,
          discount,
          shippingCost,
          tax,
          total,
          couponId,
          shippingAddress: req.body.shippingAddress,
          notes: req.body.notes,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              name: item.variant ? `${item.product.name} (${item.variant.name})` : item.product.name,
              unitPrice: item.variant ? item.variant.price : item.product.price,
              quantity: item.quantity,
            })),
          },
          events: { create: { status: "PENDING", note: "Order placed" } },
        },
        include: { items: true },
      });

      for (const item of cart.items) {
        if (item.variantId) {
          await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: item.quantity } } });
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.variantId ? 0 : item.quantity }, soldCount: { increment: item.quantity } },
        });
      }
      if (couponId) {
        await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
      }
      await tx.cartItem.deleteMany({ where: { cartId: cart.id, savedForLater: false } });
      return created;
    });

    res.status(201).json({ order });
  })
);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req);
    const where = { userId: req.auth!.sub };
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        include: { items: true },
      }),
      prisma.order.count({ where }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.auth!.sub },
      include: { items: true, events: { orderBy: { createdAt: "asc" } }, coupon: true },
    });
    if (!order) throw new HttpError(404, "Order not found");
    res.json({ order });
  })
);

router.post(
  "/:id/cancel",
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: req.auth!.sub } });
    if (!order) throw new HttpError(404, "Order not found");
    if (!["PENDING", "PROCESSING"].includes(order.status)) {
      throw new HttpError(400, "Order can no longer be cancelled");
    }
    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", events: { create: { status: "CANCELLED", note: "Cancelled by customer" } } },
    });
    res.json({ order: updated });
  })
);

export default router;
