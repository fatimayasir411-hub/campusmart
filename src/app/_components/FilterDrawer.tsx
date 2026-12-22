"use client";
// Filter panel: always open on desktop, a toggle button on small screens. Submits a GET form.
import { useState } from "react";

type Props = { categories: { slug: string; name: string }[]; values: Record<string, string | undefined> };

export default function FilterDrawer({ categories, values }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="md:w-56">
      <button type="button" className="btn-ghost md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Filters</button>
      <form action="/products" className={`${open ? "block" : "hidden"} card mt-2 space-y-3 md:sticky md:top-24 md:block`}>
        <input type="hidden" name="q" value={values.q ?? ""} />
        <label className="block">Category
          <select name="category" defaultValue={values.category ?? ""} className="input">
            <option value="">All</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label className="block">Min price (Rs)<input name="min" type="number" min="0" defaultValue={values.min} className="input" /></label>
        <label className="block">Max price (Rs)<input name="max" type="number" min="0" defaultValue={values.max} className="input" /></label>
        <label className="block">Sort
          <select name="sort" defaultValue={values.sort ?? "new"} className="input">
            <option value="new">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </label>
        <button className="btn w-full">Apply</button>
      </form>
    </aside>
  );
}
