"use client";
// Hamburger button that opens and closes the menu on small screens
import { useState } from "react";
import AccountMenu from "./AccountMenu";
import NavLink from "./NavLink";

const links: [string, string][] = [["/products", "Products"], ["/vendors", "Vendors"], ["/help", "Help"]];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu" onClick={() => setOpen(!open)} className="btn-ghost px-3 py-1.5">
        {open ? "✕" : "☰"}
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="absolute inset-x-4 top-16 z-50 flex flex-col gap-1 rounded-2xl border border-white/10 bg-navy-900/95 p-3 shadow-2xl backdrop-blur-xl">
          {links.map(([href, label]) => <NavLink key={href} href={href} onClick={() => setOpen(false)}>{label}</NavLink>)}
          <div className="mt-2 border-t border-white/10 pt-3"><AccountMenu /></div>
        </nav>
      )}
    </div>
  );
}
