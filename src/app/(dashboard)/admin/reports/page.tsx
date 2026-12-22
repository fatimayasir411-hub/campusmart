import Link from "next/link";
import { adminDeleteProduct, adminDeleteReview } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

// Platform report + moderation: remove listings or reviews
export default async function AdminReports({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole("ADMIN");
  const q = (await searchParams).q?.slice(0, 100) ?? "";
  const [byStatus, products, reviews] = await Promise.all([
    db.order.groupBy({ by: ["status"], _count: true, _sum: { totalCents: true } }),
    db.product.findMany({
      where: q ? { title: { contains: q, mode: "insensitive" } } : undefined,
      orderBy: { id: "desc" },
      take: 15,
      select: { id: true, title: true, priceCents: true, status: true, vendor: { select: { name: true } } },
    }),
    db.review.findMany({ orderBy: { id: "desc" }, take: 10, include: { user: { select: { name: true } }, product: { select: { id: true, title: true } } } }),
  ]);
  return (
    <div className="space-y-10">
      <section>
        <h1 className="title mb-4">Reports</h1>
        <table className="table-glass">
          <thead><tr><th>Order status</th><th>Orders</th><th>Total value</th></tr></thead>
          <tbody>
            {byStatus.map((row) => (
              <tr key={row.status}><td>{row.status}</td><td>{row._count}</td><td>{formatPrice(row._sum.totalCents ?? 0)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Remove listings</h2>
        <form className="mb-3 flex gap-2">
          <input name="q" defaultValue={q} placeholder="Search listings..." aria-label="Search listings" className="input max-w-xs" />
          <button className="btn-ghost">Search</button>
        </form>
        <table className="table-glass">
          <thead><tr><th>Product</th><th>Vendor</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><Link href={`/products/${p.id}`} className="link">{p.title}</Link></td>
                <td>{p.vendor.name}</td><td>{formatPrice(p.priceCents)}</td><td>{p.status}</td>
                <td><form action={adminDeleteProduct.bind(null, p.id)}><button className="text-red-300 hover:underline">Remove</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Remove reviews</h2>
        <table className="table-glass">
          <thead><tr><th>Review</th><th>Product</th><th>By</th><th>Action</th></tr></thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r.id}>
                <td><span className="text-amber-300">{"★".repeat(r.rating)}</span> {r.comment}</td>
                <td><Link href={`/products/${r.product.id}`} className="link">{r.product.title}</Link></td>
                <td>{r.user.name}</td>
                <td><form action={adminDeleteReview.bind(null, r.id)}><button className="text-red-300 hover:underline">Remove</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
