import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { prisma } from "../prisma";
import { asyncHandler, HttpError } from "../utils/http";

const router = Router();
router.use(requireAuth);

const addressSchema = z.object({
  label: z.string().max(50).default("Home"),
  fullName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().optional(),
  isDefault: z.boolean().default(false),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const items = await prisma.address.findMany({ where: { userId: req.auth!.sub }, orderBy: { isDefault: "desc" } });
    res.json({ items });
  })
);

router.post(
  "/",
  validateBody(addressSchema),
  asyncHandler(async (req, res) => {
    if (req.body.isDefault) {
      await prisma.address.updateMany({ where: { userId: req.auth!.sub }, data: { isDefault: false } });
    }
    const address = await prisma.address.create({ data: { ...req.body, userId: req.auth!.sub } });
    res.status(201).json({ address });
  })
);

router.put(
  "/:id",
  validateBody(addressSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.auth!.sub } });
    if (!existing) throw new HttpError(404, "Address not found");
    if (req.body.isDefault) {
      await prisma.address.updateMany({ where: { userId: req.auth!.sub }, data: { isDefault: false } });
    }
    const address = await prisma.address.update({ where: { id: existing.id }, data: req.body });
    res.json({ address });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.address.deleteMany({ where: { id: req.params.id, userId: req.auth!.sub } });
    res.json({ ok: true });
  })
);

export default router;
