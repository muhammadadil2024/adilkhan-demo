import { Prisma } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler, getPagination, HttpError } from "../utils/http";

const router = Router();

const SORTS: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  price_asc: { price: "asc" },
  price_desc: { price: "desc" },
  popularity: { soldCount: "desc" },
  rating: { ratingAvg: "desc" },
};

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { page, limit, skip, take } = getPagination(req);
    const q = req.query;
    const where: Prisma.ProductWhereInput = { isActive: true };

    if (q.search) {
      where.OR = [
        { name: { contains: String(q.search), mode: "insensitive" } },
        { description: { contains: String(q.search), mode: "insensitive" } },
      ];
    }
    if (q.category) where.category = { slug: String(q.category) };
    if (q.brand) where.brand = { slug: String(q.brand) };
    if (q.minPrice || q.maxPrice) {
      where.price = {
        ...(q.minPrice ? { gte: new Prisma.Decimal(String(q.minPrice)) } : {}),
        ...(q.maxPrice ? { lte: new Prisma.Decimal(String(q.maxPrice)) } : {}),
      };
    }
    if (q.minRating) where.ratingAvg = { gte: parseFloat(String(q.minRating)) };
    if (q.inStock === "true") where.stock = { gt: 0 };
    if (q.onSale === "true") where.compareAtPrice = { not: null };
    if (q.featured === "true") where.isFeatured = true;
    if (q.flashSale === "true") where.isFlashSale = true;
    if (q.color) where.variants = { some: { color: { equals: String(q.color), mode: "insensitive" } } };
    if (q.size) where.variants = { some: { size: { equals: String(q.size), mode: "insensitive" } } };

    const orderBy = SORTS[String(q.sort ?? "newest")] ?? SORTS.newest;

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take,
        include: { images: { orderBy: { position: "asc" }, take: 2 }, category: true, brand: true },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  })
);

router.get(
  "/suggestions",
  asyncHandler(async (req, res) => {
    const search = String(req.query.q ?? "").trim();
    if (!search) return res.json({ items: [] });
    const items = await prisma.product.findMany({
      where: { isActive: true, name: { contains: search, mode: "insensitive" } },
      select: { id: true, name: true, slug: true, price: true, images: { take: 1, orderBy: { position: "asc" } } },
      take: 8,
    });
    res.json({ items });
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        images: { orderBy: { position: "asc" } },
        variants: true,
        category: true,
        brand: true,
        vendor: { select: { id: true, storeName: true, slug: true } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 20,
          include: { user: { select: { name: true } } },
        },
      },
    });
    if (!product || !product.isActive) throw new HttpError(404, "Product not found");
    res.json({ product });
  })
);

router.get(
  "/:slug/related",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) throw new HttpError(404, "Product not found");
    const items = await prisma.product.findMany({
      where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
      include: { images: { take: 1, orderBy: { position: "asc" } } },
      take: 8,
      orderBy: { soldCount: "desc" },
    });
    res.json({ items });
  })
);

export default router;
