import { Suspense } from "react";
import Link from "next/link";
import ErrorText from "@/app/_components/ErrorText";
import { deleteProduct } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

export default async function VendorProducts() {
  const session = await requireRole("VENDOR");
  const products = await db.product.findMany({ where: { vendor: { userId: session.id } }, orderBy: { id: "desc" }, select: { id: true, title: true, priceCents: true, stock: true, status: true } });
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="title">My products</h1>
        <Link href="/vendor/products/new" className="btn">Add product</Link>
      </div>
      <Suspense><ErrorText /></Suspense>
      <table className="table-glass">
        <thead><tr><th>Title</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td><Link href={`/products/${p.id}`} className="link">{p.title}</Link></td>
              <td>{formatPrice(p.priceCents)}</td>
              <td>{p.stock}</td>
              <td><span className={`rounded-full px-2 py-0.5 text-xs ${p.status === "PUBLISHED" ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10"}`}>{p.status}</span></td>
              <td className="flex gap-3">
                <Link href={`/vendor/products/${p.id}/edit`} className="link">Edit</Link>
                <form action={deleteProduct.bind(null, p.id)}><button className="text-red-300 hover:underline">Delete</button></form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
