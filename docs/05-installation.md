# Installation Guide

## Prerequisites
- Node.js ≥ 20 and npm ≥ 10
- PostgreSQL ≥ 14 (local, Docker, or a cloud instance)

## 1. Clone & install
```bash
git clone https://github.com/muhammadadil2024/adilkhan-demo.git
cd adilkhan-demo
npm install
```

## 2. Database
Local Docker option:
```bash
docker run -d --name ecommerce-pg -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ecommerce -p 5432:5432 postgres:16
```

## 3. Configure the API
```bash
cp apps/api/.env.example apps/api/.env
```
Edit `apps/api/.env`:
- `DATABASE_URL` — your PostgreSQL connection string
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — long random strings
- `STRIPE_SECRET_KEY` — optional, enables card payments
- `CORS_ORIGINS` — comma-separated allowed origins (default `http://localhost:3000`)

## 4. Migrate & seed
```bash
npm run prisma:generate
npx prisma migrate dev --schema apps/api/prisma/schema.prisma
npm run seed
```

## 5. Run
```bash
npm run dev:api   # API on :4000
npm run dev:web   # Web on :3000
```
The web app proxies `/api/*` to `API_URL` (default `http://localhost:4000`).

## 6. Verify
- http://localhost:4000/api/health → `{"status":"ok"}`
- http://localhost:3000 → storefront with seeded products
- Sign in as `admin@example.com` / `Password123!` → /admin

## Quality checks
```bash
npm run lint
npm test
npm run build
```
