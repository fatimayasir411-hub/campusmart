import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

// Help pages are plain text, so they are fully static (SSG).
const pages: Record<string, { title: string; body: string }> = {
  "": { title: "Help centre", body: "Pick a topic below." },
  "getting-started": { title: "Getting started", body: "Create an account as a buyer or a vendor from the register page." },
  buying: { title: "Buying", body: "Open a product, choose a quantity and press Add to cart or Buy now. At checkout enter your name, phone and campus delivery point, pick a payment method and confirm. Pay on delivery." },
  selling: { title: "Selling", body: "Vendors add products from the vendor dashboard, with up to 5 photos each." },
  "orders/refunds": { title: "Orders and refunds", body: "You pay on delivery, so there is nothing to refund before your order arrives. To cancel, contact the seller before delivery; they can mark the order as cancelled. If an item is wrong or damaged, contact the seller to agree on a return or refund." },
  "account/security": { title: "Account security", body: "Use a strong password. Passwords are stored as bcrypt hashes." },
};

const faqs = [
  ["Is CampusMart free?", "Yes. Buyers and vendors use it for free."],
  ["How do I pay?", "You pay the vendor in person when you collect your item."],
  ["Can I cancel a reservation?", "Ask the vendor; they can mark the order as cancelled."],
];

export const dynamicParams = false; // any other help URL is a 404

export function generateStaticParams() {
  return Object.keys(pages).map((key) => ({ slug: key ? key.split("/") : [] }));
}

type Props = { params: Promise<{ slug?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: pages[((await params).slug ?? []).join("/")]?.title ?? "Help" };
}

export default async function HelpPage({ params }: Props) {
  const page = pages[((await params).slug ?? []).join("/")];
  if (!page) notFound();
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <nav aria-label="Help topics" className="card md:w-56">
        <ul className="space-y-2">
          {Object.entries(pages).map(([key, p]) => <li key={key}><Link href={`/help/${key}`} className="link">{p.title}</Link></li>)}
        </ul>
      </nav>
      <article className="flex-1">
        <h1 className="title">{page.title}</h1>
        <p className="mt-2 muted">{page.body}</p>
        <h2 className="mt-8 mb-3 text-xl font-semibold">Frequently asked questions</h2>
        {/* <details> opens and closes without any JavaScript */}
        {faqs.map(([q, a]) => (
          <details key={q} className="card mb-2 cursor-pointer">
            <summary className="font-semibold">{q}</summary>
            <p className="mt-2 muted">{a}</p>
          </details>
        ))}
      </article>
    </div>
  );
}
