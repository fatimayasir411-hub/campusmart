import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [products, vendors, categories] = await Promise.all([
    db.product.findMany({ select: { id: true }, take: 1000 }),
    db.vendor.findMany({ select: { slug: true } }),
    db.category.findMany({ select: { path: true } }),
  ]);
  return [
    { url: site },
    { url: `${site}/products` },
    { url: `${site}/vendors` },
    ...products.map((p) => ({ url: `${site}/products/${p.id}` })),
    ...vendors.map((v) => ({ url: `${site}/vendors/${v.slug}` })),
    ...categories.map((c) => ({ url: `${site}/categories/${c.path}` })),
  ];
}
