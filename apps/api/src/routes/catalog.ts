import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../utils/http";

const router = Router();

router.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    const items = await prisma.category.findMany({
      where: { parentId: null },
      include: { children: true },
      orderBy: { name: "asc" },
    });
    res.json({ items });
  })
);

router.get(
  "/brands",
  asyncHandler(async (_req, res) => {
    const items = await prisma.brand.findMany({ orderBy: { name: "asc" } });
    res.json({ items });
  })
);

router.get(
  "/banners",
  asyncHandler(async (_req, res) => {
    const items = await prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { position: "asc" },
    });
    res.json({ items });
  })
);

export default router;
