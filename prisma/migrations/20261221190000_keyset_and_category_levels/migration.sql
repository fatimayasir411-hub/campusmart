-- CreateIndex
CREATE INDEX "products_priceCents_id_idx" ON "products"("priceCents", "id");

-- Third category level: books/engineering/mechanics (does nothing on an empty database; the seed adds it there)
INSERT INTO "categories" ("name", "slug", "path", "parentId")
SELECT 'Engineering', 'engineering', 'books/engineering', "id" FROM "categories" WHERE "path" = 'books'
ON CONFLICT DO NOTHING;
INSERT INTO "categories" ("name", "slug", "path", "parentId")
SELECT 'Mechanics', 'mechanics', 'books/engineering/mechanics', "id" FROM "categories" WHERE "path" = 'books/engineering'
ON CONFLICT DO NOTHING;
UPDATE "products" SET "categoryId" = (SELECT "id" FROM "categories" WHERE "path" = 'books/engineering/mechanics')
WHERE "title" = 'Engineering Mechanics: Statics' AND EXISTS (SELECT 1 FROM "categories" WHERE "path" = 'books/engineering/mechanics');
