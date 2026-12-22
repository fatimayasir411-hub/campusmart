import type { Metadata } from "next";
import Link from "next/link";
import { getVendors } from "@/lib/data";

export const metadata: Metadata = { title: "Vendors" };
export const revalidate = 60;

export default async function VendorsPage() {
  const vendors = await getVendors();
  return (
    <>
      <h1 className="mb-4 title">Vendors</h1>
      <ul className="grid-cards">
        {vendors.map((v) => (
          <li key={v.id}>
            <Link href={`/vendors/${v.slug}`} className="card flex items-center gap-3 transition hover:-translate-y-1 hover:border-sky-400/40">
              <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-600 to-navy-800 border border-sky-300/30 font-display text-xl font-bold">{v.name[0]}</span>
              <span>
              <h2 className="font-semibold">{v.name}</h2>
              <p className="text-sm muted">{v._count.products} products · {v.sellerType === "OUTSIDE" ? "Outside seller" : v.sellerType === "SOCIETY" ? "Society" : "Student"}</p>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
