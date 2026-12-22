# CampusMart

Multi-vendor campus marketplace (COMSATS AWT CSC337 semester project).
Next.js 16 App Router, strict TypeScript, Tailwind, PostgreSQL + Prisma 7, Zod, own auth (bcrypt + JWT cookie), Vitest, Playwright.

Deployed URL: https://campusmart-beta-liard.vercel.app

## Setup

Requirements: Node.js 20.19+ and PostgreSQL 16 (local install, `docker compose up -d`, Neon or Supabase).

```bash
npm install                 # also runs "prisma generate"
cp .env.example .env.local  # then edit the values
npx prisma migrate dev      # create the tables
npm run images              # once: downloads real product photos + names (needs internet)
npx prisma db seed          # 50 vendors, 2,000 products, 500 buyers, 5,000 orders
npm run dev                 # http://localhost:3000
```

Seeded logins (password `password123`): `admin@campusmart.pk`, `vendor1@campusmart.pk` ... `vendor48@` (approved shops; `vendor49@`/`vendor50@` wait for approval), `buyer1@campusmart.pk` ... `buyer500@`.

After login each role lands on its own dashboard (`/account`, `/vendor/dashboard`, `/admin`) unless a `?next=` page was asked for.

Sellers register as a student, a student society or an outside seller. New shops start as PENDING; the admin approves or suspends them at `/admin/vendors` and can remove listings and reviews at `/admin/reports`. Vendors save products as draft, save (visible within the 60 s window) or **Publish now** (visible immediately).

## Environment variables

| Name | What it is |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Long random string used to sign login cookies |
| `REVALIDATE_SECRET` | Secret for `POST /api/revalidate` (header `x-revalidate-secret`) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, used in sitemap, robots and metadata |

## Scripts

| Command | Does |
|---|---|
| `npm run dev` / `build` / `start` | Run, build, run production build |
| `npm run lint` / `typecheck` | ESLint, TypeScript |
| `npm test` | 24 Vitest unit tests (`tests/`) |
| `npm run test:e2e` | Playwright flow: register, browse, add to cart, check out, view order (run `npm run build` and `npx playwright install chromium` first) |
| `npm run images` | Downloads product photos (DummyJSON demo API) to `public/products/` and names to `prisma/catalog.json` |
| `npm run concurrency` | 20 parallel checkouts on stock 5 with the real checkout code, proves no overselling (cleans up after itself) |
| `npm run analyze` | Turbopack bundle analyzer |
| `psql "$DATABASE_URL" -f scripts/explain.sql` | EXPLAIN ANALYZE for the 3 slow queries |

## Deploying (Vercel)

The project is deployed on Vercel with a free Prisma Postgres database (Vercel Storage), which sets `DATABASE_URL`. Add `AUTH_SECRET`, `REVALIDATE_SECRET` and `NEXT_PUBLIC_SITE_URL` in Project Settings, Environment Variables.

Vercel runs `npm run vercel-build`: it downloads the product photos, runs `prisma migrate deploy`, seeds only when `SEED_ON_DEPLOY=1` (set it for the first deploy only, because the seed empties every table), then `next build`. Every push to `main` deploys again.

Known limit: vendor image uploads are saved to the server's local `uploads/` folder, which Vercel does not keep between deploys. A real version would use blob storage (for example Vercel Blob).

## Where things are

```
prisma/schema.prisma      tables, indexes (money in cents)
prisma/seed.ts            seed data
src/proxy.ts              redirects logged-out users to /login?next=...
src/lib/auth.ts           sessions, requireRole (server-side role check)
src/lib/reserve.ts        atomic stock reservation (checkout + concurrency test)
src/lib/actions.ts        all Server Actions (Zod + role/ownership checks, revalidation)
src/lib/data.ts           cached queries with tags (unstable_cache)
src/lib/validation.ts     Zod schemas and small helpers
src/app/(shop)            public pages, shop layout, template.tsx, loading/error
src/app/(auth)            login, register (centred layout)
src/app/(dashboard)       account, vendor, admin (sidebar layouts, SSR)
src/app/_components       shared and client components
src/app/api               route handlers
```

## Rendering

| Route | Mode |
|---|---|
| `/` | ISR 60 s, data tag `products` |
| `/products` | Rendered per request (search params), DB results cached with tag `products`, keyset pagination (`after` / `before`) |
| `/products/[id]` | ISR 60 s, 20 newest pre-built, tag `product-<id>`, reviews streamed in `<Suspense>` |
| `/categories/[...path]` | ISR 60 s, top-level categories pre-built |
| `/vendors`, `/vendors/[slug]` | ISR 60 s, tag `vendor-<slug>` |
| `/help/[[...slug]]` | SSG (`generateStaticParams`, `dynamicParams = false`) |
| `/cart`, `/checkout` | SSR (reads the cart and login cookies) |
| `/account/*`, `/vendor/*`, `/admin/*` | SSR (dynamic, reads the login cookie) |
| Stock badge | CSR, SWR polling every 5 s from `/api/products/[id]/stock` |

Client components: `NavLink`, `MobileMenu`, `AccountMenu`, `CartLink`, `RoleFields`, `ErrorBox`, `SearchBox`, `StockBadge`, `WishlistButton`, `QtyPicker`, `FilterDrawer`, `ImageGallery`, `PasswordInput`, `ErrorText`, plus `error.tsx` / `global-error.tsx`.

## AI use

Large parts of this code were generated with AI help (Claude) and must be declared in the report.
