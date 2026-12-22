// Seed: 50 vendors, 2,000 products, 500 buyers, 5,000 orders. Run with `npx prisma db seed`.
import { config } from "dotenv";
import { existsSync, readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type OrderStatus } from "../src/generated/prisma/client";

config({ path: ".env.local" });

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// Small seeded random so every run gives the same data
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;

const tree: Record<string, string[]> = {
  Books: ["Textbooks", "Notes", "Novels", "Engineering"],
  Electronics: ["Laptops", "Phones", "Tablets", "Accessories"],
  Fashion: ["Shirts", "Tops", "Shoes", "Bags", "Watches", "Sunglasses"],
  "Hostel Life": ["Groceries", "Kitchen", "Furniture", "Decor"],
  Sports: ["Sports Gear"],
  Beauty: ["Skin Care", "Fragrances", "Makeup"],
};
const slug = (name: string) => name.toLowerCase().replace(/ /g, "-");

// Real names and photos from `npm run images` (prisma/catalog.json). Falls back to simple data if missing.
type CatalogItem = { title: string; description: string; priceCents: number; category: string; images: string[] };
const catalog: CatalogItem[] = [
  ...JSON.parse(readFileSync("prisma/books.json", "utf8")), // campus books with simple covers (in the repo)
  ...(existsSync("prisma/catalog.json") ? JSON.parse(readFileSync("prisma/catalog.json", "utf8")) : []),
];

async function main() {
  console.log("Clearing old data...");
  await db.$executeRaw`TRUNCATE users, vendors, categories, products, product_images, orders, order_items, reviews, wishlist_items RESTART IDENTITY CASCADE`;

  const passwordHash = await bcrypt.hash("password123", 10); // same password for every seeded user

  console.log("Categories...");
  const leafIds: Record<string, number> = {};
  for (const [parent, children] of Object.entries(tree)) {
    const p = await db.category.create({ data: { name: parent, slug: slug(parent), path: slug(parent) } });
    for (const child of children) {
      const c = await db.category.create({ data: { name: child, slug: slug(child), path: `${p.slug}/${slug(child)}`, parentId: p.id } });
      leafIds[c.slug] = c.id;
    }
  }
  // third level: books/engineering/mechanics
  const mechanics = await db.category.create({ data: { name: "Mechanics", slug: "mechanics", path: "books/engineering/mechanics", parentId: leafIds.engineering } });
  leafIds.mechanics = mechanics.id;

  console.log("Users and vendors...");
  await db.user.create({ data: { name: "Admin", email: "admin@campusmart.pk", passwordHash, role: "ADMIN" } });
  await db.user.createMany({
    data: Array.from({ length: 50 }, (_, i) => ({ name: `Vendor ${i + 1}`, email: `vendor${i + 1}@campusmart.pk`, passwordHash, role: "VENDOR" as const })),
  });
  await db.user.createMany({
    data: Array.from({ length: 500 }, (_, i) => ({ name: `Buyer ${i + 1}`, email: `buyer${i + 1}@campusmart.pk`, passwordHash })),
  });
  const vendorUsers = await db.user.findMany({ where: { role: "VENDOR" }, orderBy: { id: "asc" } });
  await db.vendor.createMany({
    data: vendorUsers.map((u, i) => {
      const type = (["STUDENT", "STUDENT", "SOCIETY", "OUTSIDE"] as const)[i % 4];
      return {
        name: type === "SOCIETY" ? `Society Shop ${i + 1}` : type === "OUTSIDE" ? `Campus Store ${i + 1}` : `Student Shop ${i + 1}`,
        slug: `shop-${i + 1}`,
        description: type === "OUTSIDE" ? "Outside seller approved to sell on campus" : "Run by COMSATS students",
        status: i < 48 ? ("APPROVED" as const) : ("PENDING" as const), // 2 vendors wait for admin approval
        sellerType: type,
        studentId: type === "OUTSIDE" ? null : `FA22-BCS-${String(100 + i).padStart(3, "0")}`,
        department: type === "OUTSIDE" ? null : pick(["Computer Science", "Electrical Engineering", "Management Sciences", "Mathematics"]),
        phone: `0300-${String(1000000 + i * 7919).slice(0, 7)}`,
        userId: u.id,
      };
    }),
  });
  const vendorIds = (await db.vendor.findMany({ where: { status: "APPROVED" }, select: { id: true } })).map((v) => v.id);
  const buyerIds = (await db.user.findMany({ where: { role: "BUYER" }, select: { id: true } })).map((u) => u.id);

  console.log("Products...");
  // 2,000 products: each catalog item is sold by several vendors at slightly different prices
  const base = Array.from({ length: 2000 }, (_, i) =>
    catalog.length
      ? catalog[i % catalog.length]
      : { title: `Campus Item ${i + 1}`, description: "A useful product sold by a student vendor.", priceCents: int(100, 20000) * 100, category: pick(Object.keys(leafIds)), images: [] },
  );
  await db.product.createMany({
    data: base.map((b) => ({
      title: b.title,
      description: b.description,
      priceCents: Math.round((b.priceCents * int(90, 110)) / 10000) * 100,
      stock: int(0, 50),
      vendorId: pick(vendorIds),
      categoryId: leafIds[b.category],
    })),
  });
  const products = await db.product.findMany({ select: { id: true, priceCents: true }, orderBy: { id: "asc" } });
  await db.productImage.createMany({
    data: products.flatMap((p, i) => (base[i].images.length ? base[i].images : ["/placeholder.png"]).map((url, position) => ({ productId: p.id, url, position }))),
  });

  console.log("Orders...");
  const statuses: OrderStatus[] = ["RESERVED", "CONFIRMED", "COMPLETED", "COMPLETED", "CANCELLED"];
  for (let batch = 0; batch < 5; batch++) {
    const orders = Array.from({ length: 1000 }, () => {
      const product = pick(products);
      const quantity = int(1, 3);
      return { userId: pick(buyerIds), status: pick(statuses), product, quantity };
    });
    const created = await db.order.createManyAndReturn({
      data: orders.map((o) => ({ userId: o.userId, status: o.status, totalCents: o.product.priceCents * o.quantity })),
      select: { id: true },
    });
    await db.orderItem.createMany({
      data: created.map((c, i) => ({ orderId: c.id, productId: orders[i].product.id, quantity: orders[i].quantity, priceCents: orders[i].product.priceCents })),
    });
  }

  console.log("Reviews...");
  const done = await db.orderItem.findMany({ where: { order: { status: "COMPLETED" } }, select: { productId: true, order: { select: { userId: true } } }, take: 1500 });
  await db.review.createMany({
    data: done.map((d) => ({ userId: d.order.userId, productId: d.productId, rating: int(3, 5), comment: "Good product, fast pickup." })),
    skipDuplicates: true,
  });

  console.log("Done. Login with admin@campusmart.pk / vendor1@campusmart.pk / buyer1@campusmart.pk, password: password123");
}

main().finally(() => db.$disconnect());
