import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

// Admin dashboard: platform statistics
export default async function AdminPage() {
  await requireRole("ADMIN");
  const [users, vendors, pending, products, orders, reviews, revenue] = await Promise.all([
    db.user.count(),
    db.vendor.count({ where: { status: "APPROVED" } }),
    db.vendor.count({ where: { status: "PENDING" } }),
    db.product.count(),
    db.order.count(),
    db.review.count(),
    db.order.aggregate({ where: { status: "COMPLETED" }, _sum: { totalCents: true } }),
  ]);
  const stats: [string, string | number][] = [
    ["Users", users], ["Active vendors", vendors], ["Products", products],
    ["Orders", orders], ["Reviews", reviews], ["Completed sales", formatPrice(revenue._sum.totalCents ?? 0)],
  ];
  return (
    <>
      <h1 className="title mb-4">Admin dashboard</h1>
      {pending > 0 && (
        <Link href="/admin/vendors" className="mb-4 block rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-amber-200">
          {pending} vendor{pending > 1 ? "s are" : " is"} waiting for approval →
        </Link>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(([label, n]) => <div key={label} className="card"><p className="muted">{label}</p><p className="title">{n}</p></div>)}
      </div>
    </>
  );
}
