import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

export default async function OrdersPage() {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN");
  const orders = await db.order.findMany({ where: { userId: session.id }, orderBy: { id: "desc" }, take: 50 });
  return (
    <>
      <h1 className="mb-4 title">My orders</h1>
      {orders.length === 0 ? <p>No orders yet.</p> : (
        <table className="table-glass">
          <thead><tr><th>Order</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/account/orders/${o.id}`} className="link">#{o.id}</Link></td>
                <td>{o.status}</td><td>{formatPrice(o.totalCents)}</td><td>{o.createdAt.toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
