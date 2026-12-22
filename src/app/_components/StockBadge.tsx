"use client";
// Client-side polling with SWR: asks the stock API every 5 seconds
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function StockBadge({ productId, initial }: { productId: number; initial: number }) {
  const { data } = useSWR<{ stock: number }>(`/api/products/${productId}/stock`, fetcher, {
    refreshInterval: 5000,
    fallbackData: { stock: initial },
  });
  const stock = data?.stock ?? initial;
  return (
    <span aria-live="polite" className={`rounded-full px-3 py-1 text-sm ${stock > 0 ? "bg-emerald-400/15 text-emerald-300" : "bg-red-400/15 text-red-300"}`}>
      {stock > 0 ? `${stock} in stock` : "Out of stock"}
    </span>
  );
}
