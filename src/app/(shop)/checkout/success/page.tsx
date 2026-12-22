import Link from "next/link";
import { notFound } from "next/navigation";
import Steps from "../../../_components/Steps";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { PAYMENTS, formatPrice } from "@/lib/validation";

export const metadata = { title: "Order confirmed" };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const session = await getSession();
  const order = await db.order.findUnique({ where: { id: Number((await searchParams).order) || 0 }, include: { items: { include: { product: { select: { title: true } } } } } });
  if (!session || !order || order.userId !== session.id) notFound(); // only the buyer can see it
  return (
    <>
      <Steps at={2} />
      <div className="card mx-auto max-w-xl space-y-4 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-400/15 text-3xl text-emerald-300">✓</div>
        <h1 className="title">Thank you, your order is placed!</h1>
        <p className="muted">Order <b className="text-white">#{order.id}</b> is reserved. The seller will confirm it and deliver to <b className="text-white">{order.location}</b> ({order.address}).</p>
        <ul className="space-y-1 text-left text-sm">
          {order.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.product.title} × {i.quantity}</span><span>{formatPrice(i.priceCents * i.quantity)}</span></li>)}
          <li className="flex justify-between border-t border-white/10 pt-2 font-bold text-white"><span>Total ({order.paymentMethod ? PAYMENTS[order.paymentMethod] : ""})</span><span>{formatPrice(order.totalCents)}</span></li>
        </ul>
        <div className="flex justify-center gap-3">
          <Link href={`/account/orders/${order.id}`} className="btn">Track order</Link>
          <Link href="/products" className="btn-ghost">Keep shopping</Link>
        </div>
      </div>
    </>
  );
}
