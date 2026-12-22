import { Suspense } from "react";
import ErrorText from "@/app/_components/ErrorText";
import { updateOrderStatus } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PAYMENTS, formatPrice } from "@/lib/validation";

const STATUSES = ["RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default async function VendorOrders() {
  const session = await requireRole("VENDOR");
  // One query with include (no N+1): orders that contain this vendor's products
  const items = await db.orderItem.findMany({
    where: { product: { vendor: { userId: session.id } } },
    include: { order: { select: { id: true, status: true, fullName: true, phone: true, location: true, address: true, paymentMethod: true, note: true } }, product: { select: { title: true } } },
    orderBy: { id: "desc" },
    take: 50,
  });
  return (
    <>
      <h1 className="mb-4 title">Orders</h1>
      <Suspense><ErrorText /></Suspense>
      <table className="table-glass">
        <thead><tr><th>Order</th><th>Deliver to</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>#{item.order.id}</td>
              <td className="text-sm">{item.order.location ? <>{item.order.fullName}, {item.order.phone}<br /><span className="muted">{item.order.location}, {item.order.address} · {item.order.paymentMethod && PAYMENTS[item.order.paymentMethod]}{item.order.note ? ` · Note: ${item.order.note}` : ""}</span></> : <span className="muted">-</span>}</td>
              <td>{item.product.title}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.priceCents * item.quantity)}</td>
              <td>
                <form action={updateOrderStatus.bind(null, item.order.id)} className="flex gap-2">
                  <select key={item.order.status} name="status" defaultValue={item.order.status} aria-label={`Status of order ${item.order.id}`} className="input w-auto py-1">
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <button className="link">Update</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
