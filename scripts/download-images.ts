// Downloads real product photos and names (free DummyJSON demo API) once.
// Saves photos to public/products/ and a list to prisma/catalog.json, which the seed uses.
// Run: npm run images   (needs internet)
import { mkdir, writeFile } from "node:fs/promises";

// DummyJSON category -> our sub-category slug
const map: Record<string, string> = {
  laptops: "laptops", smartphones: "phones", tablets: "tablets", "mobile-accessories": "accessories",
  "mens-shirts": "shirts", tops: "tops", "mens-shoes": "shoes", "womens-shoes": "shoes", "womens-bags": "bags",
  "mens-watches": "watches", "womens-watches": "watches", sunglasses: "sunglasses",
  groceries: "groceries", "kitchen-accessories": "kitchen", furniture: "furniture", "home-decoration": "decor",
  "sports-accessories": "sports-gear", "skin-care": "skin-care", fragrances: "fragrances", beauty: "makeup",
};

type Item = { id: number; title: string; description: string; price: number; category: string; images: string[]; thumbnail: string };

async function main() {
  const res = await fetch("https://dummyjson.com/products?limit=0");
  const { products } = (await res.json()) as { products: Item[] };
  await mkdir("public/products", { recursive: true });
  const catalog = [];
  for (const p of products) {
    const category = map[p.category];
    if (!category) continue;
    const images: string[] = [];
    for (const [i, url] of [p.thumbnail, ...p.images.slice(0, 3)].entries()) {
      const img = await fetch(url);
      if (!img.ok) continue;
      const file = `/products/${p.id}-${i}.webp`;
      await writeFile(`public${file}`, Buffer.from(await img.arrayBuffer()));
      images.push(file);
    }
    catalog.push({ title: p.title, description: p.description, priceCents: Math.round(p.price * 280) * 100, category, images });
    console.log(`${catalog.length}. ${p.title}`);
  }
  await writeFile("prisma/catalog.json", JSON.stringify(catalog, null, 1));
  console.log(`Saved ${catalog.length} products to prisma/catalog.json`);
}

main();
