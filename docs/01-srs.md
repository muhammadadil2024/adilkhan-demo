# Software Requirements Specification (SRS)

## 1. Purpose
AdilKhan Commerce is a multi-vendor e-commerce platform serving three actor types: **Customers**, **Vendors**, and **Admins**. It provides a storefront, vendor seller portal, and administrative back office over a shared REST API.

## 2. Actors & Roles
| Role | Capabilities |
|---|---|
| Guest | Browse catalog, search, filter, view products & reviews |
| Customer | All guest features + cart, wishlist, checkout, coupons, order tracking, reviews, addresses |
| Vendor | Customer features + store registration, product management, order visibility, revenue analytics, withdrawal requests |
| Admin | Full control: analytics, products, categories, orders, customers, vendors, coupons, banners, review moderation, audit logs, withdrawal approval |

## 3. Functional Requirements

### 3.1 Authentication (FR-A)
- FR-A1 Register with name/email/password (bcrypt, cost 12)
- FR-A2 Login issuing a short-lived JWT access token (15m) and rotating httpOnly refresh cookie (30d)
- FR-A3 Logout revokes refresh token
- FR-A4 Forgot/reset password via hashed one-time tokens
- FR-A5 Email verification via hashed one-time tokens
- FR-A6 Role-based access control middleware

### 3.2 Catalog (FR-C)
- FR-C1 Product listing with pagination
- FR-C2 Filters: category, brand, price range, rating, stock, discount, flash-sale, color, size
- FR-C3 Sorting: newest, price asc/desc, popularity, rating
- FR-C4 Instant search with autocomplete suggestions
- FR-C5 Product detail: multi-image gallery, variants (color/size), SKU, stock, specifications, reviews, related products
- FR-C6 SEO metadata per product (meta title/description, slug, JSON-LD)

### 3.3 Cart & Checkout (FR-O)
- FR-O1 Add/update/remove cart items, quantity control, save-for-later
- FR-O2 Coupon validation (percentage/fixed, min subtotal, max uses, date windows)
- FR-O3 Shipping estimate (free above threshold) and tax calculation
- FR-O4 Checkout with saved or new address, payment method choice (Stripe/PayPal/COD), order notes
- FR-O5 Stock validation and atomic decrement at order placement
- FR-O6 Order lifecycle: PENDING → PROCESSING → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED (or CANCELLED/RETURNED), with event history
- FR-O7 Customer-initiated cancellation while PENDING/PROCESSING

### 3.4 Vendor (FR-V)
- FR-V1 Vendor registration with admin approval workflow
- FR-V2 Product CRUD scoped to own store (publishing gated on approval)
- FR-V3 Revenue/unit analytics and balance
- FR-V4 Withdrawal requests; admin approves/pays/rejects (rejection refunds balance)

### 3.5 Admin (FR-M)
- FR-M1 Dashboard KPIs: revenue, orders, customers, products, vendors, top products, recent orders
- FR-M2 CRUD: products, categories, coupons, banners
- FR-M3 Order status management
- FR-M4 Customer directory, vendor approval/suspension
- FR-M5 Review moderation
- FR-M6 Immutable audit log of admin actions

## 4. Non-Functional Requirements
- **Security**: helmet headers, CORS allowlist, rate limiting (global + stricter on auth), zod input validation, parameterized queries via Prisma, hashed tokens at rest, httpOnly SameSite cookies.
- **Performance**: SSR + ISR (60s revalidation) on storefront, paginated APIs, indexed queries, Next.js image optimization and lazy loading, skeleton loading states.
- **Accessibility**: semantic HTML, ARIA labels on interactive controls, keyboard-accessible forms, WCAG-conscious contrast in both themes.
- **Scalability**: stateless API (horizontal scaling), PostgreSQL with connection pooling, CDN-ready static assets.

## 5. Future-Ready (stubbed/planned)
Social login (Google/Apple), Apple/Google Pay, voice & image search, SMS notifications, live chat/AI chatbot, gift cards, loyalty points, abandoned-cart recovery, Redis caching, bulk CSV/Excel import.
