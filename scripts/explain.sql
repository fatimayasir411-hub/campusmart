-- Slow-query evidence for the report. Run in psql:  psql "$DATABASE_URL" -f scripts/explain.sql
-- Step 1: drop the indexes and run these to get the "before" plans,
-- Step 2: run `npx prisma migrate reset` (re-creates indexes + seed) and run again for "after".

-- 1) Products in a category sorted by price (index: products(categoryId, priceCents))
EXPLAIN ANALYZE SELECT id, title, "priceCents" FROM products WHERE "categoryId" = 7 ORDER BY "priceCents" LIMIT 24;

-- 2) A user's orders, newest first (index: orders(userId, createdAt))
EXPLAIN ANALYZE SELECT id, status, "totalCents" FROM orders WHERE "userId" = 100 ORDER BY "createdAt" DESC LIMIT 50;

-- 3) Order items for a vendor's products (indexes: order_items(productId), products(vendorId))
EXPLAIN ANALYZE SELECT oi.id FROM order_items oi JOIN products p ON p.id = oi."productId" WHERE p."vendorId" = 3;

-- Keyset vs offset pagination on a deep page
EXPLAIN ANALYZE SELECT id FROM products ORDER BY id DESC OFFSET 1900 LIMIT 20;
EXPLAIN ANALYZE SELECT id FROM products WHERE id < 100 ORDER BY id DESC LIMIT 20;
