import Link from "next/link";
import WishlistButton from "@/app/_components/WishlistButton";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

export default async function WishlistPage() {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN");
  const items = await db.wishlistItem.findMany({ where: { userId: session.id }, include: { product: { select: { id: true, title: true, priceCents: true } } } });
  return (
    <>
      <h1 className="mb-4 title">Wishlist</h1>
      {items.length === 0 ? <p>Your wishlist is empty.</p> : (
        <ul className="space-y-2">
          {items.map(({ product }) => (
            <li key={product.id} className="card flex items-center justify-between">
              <Link href={`/products/${product.id}`} className="link">{product.title} ({formatPrice(product.priceCents)})</Link>
              <WishlistButton productId={product.id} saved />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
