import { OrderStatus, Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { prisma } from "../prisma";
import { asyncHandler, getPagination, HttpError } from "../utils/http";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

async function audit(userId: string, action: string, entity: string, entityId?: string, metadata?: Prisma.InputJsonValue) {
  await prisma.auditLog.create({ data: { userId, action, entity, entityId, metadata } });
}

// ---------- Analytics ----------
router.get(
  "/analytics",
  asyncHandler(async (_req, res) => {
    const [orderAgg, customers, products, vendors, recentOrders, topProducts] = await Promise.all([
      prisma.order.aggregate({
        where: { status: { notIn: ["CANCELLED", "RETURNED"] } },
        _sum: { total: true },
        _count: true,
      }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.count(),
      prisma.vendor.count(),
      prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { user: { select: { name: true, email: true } } } }),
      prisma.product.findMany({ orderBy: { soldCount: "desc" }, take: 10, select: { id: true, name: true, soldCount: true, price: true } }),
    ]);
    res.json({
      revenue: orderAgg._sum.total ?? 0,
      orderCount: orderAgg._count,
      customers,
      products,
      vendors,
      recentOrders,
      topProducts,
    });
  })
);

// ---------- Products ----------
const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  sku: z.string().min(1),
  description: z.string().min(1),
  specifications: z.record(z.string()).optional(),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isFlashSale: z.boolean().default(false),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  categoryId: z.string().min(1),
  brandId: z.string().nullable().optional(),
  vendorId: z.string().nullable().optional(),
  images: z.array(z.object({ url: z.string().url(), alt: z.string().optional() })).default([]),
});

router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req);
    const where: Prisma.ProductWhereInput = req.query.search
      ? { name: { contains: String(req.query.search), mode: "insensitive" } }
      : {};
    const [items, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take, orderBy: { createdAt: "desc" }, include: { category: true, images: { take: 1 } } }),
      prisma.product.count({ where }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.post(
  "/products",
  validateBody(productSchema),
  asyncHandler(async (req, res) => {
    const { images, ...data } = req.body;
    const product = await prisma.product.create({
      data: { ...data, images: { create: images.map((img: { url: string; alt?: string }, i: number) => ({ ...img, position: i })) } },
      include: { images: true },
    });
    await audit(req.auth!.sub, "create", "product", product.id);
    res.status(201).json({ product });
  })
);

router.put(
  "/products/:id",
  validateBody(productSchema.partial()),
  asyncHandler(async (req, res) => {
    const { images, ...data } = req.body;
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        ...data,
        ...(images
          ? { images: { deleteMany: {}, create: images.map((img: { url: string; alt?: string }, i: number) => ({ ...img, position: i })) } }
          : {}),
      },
      include: { images: true },
    });
    await audit(req.auth!.sub, "update", "product", product.id);
    res.json({ product });
  })
);

router.delete(
  "/products/:id",
  asyncHandler(async (req, res) => {
    await prisma.product.update({ where: { id: req.params.id }, data: { isActive: false } });
    await audit(req.auth!.sub, "deactivate", "product", req.params.id);
    res.json({ ok: true });
  })
);

// ---------- Categories ----------
const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  parentId: z.string().nullable().optional(),
});

router.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    res.json({ items: await prisma.category.findMany({ orderBy: { name: "asc" } }) });
  })
);

router.post(
  "/categories",
  validateBody(categorySchema),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.create({ data: req.body });
    await audit(req.auth!.sub, "create", "category", category.id);
    res.status(201).json({ category });
  })
);

router.put(
  "/categories/:id",
  validateBody(categorySchema.partial()),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.update({ where: { id: req.params.id }, data: req.body });
    await audit(req.auth!.sub, "update", "category", category.id);
    res.json({ category });
  })
);

// ---------- Orders ----------
router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req);
    const where: Prisma.OrderWhereInput = req.query.status ? { status: String(req.query.status) as OrderStatus } : {};
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } }, items: true },
      }),
      prisma.order.count({ where }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.patch(
  "/orders/:id/status",
  validateBody(z.object({ status: z.nativeEnum(OrderStatus), note: z.string().optional() })),
  asyncHandler(async (req, res) => {
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        status: req.body.status,
        events: { create: { status: req.body.status, note: req.body.note } },
      },
    });
    await audit(req.auth!.sub, "update-status", "order", order.id, { status: req.body.status });
    res.json({ order });
  })
);

// ---------- Customers ----------
router.get(
  "/customers",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req);
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        skip,
        take,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, email: true, emailVerified: true, createdAt: true, _count: { select: { orders: true } } },
      }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

