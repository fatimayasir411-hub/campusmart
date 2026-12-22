import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/validation";

type Props = { product: { id: number; title: string; priceCents: number; stock: number; images: { url: string }[]; vendor: { name: string } }; priority?: boolean };

export default function ProductCard({ product, priority }: Props) {
  return (
    <Link href={`/products/${product.id}`} className="glass group block overflow-hidden transition hover:-translate-y-1 hover:border-sky-400/40">
      <div className="relative aspect-square bg-white/90">
        <Image src={product.images[0]?.url ?? "/placeholder.png"} alt={product.title} fill priority={priority} className="object-contain p-3 transition group-hover:scale-105" sizes="(max-width: 768px) 50vw, 25vw" />
        {product.stock === 0 && <span className="absolute left-2 top-2 rounded-full bg-red-500/90 px-2 py-0.5 text-xs text-white">Sold out</span>}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-1 font-semibold text-white">{product.title}</h3>
        <p className="text-sm muted">{product.vendor.name}</p>
        <p className="mt-1 font-bold text-sky-300">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
