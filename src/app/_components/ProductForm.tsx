import { Suspense } from "react";
import ErrorText from "./ErrorText";
import { getCategories } from "@/lib/data";

type Values = { title: string; description: string; priceCents: number; stock: number; categoryId: number };

// Same form for "new" and "edit"; the page passes in the server action to call
export default async function ProductForm({ action, values }: { action: (data: FormData) => Promise<void>; values?: Values }) {
  const categories = (await getCategories()).filter((c) => c.parentId);
  return (
    <form action={action} className="card max-w-xl space-y-3">
      <Suspense><ErrorText /></Suspense>
      <label className="block">Title<input name="title" required defaultValue={values?.title} className="input" /></label>
      <label className="block">Description<textarea name="description" required defaultValue={values?.description} className="input" /></label>
      <label className="block">Price (Rs)<input name="price" type="number" step="0.01" min="1" required defaultValue={values ? values.priceCents / 100 : ""} className="input" /></label>
      <label className="block">Stock<input name="stock" type="number" min="0" required defaultValue={values?.stock ?? 1} className="input" /></label>
      <label className="block">Category
        <select name="categoryId" required defaultValue={values?.categoryId} className="input">
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="block">Images (up to 5, JPG/PNG/WEBP, max 2 MB each)
        <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" className="input" />
      </label>
      {/* Save as draft = hidden from shop. Save = visible within the 60 s revalidation window. Publish now = visible immediately. */}
      <div className="flex flex-wrap gap-2">
        <button name="intent" value="draft" className="btn-ghost">Save as draft</button>
        {values && <button name="intent" value="save" className="btn-ghost">Save</button>}
        <button name="intent" value="publish" className="btn">Publish now</button>
      </div>
    </form>
  );
}
