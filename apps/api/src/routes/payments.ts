import { Router } from "express";
import Stripe from "stripe";
import { z } from "zod";
import { config } from "../config";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { prisma } from "../prisma";
import { asyncHandler, HttpError } from "../utils/http";

const router = Router();

const stripe = config.stripeSecretKey ? new Stripe(config.stripeSecretKey) : null;

router.post(
  "/stripe/intent",
  requireAuth,
  validateBody(z.object({ orderId: z.string().min(1) })),
  asyncHandler(async (req, res) => {
    if (!stripe) throw new HttpError(503, "Stripe is not configured (set STRIPE_SECRET_KEY)");
    const order = await prisma.order.findFirst({ where: { id: req.body.orderId, userId: req.auth!.sub } });
    if (!order) throw new HttpError(404, "Order not found");
    if (order.paymentStatus === "PAID") throw new HttpError(400, "Order already paid");

    const intent = await stripe.paymentIntents.create({
      amount: Math.round(order.total.toNumber() * 100),
      currency: "usd",
      metadata: { orderId: order.id, orderNumber: order.orderNumber },
      automatic_payment_methods: { enabled: true },
    });
    await prisma.order.update({ where: { id: order.id }, data: { paymentIntentId: intent.id } });
    res.json({ clientSecret: intent.client_secret });
  })
);

// Stripe webhook (raw body handled in index.ts)
router.post(
  "/stripe/webhook",
  asyncHandler(async (req, res) => {
    if (!stripe) throw new HttpError(503, "Stripe is not configured");
    const event = req.body as Stripe.Event;
    if (event.type === "payment_intent.succeeded") {
      const intent = event.data.object as Stripe.PaymentIntent;
      const orderId = intent.metadata?.orderId;
      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: "PAID",
            status: "PROCESSING",
            events: { create: { status: "PROCESSING", note: "Payment received" } },
          },
        });
      }
    }
    res.json({ received: true });
  })
);

export default router;
