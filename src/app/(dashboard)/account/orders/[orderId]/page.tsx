import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { PAYMENTS, formatPrice } from "@/lib/validation";

export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN");
  const order = await db.order.findUnique({
    where: { id: Number((await params).orderId) || 0 },
    include: { items: { include: { product: { select: { id: true, title: true } } } } },
  });
  if (!order || order.userId !== session.id) notFound(); // ownership check: only your own orders
  return (
    <div className="card space-y-2">
      <h1 className="title">Order #{order.id}</h1>
      <p>Status: <b>{order.status}</b> · Placed {order.createdAt.toLocaleString()}</p>
      {order.location && <p className="muted">Deliver to {order.fullName} ({order.phone}), {order.location}, {order.address} · {order.paymentMethod && PAYMENTS[order.paymentMethod]}{order.note ? ` · Note: ${order.note}` : ""}</p>}
      <ul>
        {order.items.map((item) => (
          <li key={item.id}><Link href={`/products/${item.product.id}`} className="link">{item.product.title}</Link> × {item.quantity} = {formatPrice(item.priceCents * item.quantity)}</li>
        ))}
      </ul>
      <p className="font-bold">Total: {formatPrice(order.totalCents)}</p>
    </div>
  );
}
