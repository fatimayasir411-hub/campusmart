// Shopping cart kept in a small cookie: { "<productId>": qty }. Works for visitors too;
// placing the order needs a buyer login. Not HTTP-only so the header can show the item count.
import { cookies } from "next/headers";

export type Cart = Record<string, number>;

export async function readCart(): Promise<Cart> {
  try {
    const cart = JSON.parse((await cookies()).get("cart")?.value ?? "{}");
    return typeof cart === "object" && cart ? cart : {};
  } catch {
    return {};
  }
}

export async function writeCart(cart: Cart) {
  (await cookies()).set("cart", JSON.stringify(cart), { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
}
