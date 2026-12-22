import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ErrorText from "../../_components/ErrorText";
import Steps from "../../_components/Steps";
import { updateCartItem } from "@/lib/actions";
import { getCartItems } from "@/lib/cart-items";
import { formatPrice } from "@/lib/validation";

export const metadata = { title: "Your cart" };

// SSR: the cart lives in a cookie, so this page is rendered per request
export default async function CartPage() {
  const { items, total, count } = await getCartItems();
  return (
    <>
      <Steps at={0} />
      <h1 className="title mb-4">Your cart</h1>
      <Suspense><ErrorText /></Suspense>
      {items.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="mb-4 muted">Your cart is empty.</p>
          <Link href="/products" className="btn">Start shopping</Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <ul className="space-y-3 md:col-span-2">
            {items.map((item) => (
              <li key={item.id} className="card flex flex-wrap items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/90">
                  <Image src={item.images[0]?.url ?? "/placeholder.png"} alt={item.title} fill className="object-contain p-1" sizes="80px" />
                </div>
                <div className="min-w-40 flex-1">
                  <Link href={`/products/${item.id}`} className="line-clamp-1 font-semibold text-white hover:underline">{item.title}</Link>
                  <p className="text-sm muted">{item.vendor.name} · {formatPrice(item.priceCents)} each</p>
                  {item.stock < item.qty && <p className="text-sm text-rose-300">Only {item.stock} left in stock</p>}
                </div>
                <form action={updateCartItem.bind(null, item.id)} className="flex items-center gap-2">
                  <select name="qty" defaultValue={item.qty} aria-label={`Quantity of ${item.title}`} className="input w-16 py-1">
                    {Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
                  </select>
                  <button className="link text-sm">Update</button>
                </form>
                <form action={updateCartItem.bind(null, item.id)}>
                  <button name="qty" value="0" className="text-sm text-rose-300 hover:underline">Remove</button>
                </form>
                <p className="ml-auto min-w-24 text-right font-bold text-white">{formatPrice(item.priceCents * item.qty)}</p>
              </li>
            ))}
          </ul>
          <aside className="card h-fit space-y-3">
            <h2 className="font-display text-xl font-bold text-white">Order summary</h2>
            <p className="flex justify-between"><span className="muted">Items ({count})</span><span>{formatPrice(total)}</span></p>
            <p className="flex justify-between"><span className="muted">Campus delivery</span><span className="text-emerald-300">Free</span></p>
            <p className="flex justify-between border-t border-white/10 pt-3 text-lg font-bold text-white"><span>Total</span><span>{formatPrice(total)}</span></p>
            <Link href="/checkout" className="btn block w-full">Proceed to checkout</Link>
            <Link href="/products" className="block text-center text-sm link">Continue shopping</Link>
          </aside>
        </div>
      )}
    </>
  );
}
