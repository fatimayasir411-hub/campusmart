"use client";
// Link that is highlighted (and gets aria-current) when it matches the current URL
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children, onClick, exact }: { href: string; children: React.ReactNode; onClick?: () => void; exact?: boolean }) {
  const pathname = usePathname();
  const active = pathname === href || (!exact && href !== "/" && pathname.startsWith(href + "/"));
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-3 py-1.5 transition ${active ? "bg-white/15 font-semibold text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
    >
      {children}
    </Link>
  );
}
