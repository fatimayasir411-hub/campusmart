// Read queries. unstable_cache keeps results in the Next.js data cache with tags,
// so a server action can call revalidateTag/updateTag("products") to refresh them.
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const PAGE_SIZE = 24;

// Only published products from approved vendors are shown to the public
const visible = { status: "PUBLISHED", vendor: { status: "APPROVED" } } satisfies Prisma.ProductWhereInput;

const cardSelect = {
  id: true,
  title: true,
  priceCents: true,
  stock: true,
  images: { select: { url: true }, take: 1 },
  vendor: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export const getCategories = unstable_cache(
  () => db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true, parentId: true } }),
  ["categories"],
  { tags: ["categories"], revalidate: 3600 },
);

export const getLatestProducts = unstable_cache(
  () => db.product.findMany({ where: visible, select: cardSelect, orderBy: { id: "desc" }, take: 8 }),
  ["latest-products"],
  { tags: ["products"], revalidate: 60 },
);

// A category slug also matches its sub-categories (up to 3 levels)
export const inCategory = (slug: string): Prisma.ProductWhereInput => ({
  category: { OR: [{ slug }, { parent: { slug } }, { parent: { parent: { slug } } }] },
});

type Query = { q?: string; category?: string; min?: number; max?: number; sort: string; page: number; after?: string; before?: string };

// Keyset pagination: the link carries the last row's "price_id" and we ask for rows AFTER it
// (WHERE price > x OR (price = x AND id > y)), so deep pages stay fast. No OFFSET is used.
export const cursorOf = (p: { priceCents: number; id: number }) => `${p.priceCents}_${p.id}`;

export const searchProducts = unstable_cache(
  async (query: Query) => {
    const where: Prisma.ProductWhereInput = {
      ...visible,
      ...(query.category ? inCategory(query.category) : {}),
      title: query.q ? { contains: query.q, mode: "insensitive" } : undefined,
      priceCents: { gte: query.min ? query.min * 100 : undefined, lte: query.max ? query.max * 100 : undefined },
    };
    const back = !query.after && !!query.before; // "Previous": read backwards, then flip the rows
    const dir = (query.sort === "price_asc") !== back ? "asc" : "desc";
    const op = dir === "asc" ? "gt" : "lt";
    const byPrice = query.sort !== "new";
    const [price, id] = (query.after ?? query.before ?? "").split("_").map(Number);
    const keyset: Prisma.ProductWhereInput = !id ? {} : byPrice
      ? { OR: [{ priceCents: { [op]: price } }, { priceCents: price, id: { [op]: id } }] }
      : { id: { [op]: id } };
    const [items, total] = await Promise.all([
      db.product.findMany({
        where: { AND: [where, keyset] },
        orderBy: byPrice ? [{ priceCents: dir }, { id: dir }] : { id: dir },
        select: cardSelect,
        take: PAGE_SIZE,
      }),
      db.product.count({ where }),
    ]);
    return { items: back ? items.reverse() : items, total };
  },
  ["search-products"],
  { tags: ["products"], revalidate: 60 },
);

export const getProduct = (id: number) =>
  unstable_cache(
    () =>
      db.product.findFirst({
        where: { id, ...visible },
        select: {
          id: true, title: true, description: true, priceCents: true, stock: true, vendorId: true,
          images: { select: { id: true, url: true } },
          vendor: { select: { name: true, slug: true } },
          category: { select: { name: true, path: true } },
        },
      }),
    ["product", String(id)],
    { tags: ["products", `product-${id}`], revalidate: 60 },
  )();

// N+1 fix: _count gets every vendor's product count in ONE query,
// instead of one extra count query per vendor inside a loop.
export const getVendors = unstable_cache(
  () =>
    db.vendor.findMany({
      where: { status: "APPROVED" },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, description: true, sellerType: true, _count: { select: { products: true } } },
    }),
  ["vendors"],
  { tags: ["vendors", "products"], revalidate: 60 },
);

export const getVendor = (slug: string) =>
  unstable_cache(
    () =>
      db.vendor.findFirst({
        where: { slug, status: "APPROVED" },
        select: {
          name: true, slug: true, description: true, sellerType: true, department: true,
          products: { where: { status: "PUBLISHED" }, select: cardSelect, take: 24, orderBy: { id: "desc" } },
        },
      }),
    ["vendor", slug],
    { tags: ["vendors", "products", `vendor-${slug}`], revalidate: 60 },
  )();

// Looks up the FULL path ("books/engineering/mechanics"), so a wrong parent gives a 404
export const getCategoryProducts = (path: string) =>
  unstable_cache(
    async () => {
      const category = await db.category.findUnique({
        where: { path },
        select: { name: true, slug: true, children: { select: { name: true, slug: true } } },
      });
      if (!category) return null;
      // products in this category or any of its sub-categories
      const products = await db.product.findMany({
        where: { ...visible, ...inCategory(category.slug) },
        select: cardSelect,
        take: 24,
        orderBy: { id: "desc" },
      });
      return { ...category, products };
    },
    ["category", path],
    { tags: ["categories", "products"], revalidate: 60 },
  )();

// Reviews are not cached: they stream in through <Suspense>
export function getReviews(productId: number) {
  return db.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true, rating: true, comment: true, user: { select: { name: true } } },
  });
}
