import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ErrorText from "../../../_components/ErrorText";
import ImageGallery from "../../../_components/ImageGallery";
import QtyPicker from "../../../_components/QtyPicker";
import StockBadge from "../../../_components/StockBadge";
import WishlistButton from "../../../_components/WishlistButton";
import { addReview, addToCart } from "@/lib/actions";
import { getProduct, getReviews } from "@/lib/data";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/validation";

export const revalidate = 60; // ISR, plus on-demand refresh with tag "product-<id>"

// Pre-build the 20 newest products; others are built on first visit
export async function generateStaticParams() {
  const products = await db.product.findMany({ select: { id: true }, orderBy: { id: "desc" }, take: 20 });
  return products.map((p) => ({ id: String(p.id) }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(Number((await params).id) || 0);
  if (!product) return { title: "Product not found" };
  const description = product.description.slice(0, 150);
  return { title: product.title, description, openGraph: { title: product.title, description, images: product.images.slice(0, 1).map((i) => i.url) } };
}

// Streams in after the main page through <Suspense>
async function Reviews({ productId }: { productId: number }) {
  const reviews = await getReviews(productId);
  if (reviews.length === 0) return <p>No reviews yet.</p>;
  return (
    <ul className="space-y-2">
      {reviews.map((r) => <li key={r.id} className="card"><b className="text-amber-300">{"★".repeat(r.rating)}</b> {r.comment} <span className="text-sm muted">by {r.user.name}</span></li>)}
    </ul>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct(Number((await params).id) || 0);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    offers: { "@type": "Offer", price: (product.priceCents / 100).toFixed(2), priceCurrency: "PKR", availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <article className="grid gap-6 md:grid-cols-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ImageGallery images={product.images} title={product.title} />
      <div className="space-y-4">
        <Suspense><ErrorText /></Suspense>
        <div className="flex items-start justify-between">
          <h1 className="title text-4xl">{product.title}</h1>
          <WishlistButton productId={product.id} />
        </div>
        <p className="title">{formatPrice(product.priceCents)}</p>
        <div><StockBadge productId={product.id} initial={product.stock} /></div>
        <p className="muted">{product.description}</p>
        <p className="text-sm muted">
          Sold by <Link href={`/vendors/${product.vendor.slug}`} className="link">{product.vendor.name}</Link> in{" "}
          <Link href={`/categories/${product.category.path}`} className="link">{product.category.name}</Link>
        </p>
        {product.stock > 0 ? (
          <form action={addToCart.bind(null, product.id)} className="card flex flex-wrap items-center gap-3">
            <QtyPicker max={product.stock} />
            <button name="intent" value="cart" className="btn-ghost px-6">Add to cart</button>
            <button name="intent" value="buy" className="btn px-8">Buy now</button>
            <p className="w-full text-xs muted">Free campus delivery · Cash on delivery · Visitors log in at checkout.</p>
          </form>
        ) : <p className="card text-rose-300">Out of stock right now.</p>}

        <section>
          <h2 className="title mb-3 text-2xl">Reviews</h2>
          <Suspense fallback={<div className="skeleton h-20" />}>
            <Reviews productId={product.id} />
          </Suspense>
          <form action={addReview.bind(null, product.id)} className="card mt-4 space-y-2">
            <h3 className="font-semibold">Write a review (buyers with a completed order)</h3>
            <label className="block">Rating
              <select name="rating" className="input" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
            </label>
            <label className="block">Comment<textarea name="comment" required className="input" /></label>
            <button className="btn">Submit review</button>
          </form>
        </section>
      </div>
    </article>
  );
}
