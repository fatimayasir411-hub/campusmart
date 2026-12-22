import { Suspense } from "react";
import ErrorText from "@/app/_components/ErrorText";
import { updateVendorProfile } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

const statusText = {
  PENDING: "Your shop is waiting for admin approval. You can edit your profile, but you can't add products yet.",
  APPROVED: "Your shop is approved and visible to everyone.",
  SUSPENDED: "Your shop has been suspended by the admin. Your products are hidden.",
};

// Vendor sales dashboard + own vendor profile
export default async function VendorDashboard() {
  const session = await requireRole("VENDOR");
  const vendor = await db.vendor.findUniqueOrThrow({ where: { userId: session.id } });
  const [products, orders, sales] = await Promise.all([
    db.product.count({ where: { vendorId: vendor.id } }),
    db.orderItem.count({ where: { product: { vendorId: vendor.id } } }),
    db.orderItem.findMany({ where: { product: { vendorId: vendor.id }, order: { status: "COMPLETED" } }, select: { priceCents: true, quantity: true } }),
  ]);
  const revenue = sales.reduce((sum, s) => sum + s.priceCents * s.quantity, 0);
  return (
    <div className="space-y-6">
      <h1 className="title">{vendor.name}</h1>
      <Suspense><ErrorText /></Suspense>
      <p className={`rounded-xl border p-3 ${vendor.status === "APPROVED" ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-amber-400/30 bg-amber-400/10 text-amber-200"}`}>
        {statusText[vendor.status]}
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card"><p className="muted">Products</p><p className="title">{products}</p></div>
        <div className="card"><p className="muted">Order items</p><p className="title">{orders}</p></div>
        <div className="card"><p className="muted">Completed sales</p><p className="title">{formatPrice(revenue)}</p></div>
      </div>

      <form action={updateVendorProfile} className="card max-w-xl space-y-3">
        <h2 className="text-xl font-semibold">Shop profile</h2>
        <p className="text-sm muted">
          {vendor.sellerType === "OUTSIDE" ? "Outside seller" : `${vendor.sellerType === "SOCIETY" ? "Student society" : "Student"} · ${vendor.studentId ?? ""}`}
        </p>
        <label className="block space-y-1">Shop name<input name="name" required defaultValue={vendor.name} className="input" /></label>
        <label className="block space-y-1">Description<textarea name="description" required defaultValue={vendor.description} className="input" /></label>
        <label className="block space-y-1">Department<input name="department" defaultValue={vendor.department ?? ""} className="input" /></label>
        <label className="block space-y-1">Phone<input name="phone" required defaultValue={vendor.phone ?? ""} className="input" /></label>
        <button className="btn">Save profile</button>
      </form>
    </div>
  );
}
