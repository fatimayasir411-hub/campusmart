import Link from "next/link";

// Custom not-found just for products
export default function ProductNotFound() {
  return (
    <div className="card text-center">
      <h1 className="text-xl font-bold">This product does not exist</h1>
      <p className="mt-2">It may have been removed by the vendor.</p>
      <Link href="/products" className="btn mt-4">Back to products</Link>
    </div>
  );
}
