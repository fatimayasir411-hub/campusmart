import { Suspense } from "react";
import { redirect } from "next/navigation";
import ErrorText from "../../_components/ErrorText";
import Steps from "../../_components/Steps";
import { placeOrder } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { getCartItems } from "@/lib/cart-items";
import { LOCATIONS, PAYMENTS, formatPrice } from "@/lib/validation";

export const metadata = { title: "Checkout" };

// SSR: needs the login cookie and the cart cookie
export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) redirect(`/login?next=/checkout&error=${encodeURIComponent("Please log in or register to checkout")}`);
  const { items, total, count } = await getCartItems();
  if (items.length === 0) redirect("/cart");

  return (
    <>
      <Steps at={1} />
      <h1 className="title mb-4">Checkout</h1>
      <Suspense><ErrorText /></Suspense>
      <form action={placeOrder} className="grid gap-6 md:grid-cols-3">
        <div className="card space-y-4 md:col-span-2">
          <h2 className="font-display text-xl font-bold text-white">Delivery details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">Full name<input name="fullName" required minLength={3} defaultValue={session.name} className="input mt-1" /></label>
            <label className="block">Phone<input name="phone" required placeholder="03xx-xxxxxxx" className="input mt-1" /></label>
            <label className="block">Delivery point
              <select name="location" required className="input mt-1">{LOCATIONS.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label className="block">Room / block / landmark<input name="address" required minLength={3} placeholder="e.g. Room 214, Block B" className="input mt-1" /></label>
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 font-display text-xl font-bold text-white">Payment</legend>
            {Object.entries(PAYMENTS).map(([value, label], i) => (
              <label key={value} className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 p-3 transition has-[:checked]:border-sky-300/60 has-[:checked]:bg-navy-600/30">
                <input type="radio" name="paymentMethod" value={value} defaultChecked={i === 0} className="accent-sky-300" /> {label}
              </label>
            ))}
          </fieldset>
          <label className="block">Note for the seller (optional)<textarea name="note" rows={2} maxLength={300} className="input mt-1" /></label>
        </div>
        <aside className="card h-fit space-y-3">
          <h2 className="font-display text-xl font-bold text-white">Your order</h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2"><span className="line-clamp-1">{i.title} × {i.qty}</span><span>{formatPrice(i.priceCents * i.qty)}</span></li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-white/10 pt-3"><span className="muted">Items ({count})</span><span>{formatPrice(total)}</span></p>
          <p className="flex justify-between"><span className="muted">Campus delivery</span><span className="text-emerald-300">Free</span></p>
          <p className="flex justify-between text-lg font-bold text-white"><span>Total</span><span>{formatPrice(total)}</span></p>
          <button className="btn w-full">Confirm order</button>
          <p className="text-xs muted">Stock is reserved the moment you confirm. The seller then confirms and delivers.</p>
        </aside>
      </form>
    </>
  );
}
