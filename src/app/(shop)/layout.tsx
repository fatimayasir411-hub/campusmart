import { Suspense } from "react";
import Link from "next/link";
import AccountMenu from "../_components/AccountMenu";
import CartLink from "../_components/CartLink";
import MobileMenu from "../_components/MobileMenu";
import NavLink from "../_components/NavLink";
import SearchBox from "../_components/SearchBox";

// Shop layout: glass header with search, and footer. No cookies here, so shop pages can be static.
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/70 backdrop-blur-xl">
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
          <Link href="/" className="font-display text-2xl font-bold text-white">Campus<span className="text-sky-400">Mart</span></Link>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            <NavLink href="/products">Products</NavLink>
            <NavLink href="/vendors">Vendors</NavLink>
            <NavLink href="/help">Help</NavLink>
          </nav>
          {/* ONE search box: full width on phones (wraps to its own row), inline on desktop */}
          <div className="order-last w-full lg:order-none lg:ml-auto lg:w-auto"><Suspense><SearchBox /></Suspense></div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0"><CartLink /><div className="hidden md:block"><AccountMenu /></div><div className="md:hidden"><MobileMenu /></div></div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">{children}</main>
      <footer className="mt-16 border-t border-white/10 p-8 text-center text-sm text-slate-400">
        <p className="font-display text-lg text-white">CampusMart</p>
        <p>© CampusMart, COMSATS AWT semester project</p>
      </footer>
    </>
  );
}
