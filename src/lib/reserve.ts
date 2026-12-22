// Reserves every cart item in ONE transaction. If any item is out of stock the whole
// order is rolled back (no overselling). Used by checkout and by scripts/concurrency-test.ts.
import type { z } from "zod";
import type { Cart } from "@/lib/cart";
import { db } from "@/lib/db";
import type { checkoutSchema } from "@/lib/validation";

export function reserveCart(userId: number, cart: Cart, details: z.infer<typeof checkoutSchema>) {
  const ids = Object.keys(cart).map(Number).sort((a, b) => a - b);
  return db.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: ids }, status: "PUBLISHED", vendor: { status: "APPROVED" } },
      select: { id: true, title: true, priceCents: true },
      orderBy: { id: "asc" }, // same lock order for everyone, so two carts cannot deadlock
    });
    if (products.length !== ids.length) throw new Error("An item in your cart is no longer available");
    for (const p of products) {
      const updated = await tx.$executeRaw`UPDATE products SET stock = stock - ${cart[p.id]} WHERE id = ${p.id} AND stock >= ${cart[p.id]}`;
      if (updated === 0) throw new Error(`Sorry, not enough stock for "${p.title}"`);
    }
    return tx.order.create({
      data: {
        userId,
        ...details,
        totalCents: products.reduce((sum, p) => sum + p.priceCents * cart[p.id], 0),
        items: { create: products.map((p) => ({ productId: p.id, quantity: cart[p.id], priceCents: p.priceCents })) },
      },
    });
  });
}
