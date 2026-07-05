# Deployment Guide

## Topology
- **Frontend** (`apps/web`) → Vercel
- **API** (`apps/api`) → Render / Railway / AWS (any Node host)
- **Database** → managed PostgreSQL (Neon, Supabase, RDS, Railway)

## 1. Database
Provision PostgreSQL and note the connection string. Apply migrations from CI or a one-off shell:
```bash
DATABASE_URL=... npx prisma migrate deploy --schema apps/api/prisma/schema.prisma
DATABASE_URL=... npm run seed   # optional demo data
```

## 2. API on Render/Railway
- Root directory: repo root; build: `npm install && npm run prisma:generate && npm run build -w apps/api`
- Start: `node apps/api/dist/src/index.js`
- Environment: `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV=production`, `CORS_ORIGINS=https://your-site.vercel.app`, `STRIPE_SECRET_KEY` (optional), `PORT` (provided by host)
- Set the Stripe webhook endpoint to `https://<api-host>/api/payments/stripe/webhook`.

## 3. Frontend on Vercel
- Root directory: `apps/web`
- Environment: `API_URL=https://<api-host>`, `NEXT_PUBLIC_SITE_URL=https://<your-site>`
- The `/api/*` rewrite proxies browser calls to the API so auth cookies work same-origin.

## 4. Production checklist
- [ ] Strong unique JWT secrets, rotated periodically
- [ ] HTTPS everywhere (hosts terminate TLS)
- [ ] `CORS_ORIGINS` restricted to the real frontend origin
- [ ] Database backups + connection pooling (e.g. PgBouncer/Neon pooler)
- [ ] Stripe webhook signing-secret verification enabled before going live
- [ ] Error monitoring (Sentry) and uptime checks on `/api/health`
- [ ] CDN caching for images (Cloudinary/S3 + CloudFront)
