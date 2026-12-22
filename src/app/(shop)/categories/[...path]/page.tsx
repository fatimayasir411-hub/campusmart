import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "../../../_components/ProductCard";
import { getCategoryProducts } from "@/lib/data";
import { db } from "@/lib/db";

export const revalidate = 60;

// Catch-all route: /categories/books, /categories/books/engineering, /categories/books/engineering/mechanics.
// Only top-level categories are pre-built; sub-categories are built on first visit (ISR).
export async function generateStaticParams() {
  const top = await db.category.findMany({ where: { parentId: null }, select: { slug: true } });
  return top.map((c) => ({ path: [c.slug] }));
}

type Props = { params: Promise<{ path: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryProducts((await params).path.join("/"));
  if (!category) return { title: "Category not found" };
  const image = category.products[0]?.images[0]?.url;
  return { title: `${category.name} category`, description: `Buy ${category.name} on CampusMart`, openGraph: { images: image ? [image] : [] } };
}

export default async function CategoryPage({ params }: Props) {
  const { path } = await params;
  const category = await getCategoryProducts(path.join("/"));
  if (!category) notFound();
  return (
    <>
      <p className="text-sm muted">Categories / {path.join(" / ")}</p>
      <h1 className="mb-4 title">{category.name}</h1>
      {category.children.length > 0 && (
        <ul className="mb-6 flex flex-wrap gap-2">
          {category.children.map((c) => <li key={c.slug}><Link href={`/categories/${path.join("/")}/${c.slug}`} className="btn-ghost">{c.name}</Link></li>)}
        </ul>
      )}
      <div className="grid-cards">{category.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </>
  );
}
