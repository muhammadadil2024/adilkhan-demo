# User & Admin Manual

## Customer Guide

### Shopping
- **Browse**: Home page shows categories, flash sale, featured, best sellers, and new arrivals. "All Products" offers filters (category, brand, price, rating, stock, sale) and sorting.
- **Search**: Type in the header search bar for instant autocomplete suggestions; press Enter for full results.
- **Product page**: Switch gallery images, pick color/size variants, check stock and specs, read reviews.

### Buying
1. Add items to cart (sign in required). Adjust quantity, save items for later, or remove them.
2. Proceed to checkout: pick a saved address or enter a new one, choose payment (Cash on Delivery, Stripe card, PayPal), optionally apply a coupon (`WELCOME10`, `SAVE20`) and add notes.
3. Place order — you land on the order page with a live tracking stepper (Pending → Processing → Packed → Shipped → Out for Delivery → Delivered).
4. Cancel from the order page while the order is Pending/Processing.

### Account
**My Account** → Profile, Orders (history + tracking), Addresses (add/delete, set default), Wishlist (move items to cart). Write one review per purchased product from its product page.

## Vendor Guide
1. Sign in and choose **Become a Seller** (header menu) — submit store name and description.
2. Wait for admin approval; sign in again to refresh your role, then open **Vendor Dashboard**.
3. **My Products**: create products (name, SKU, category, price, stock, image URL). Publishing requires an approved store.
4. **Orders**: see orders containing your products.
5. **Withdrawals**: request payouts against your balance; track their status.

## Admin Guide
Sign in as an admin → **Admin Dashboard**.
- **Dashboard**: revenue, order/customer/product/vendor counts, recent orders, top products.
- **Orders**: filter by status; change status inline (drives the customer tracking view).
- **Products**: search, create, deactivate products.
- **Customers**: directory with order counts.
- **Vendors**: approve, suspend, or re-approve stores; review withdrawal requests via API (`PATCH /api/admin/withdrawals/:id`).
- **Coupons**: create percentage/fixed coupons with min subtotal and max uses; toggle active.
- **Reviews**: approve/unapprove customer reviews.
- Every admin action is written to the audit log (`GET /api/admin/audit-logs`).

## Demo accounts
Password for all: `Password123!`
- admin@example.com · vendor@example.com · customer@example.com
