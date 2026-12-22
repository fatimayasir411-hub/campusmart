import Link from "next/link";
import ProductCard from "../_components/ProductCard";
import { getCategories, getLatestProducts } from "@/lib/data";

export const revalidate = 60; // ISR: rebuilt at most once a minute (data tagged "products")

const icons: Record<string, string> = { electronics: "💻", fashion: "👟", "hostel-life": "🛏️", sports: "🏸", beauty: "✨" };
const steps = [
  ["Register", "Create a free buyer or vendor account in seconds."],
  ["Browse", "Search thousands of products from student shops."],
  ["Checkout", "Add to cart, check out, and get it delivered on campus."],
];

export default async function HomePage() {
  const [products, categories] = await Promise.all([getLatestProducts(), getCategories()]);
  return (
    <>
      {/* Landing hero: welcome text in the middle with Register and Login */}
      <section className="relative -mt-4 flex min-h-[85vh] flex-col items-center justify-center overflow-hidden text-center">
        <div aria-hidden className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-navy-600/40 blur-3xl" />
        <div aria-hidden className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-navy-700/50 blur-3xl" />
        <div className="glass relative px-6 py-14 md:px-16">
          <p className="text-sm uppercase tracking-[0.4em] text-sky-300">Welcome to</p>
          <h1 className="mt-3 bg-gradient-to-r from-white via-sky-200 to-sky-400 bg-clip-text font-display text-5xl font-bold italic text-transparent md:text-7xl">
            CampusMart
          </h1>
          <p className="mx-auto mt-5 max-w-md muted">The premium marketplace for students. Buy and sell gadgets, fashion and hostel essentials right on campus.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn px-8 py-3">Register</Link>
            <Link href="/login" className="btn-ghost px-8 py-3">Login</Link>
          </div>
          <Link href="/products" className="link mt-6 inline-block">Continue as visitor →</Link>
          <p className="mt-2 text-xs muted">Visitors can browse everything. Sign up to use the wishlist and to check out.</p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="title mb-4">Shop by category</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories.filter((c) => !c.parentId).map((c) => (
            <li key={c.id}>
              <Link href={`/categories/${c.slug}`} className="glass block p-6 text-center transition hover:-translate-y-1 hover:border-sky-400/40">
                <span className="text-4xl" aria-hidden>{icons[c.slug] ?? "🛍️"}</span>
                <p className="mt-2 font-semibold">{c.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="title">New arrivals</h2>
          <Link href="/products" className="link">View all</Link>
        </div>
        <div className="grid-cards">{products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}</div>
      </section>

      <section className="mt-14">
        <h2 className="title mb-4">How it works</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="card">
              <span className="font-display text-4xl text-sky-400">0{i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="glass mt-14 flex flex-col items-center gap-4 p-10 text-center">
        <h2 className="title">Have something to sell?</h2>
        <p className="muted">Open your own shop on CampusMart and reach every student on campus.</p>
        <Link href="/register" className="btn">Become a vendor</Link>
      </section>
    </>
  );
}
