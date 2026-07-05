# Database Schema & ER Diagram

PostgreSQL via Prisma. Authoritative schema: [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma).

## ER Diagram

```mermaid
erDiagram
    User ||--o{ Address : has
    User ||--o{ Order : places
    User ||--o{ Review : writes
    User ||--o{ WishlistItem : saves
    User ||--o| Cart : owns
    User ||--o{ RefreshToken : holds
    User ||--o| Vendor : "may be"
    User ||--o{ Notification : receives
    User ||--o{ AuditLog : performs

    Vendor ||--o{ Product : sells
    Vendor ||--o{ Withdrawal : requests

    Category ||--o{ Product : contains
    Category ||--o{ Category : "parent of"
    Brand ||--o{ Product : brands

    Product ||--o{ ProductImage : has
    Product ||--o{ ProductVariant : has
    Product ||--o{ Review : receives
    Product ||--o{ CartItem : "in"
    Product ||--o{ OrderItem : "in"
    Product ||--o{ WishlistItem : "in"

    Cart ||--o{ CartItem : contains
    Coupon ||--o{ Order : discounts
    Order ||--o{ OrderItem : contains
    Order ||--o{ OrderEvent : tracks
    ProductVariant ||--o{ CartItem : selects
    ProductVariant ||--o{ OrderItem : selects
```

## Enums
- `Role`: CUSTOMER, VENDOR, ADMIN
- `OrderStatus`: PENDING, PROCESSING, PACKED, SHIPPED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED, RETURNED
- `PaymentStatus`: PENDING, PAID, FAILED, REFUNDED
- `PaymentProvider`: STRIPE, PAYPAL, COD
- `DiscountType`: PERCENTAGE, FIXED
- `VendorStatus`: PENDING, APPROVED, SUSPENDED
- `WithdrawalStatus`: REQUESTED, APPROVED, PAID, REJECTED

## Notable columns & indexes
- Money: `Decimal(12,2)` everywhere (`price`, `total`, `balance`, …).
- Security tokens (`RefreshToken`, `PasswordResetToken`, `EmailVerificationToken`) store SHA-256 hashes only, with expiry and use/revocation timestamps.
- `Product` denormalizes `ratingAvg`, `ratingCount`, `soldCount`; indexed on `(categoryId)`, `(brandId)`, `(vendorId)`, `(isActive, isFeatured)`.
- `Order.shippingAddress` is a JSON snapshot; `OrderItem` snapshots `name`/`unitPrice`.
- Uniques: `User.email`, `Product.slug/sku`, `Coupon.code`, `Review(productId,userId)`, `WishlistItem(userId,productId)`, `CartItem(cartId,productId,variantId)`.

## Migrations
```bash
npx prisma migrate dev --schema apps/api/prisma/schema.prisma    # dev
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma # prod
npm run seed                                                     # demo data
```
