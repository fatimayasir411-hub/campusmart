import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductCard from "../../../_components/ProductCard";
import { getVendor } from "@/lib/data";

export const revalidate = 60; // ISR, data tagged "vendor-<slug>"

export async function generateStaticParams() {
  return []; // build each vendor page on its first visit, then cache it
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vendor = await getVendor((await params).slug);
  if (!vendor) return { title: "Vendor not found" };
  const image = vendor.products[0]?.images[0]?.url;
  return { title: vendor.name, description: vendor.description, openGraph: { title: vendor.name, description: vendor.description, images: image ? [image] : [] } };
}

export default async function VendorPage({ params }: Props) {
  const vendor = await getVendor((await params).slug);
  if (!vendor) notFound();
  return (
    <>
      <h1 className="title">{vendor.name}</h1>
      <p className="muted">{vendor.description}</p>
      <p className="mb-6 mt-2 inline-block rounded-full bg-sky-400/15 px-3 py-1 text-sm text-sky-200">
        {vendor.sellerType === "OUTSIDE" ? "Outside seller" : vendor.sellerType === "SOCIETY" ? "Student society" : "Student seller"}
        {vendor.department ? ` · ${vendor.department}` : ""}
      </p>
      <div className="grid-cards">{vendor.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </>
  );
}
