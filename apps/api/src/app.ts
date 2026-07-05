import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config";
import { errorHandler, notFoundHandler } from "./middleware/error";
import addressesRouter from "./routes/addresses";
import adminRouter from "./routes/admin";
import authRouter from "./routes/auth";
import cartRouter from "./routes/cart";
import catalogRouter from "./routes/catalog";
import notificationsRouter from "./routes/notifications";
import ordersRouter from "./routes/orders";
import paymentsRouter from "./routes/payments";
import productsRouter from "./routes/products";
import reviewsRouter from "./routes/reviews";
import vendorRouter from "./routes/vendor";
import wishlistRouter from "./routes/wishlist";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  if (config.nodeEnv !== "test") app.use(morgan("tiny"));
  app.use(rateLimit({ windowMs: 60 * 1000, max: 300, standardHeaders: true }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/auth", authRouter);
  app.use("/api/products", productsRouter);
  app.use("/api", catalogRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/wishlist", wishlistRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/reviews", reviewsRouter);
  app.use("/api/addresses", addressesRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/payments", paymentsRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/vendor", vendorRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
