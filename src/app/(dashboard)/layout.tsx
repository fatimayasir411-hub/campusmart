import Link from "next/link";
import { logout } from "@/lib/actions";

// Shared top bar for the logged-in areas. These pages read cookies, so they render on every request (SSR).
export const dynamic = "force-dynamic";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-4 p-4">
          <Link href="/" className="font-display text-2xl font-bold text-white">Campus<span className="text-sky-400">Mart</span></Link>
          <Link href="/products" className="link">Shop</Link>
          <form action={logout} className="ml-auto"><button className="btn-ghost py-1.5">Logout</button></form>
        </div>
      </header>
      <div className="mx-auto max-w-6xl p-4">{children}</div>
    </>
  );
}
