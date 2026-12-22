// Loads the products in the cart (shared by the cart and checkout pages)
import { readCart } from "@/lib/cart";
import { db } from "@/lib/db";

export async function getCartItems() {
  const cart = await readCart();
  const products = await db.product.findMany({
    where: { id: { in: Object.keys(cart).map(Number) }, status: "PUBLISHED" },
    select: { id: true, title: true, priceCents: true, stock: true, images: { take: 1, orderBy: { position: "asc" }, select: { url: true } }, vendor: { select: { name: true } } },
  });
  const items = products.map((p) => ({ ...p, qty: cart[p.id] }));
  return { items, total: items.reduce((sum, i) => sum + i.priceCents * i.qty, 0), count: items.reduce((n, i) => n + i.qty, 0) };
}
