"use client";
// Header cart button with item count, read from the "cart" cookie on every page change
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

function cartCount() {
  const raw = document.cookie.split("; ").find((c) => c.startsWith("cart="))?.slice(5);
  try {
    return Object.values<number>(JSON.parse(decodeURIComponent(raw ?? "{}"))).reduce((a, b) => a + b, 0);
  } catch {
    return 0;
  }
}
const noSubscribe = () => () => {};

export default function CartLink() {
  usePathname(); // re-render (and re-read the cookie) after every navigation
  const count = useSyncExternalStore(noSubscribe, cartCount, () => 0);
  return (
    <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative rounded-full border border-white/10 bg-white/[0.04] p-2 text-white transition hover:bg-white/10">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg>
      {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sky-300 px-1 text-[11px] font-bold text-navy-950">{count}</span>}
    </Link>
  );
}
