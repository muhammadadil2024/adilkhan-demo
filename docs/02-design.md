# Software Design Document (SDD)

## 1. Architecture Overview

```
┌───────────────────────────────┐        ┌──────────────────────────────┐
│  apps/web (Next.js 15)        │  HTTP  │  apps/api (Express + TS)     │
│  - Storefront (SSR/ISR)       │ ─────▶ │  - REST /api/*               │
│  - Admin dashboard (CSR)      │  JSON  │  - JWT auth + RBAC           │
│  - Vendor dashboard (CSR)     │        │  - zod validation            │
│  - /api/* rewrite proxy       │        │  - Prisma ORM                │
└───────────────────────────────┘        └───────────────┬──────────────┘
                                                         │
                                              ┌──────────▼──────────┐
                                              │  PostgreSQL         │
                                              └─────────────────────┘
External: Stripe (payment intents + webhook), Cloudinary/S3 (image hosting via URL)
```

- The web app rewrites `/api/*` to the API server (`API_URL`), so the browser talks same-origin and refresh cookies flow correctly.
- Server components fetch directly from `API_URL` with `next.revalidate` for ISR caching.

## 2. Folder Structure

```
apps/
  api/
    prisma/schema.prisma     # data model
    prisma/seed.ts           # demo data
    src/
      app.ts                 # express app assembly
      index.ts               # entrypoint
      config.ts              # env config
      middleware/            # auth (JWT/RBAC), validation, errors
      routes/                # auth, products, catalog, cart, wishlist,
                             # orders, reviews, addresses, notifications,
                             # payments, admin, vendor
      utils/                 # tokens, http helpers, pagination
  web/
    src/
      app/                   # App Router pages
        (auth)/              # login, register, forgot-password
        products/            # listing + [slug] detail
        cart/ checkout/ wishlist/
        account/             # profile, orders (+tracking), addresses
        admin/               # dashboard, orders, products, customers,
                             # vendors, coupons, reviews
        vendor/              # overview, products, orders, withdrawals, register
      components/            # Header, Footer, ProductCard, SearchBar, ThemeToggle
      lib/                   # api client, auth/cart contexts, types
docs/                        # this documentation set
```

## 3. Authentication Design
- **Access token**: JWT (HS256) with `sub`, `role`, `email`, 15 min TTL, stored in sessionStorage, sent as `Authorization: Bearer`.
- **Refresh token**: 48-byte random opaque token; only its SHA-256 hash is stored in DB. Delivered as httpOnly SameSite=Lax cookie scoped to `/api/auth`. **Rotated on every refresh**; revocation on logout and password reset.
- **RBAC**: `requireRole("ADMIN")` etc. middleware guards; UI additionally gates routes client-side.

## 4. Key Flows

### Checkout (transactional)
1. Validate cart non-empty and per-item stock.
2. Compute subtotal → coupon discount → shipping (free ≥ $50) → tax (8%).
3. In one Prisma transaction: create order + items + PENDING event, decrement stock, increment `soldCount` and coupon `usedCount`, clear cart.

### Payments
- Stripe: `POST /api/payments/stripe/intent` creates a PaymentIntent for the order total; webhook `payment_intent.succeeded` marks order PAID → PROCESSING.
- COD/PayPal: order placed with PENDING payment; PayPal capture is future work.

### Vendor lifecycle
register (PENDING) → admin approves (APPROVED) → publish products → sales accrue revenue → withdrawal request debits balance → admin approves/pays or rejects (refunds balance).

## 5. Error Handling
All route handlers wrapped in `asyncHandler`; central error middleware maps `ZodError` → 400 with details, `HttpError` → its status, unknown → 500 (message hidden in production).

## 6. Design Decisions
- Prisma `Decimal(12,2)` for all money; no floats in the API.
- Denormalized `ratingAvg`/`ratingCount`/`soldCount` on Product for cheap sorting; recomputed on review writes.
- Order items snapshot `name` and `unitPrice` at purchase time.
- Audit log rows are append-only.
