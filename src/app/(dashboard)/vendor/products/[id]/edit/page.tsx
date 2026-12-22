import { notFound } from "next/navigation";
import ProductForm from "../../../../../_components/ProductForm";
import { updateProduct } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("VENDOR");
  const id = Number((await params).id) || 0;
  const product = await db.product.findFirst({ where: { id, vendor: { userId: session.id } } }); // only own products
  if (!product) notFound();
  return (
    <>
      <h1 className="mb-4 title">Edit {product.title}</h1>
      <ProductForm action={updateProduct.bind(null, id)} values={product} />
    </>
  );
}
