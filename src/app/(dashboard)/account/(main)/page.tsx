import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AccountPage() {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN");
  const user = await db.user.findUniqueOrThrow({ where: { id: session.id }, select: { name: true, email: true, role: true, _count: { select: { orders: true, wishlist: true } } } });
  return (
    <div className="card space-y-1">
      <h1 className="title">Hello, {user.name}</h1>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
      <p>Orders: {user._count.orders} · Wishlist: {user._count.wishlist}</p>
    </div>
  );
}
