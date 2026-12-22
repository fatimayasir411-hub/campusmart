import ProductForm from "@/app/_components/ProductForm";
import { createProduct } from "@/lib/actions";

export default function NewProductPage() {
  return (
    <>
      <h1 className="mb-4 title">Add product</h1>
      <ProductForm action={createProduct} />
    </>
  );
}