// ---------- Vendors ----------
router.get(
  "/vendors",
  asyncHandler(async (_req, res) => {
    const items = await prisma.vendor.findMany({
      include: { user: { select: { name: true, email: true } }, _count: { select: { products: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ items });
  })
);

router.patch(
  "/vendors/:id/status",
  validateBody(z.object({ status: z.enum(["PENDING", "APPROVED", "SUSPENDED"]) })),
  asyncHandler(async (req, res) => {
    const vendor = await prisma.vendor.update({ where: { id: req.params.id }, data: { status: req.body.status } });
    await audit(req.auth!.sub, "update-status", "vendor", vendor.id, { status: req.body.status });
    res.json({ vendor });
  })
);

// ---------- Coupons ----------
const couponSchema = z.object({
  code: z.string().min(3).max(30).transform((s) => s.toUpperCase()),
  description: z.string().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().positive(),
  minSubtotal: z.number().positive().nullable().optional(),
  maxUses: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  startsAt: z.coerce.date().nullable().optional(),
  expiresAt: z.coerce.date().nullable().optional(),
});

router.get(
  "/coupons",
  asyncHandler(async (_req, res) => {
    res.json({ items: await prisma.coupon.findMany({ orderBy: { code: "asc" } }) });
  })
);

router.post(
  "/coupons",
  validateBody(couponSchema),
  asyncHandler(async (req, res) => {
    const coupon = await prisma.coupon.create({ data: req.body });
    await audit(req.auth!.sub, "create", "coupon", coupon.id);
    res.status(201).json({ coupon });
  })
);

router.put(
  "/coupons/:id",
  validateBody(couponSchema.partial()),
  asyncHandler(async (req, res) => {
    const coupon = await prisma.coupon.update({ where: { id: req.params.id }, data: req.body });
    await audit(req.auth!.sub, "update", "coupon", coupon.id);
    res.json({ coupon });
  })
);

// ---------- Banners ----------
const bannerSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  imageUrl: z.string().url(),
  linkUrl: z.string().optional(),
  position: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

router.get(
  "/banners",
  asyncHandler(async (_req, res) => {
    res.json({ items: await prisma.banner.findMany({ orderBy: { position: "asc" } }) });
  })
);

router.post(
  "/banners",
  validateBody(bannerSchema),
  asyncHandler(async (req, res) => {
    const banner = await prisma.banner.create({ data: req.body });
    await audit(req.auth!.sub, "create", "banner", banner.id);
    res.status(201).json({ banner });
  })
);

router.put(
  "/banners/:id",
  validateBody(bannerSchema.partial()),
  asyncHandler(async (req, res) => {
    const banner = await prisma.banner.update({ where: { id: req.params.id }, data: req.body });
    res.json({ banner });
  })
);

// ---------- Reviews moderation ----------
router.get(
  "/reviews",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req);
    const [items, total] = await Promise.all([
      prisma.review.findMany({
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } }, product: { select: { name: true, slug: true } } },
      }),
      prisma.review.count(),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.patch(
  "/reviews/:id",
  validateBody(z.object({ isApproved: z.boolean() })),
  asyncHandler(async (req, res) => {
    const review = await prisma.review.update({ where: { id: req.params.id }, data: { isApproved: req.body.isApproved } });
    await audit(req.auth!.sub, "moderate", "review", review.id, { isApproved: req.body.isApproved });
    res.json({ review });
  })
);

// ---------- Audit logs ----------
router.get(
  "/audit-logs",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req, 50);
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({ skip, take, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } } } }),
      prisma.auditLog.count(),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

// ---------- Withdrawals ----------
router.get(
  "/withdrawals",
  asyncHandler(async (_req, res) => {
    const items = await prisma.withdrawal.findMany({
      include: { vendor: { select: { storeName: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ items });
  })
);

router.patch(
  "/withdrawals/:id",
  validateBody(z.object({ status: z.enum(["APPROVED", "PAID", "REJECTED"]) })),
  asyncHandler(async (req, res) => {
    const withdrawal = await prisma.withdrawal.findUnique({ where: { id: req.params.id } });
    if (!withdrawal) throw new HttpError(404, "Withdrawal not found");
    const updated = await prisma.$transaction(async (tx) => {
      if (req.body.status === "REJECTED" && withdrawal.status !== "REJECTED") {
        await tx.vendor.update({ where: { id: withdrawal.vendorId }, data: { balance: { increment: withdrawal.amount } } });
      }
      return tx.withdrawal.update({ where: { id: withdrawal.id }, data: { status: req.body.status } });
    });
    await audit(req.auth!.sub, "update-status", "withdrawal", updated.id, { status: req.body.status });
    res.json({ withdrawal: updated });
  })
);

export default router;
