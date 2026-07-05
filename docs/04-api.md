# API Reference

Base URL: `http://localhost:4000` (all routes under `/api`). JSON in/out. Authenticated routes require `Authorization: Bearer <accessToken>`. Errors: `{ "error": string, "details"?: object }`.

## Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /register | – | `{name,email,password}` → `{accessToken,user}` + refresh cookie |
| POST | /login | – | `{email,password}` → `{accessToken,user}` + refresh cookie |
| POST | /refresh | cookie | Rotates refresh token → `{accessToken}` |
| POST | /logout | cookie | Revokes refresh token |
| POST | /forgot-password | – | `{email}` (always 200) |
| POST | /reset-password | – | `{token,password}` |
| POST | /verify-email | – | `{token}` |
| GET | /me | ✓ | Current user profile |

## Catalog
| Method | Path | Description |
|---|---|---|
| GET | /api/products | Query: `search, category, brand, minPrice, maxPrice, minRating, inStock, onSale, featured, flashSale, color, size, sort(newest\|price_asc\|price_desc\|popularity\|rating), page, limit` → paginated |
| GET | /api/products/suggestions?q= | Autocomplete (top 8) |
| GET | /api/products/:slug | Full product incl. images, variants, reviews, vendor |
| GET | /api/products/:slug/related | Same-category products |
| GET | /api/categories | Category tree |
| GET | /api/brands | All brands |
| GET | /api/banners | Active banners |

## Cart — `/api/cart` (auth)
| Method | Path | Description |
|---|---|---|
| GET | / | Get (or create) my cart |
| POST | /items | `{productId, variantId?, quantity}` |
| PATCH | /items/:itemId | `{quantity?, savedForLater?}` |
| DELETE | /items/:itemId | Remove item |

## Wishlist — `/api/wishlist` (auth)
GET `/` · POST `/` `{productId}` · DELETE `/:productId`

## Orders — `/api/orders` (auth)
| Method | Path | Description |
|---|---|---|
| POST | /checkout | `{shippingAddress, paymentProvider(STRIPE\|PAYPAL\|COD), couponCode?, notes?}` → creates order transactionally |
| GET | / | My orders (paginated) |
| GET | /:id | Order with items + event timeline |
| POST | /:id/cancel | While PENDING/PROCESSING |

## Reviews — `/api/reviews` (auth)
POST `/` `{productId, rating(1-5), title?, body?}` (upsert) · GET `/mine`

## Addresses — `/api/addresses` (auth)
GET `/` · POST `/` · PUT `/:id` · DELETE `/:id`

## Payments — `/api/payments`
POST `/stripe/intent` `{orderId}` → `{clientSecret}` (auth) · POST `/stripe/webhook` (Stripe events)

## Vendor — `/api/vendor`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /register | user | `{storeName, slug, description?}` → PENDING vendor, role→VENDOR |
| GET | /me, /analytics | vendor | Profile / revenue, units, balance |
| GET/POST/PUT | /products | vendor | Own-product CRUD (publish requires APPROVED) |
| GET | /orders | vendor | Orders containing own products |
| GET/POST | /withdrawals | vendor | List / request payout |

## Admin — `/api/admin` (ADMIN only)
| Area | Endpoints |
|---|---|
| Analytics | GET /analytics |
| Products | GET/POST /products, PUT/DELETE /products/:id (delete = deactivate) |
| Categories | GET/POST /categories, PUT /categories/:id |
| Orders | GET /orders?status=, PATCH /orders/:id/status `{status, note?}` |
| Customers | GET /customers |
| Vendors | GET /vendors, PATCH /vendors/:id/status |
| Coupons | GET/POST /coupons, PUT /coupons/:id |
| Banners | GET/POST /banners, PUT /banners/:id |
| Reviews | GET /reviews, PATCH /reviews/:id `{isApproved}` |
| Withdrawals | GET /withdrawals, PATCH /withdrawals/:id `{status}` |
| Audit | GET /audit-logs |

## Rate limits
Global 300 req/min/IP; auth endpoints 50 req/15min/IP.
