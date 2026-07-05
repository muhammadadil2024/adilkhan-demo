import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT ?? "4000", 10),
  nodeEnv: process.env.NODE_ENV ?? "development",
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? "dev-access-secret-change-me",
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? "dev-refresh-secret-change-me",
    accessTtl: process.env.JWT_ACCESS_TTL ?? "15m",
    refreshTtlDays: parseInt(process.env.JWT_REFRESH_TTL_DAYS ?? "30", 10),
  },
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(","),
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  taxRate: parseFloat(process.env.TAX_RATE ?? "0.08"),
  freeShippingThreshold: parseFloat(process.env.FREE_SHIPPING_THRESHOLD ?? "50"),
  flatShippingCost: parseFloat(process.env.FLAT_SHIPPING_COST ?? "5.99"),
};
