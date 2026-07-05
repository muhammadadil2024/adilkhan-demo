# AdilKhan Commerce

A production-structured, multi-vendor e-commerce platform monorepo.

- **`apps/web`** — Next.js 15 (App Router, TypeScript, Tailwind CSS): customer storefront, admin dashboard, vendor dashboard. Dark/light mode, responsive, PWA manifest, SEO (sitemap, robots, Open Graph, JSON-LD structured data), skeleton loading, image optimization.
- **`apps/api`** — Express + TypeScript + Prisma + PostgreSQL REST API: JWT auth with rotating refresh tokens, role-based access control (CUSTOMER / VENDOR / ADMIN), products, variants, categories, brands, cart, wishlist, coupons, checkout, order tracking, reviews, Stripe payment intents, vendor payouts, audit logs, rate limiting, helmet, zod validation.
- **`docs/`** — SRS, design doc, database schema & ERD, API reference, installation, deployment, user & admin manuals.

## Quick start

Requirements: Node.js ≥ 20, PostgreSQL ≥ 14.

```bash
npm install

# Configure the API
cp apps/api/.env.example apps/api/.env
# edit DATABASE_URL in apps/api/.env

# Create schema + seed demo data
npm run prisma:generate
npx prisma migrate dev --schema apps/api/prisma/schema.prisma
npm run seed

# Run both apps (in separate terminals)
npm run dev:api   # http://localhost:4000
npm run dev:web   # http://localhost:3000
```

Demo logins (password `Password123!`):

| Role | Email |
|---|---|
| Admin | admin@example.com |
| Vendor | vendor@example.com |
| Customer | customer@example.com |

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run all workspaces in dev mode |
| `npm run build` | Build web + api |
| `npm run lint` | Lint all workspaces |
| `npm test` | Run tests |
| `npm run seed` | Seed demo data |

## Documentation

See [`docs/`](docs/):

1. [SRS](docs/01-srs.md) · 2. [Design Document](docs/02-design.md) · 3. [Database Schema & ERD](docs/03-database.md) · 4. [API Reference](docs/04-api.md) · 5. [Installation Guide](docs/05-installation.md) · 6. [Deployment Guide](docs/06-deployment.md) · 7. [User & Admin Manual](docs/07-manual.md)
