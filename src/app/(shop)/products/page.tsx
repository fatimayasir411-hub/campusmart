import type { Metadata } from "next";
import Link from "next/link";
import FilterDrawer from "../../_components/FilterDrawer";
import ProductCard from "../../_components/ProductCard";
import { cursorOf, getCategories, PAGE_SIZE, searchProducts } from "@/lib/data";
import { productQuerySchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Products" };

// Search params make this page render per request, but the DB results are cached
// with the "products" tag and refreshed on demand when a vendor changes a product.
export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const raw = await searchParams;
  const parsed = productQuerySchema.safeParse(raw);
  const query = parsed.success ? parsed.data : productQuerySchema.parse({});
  const [{ items, total }, categories] = await Promise.all([searchProducts(query), getCategories()]);
  const pages = Math.ceil(total / PAGE_SIZE);
  const page = query.after || query.before ? Math.min(query.page, pages || 1) : 1; // no cursor = first page
  const filters = new URLSearchParams(raw);
  for (const key of ["page", "after", "before"]) filters.delete(key);
  const pageLink = (to: number, cursor: Record<string, string>) => `/products?${new URLSearchParams({ ...Object.fromEntries(filters), page: String(to), ...(to > 1 ? cursor : {}) })}`;

  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <FilterDrawer categories={categories} values={raw} />
      <section className="flex-1">
        <h1 className="mb-4 title">Products ({total})</h1>
        {items.length === 0 ? <p>No products found.</p> : (
          <div className="grid-cards">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        )}
        <nav aria-label="Pagination" className="mt-6 flex justify-between">
          {page > 1 && items[0] ? <Link href={pageLink(page - 1, { before: cursorOf(items[0]) })} className="btn">Previous</Link> : <span />}
          <span>Page {page} of {pages || 1}</span>
          {page < pages && items.length > 0 ? <Link href={pageLink(page + 1, { after: cursorOf(items[items.length - 1]) })} className="btn">Next</Link> : <span />}
        </nav>
      </section>
    </div>
  );
}
