// N+1 evidence for the report: the same 24 product cards loaded in two ways.
// Run: npx tsx --env-file=.env.local scripts/nplus1.ts
import { db } from "@/lib/db";

let queries = 0;
db.$on("query", () => { queries++; });
const where = { status: "PUBLISHED" } as const;

// A: one query for the list, then two more queries for every product
async function loop() {
  const products = await db.product.findMany({ where, orderBy: { id: "desc" }, take: 24 });
  const out = [];
  for (const p of products) {
    const vendor = await db.vendor.findUnique({ where: { id: p.vendorId } });
    const rating = await db.review.aggregate({ where: { productId: p.id }, _avg: { rating: true } });
    out.push([p.id, vendor?.name, rating._avg.rating]);
  }
  return out;
}

// B: vendor through include, ratings through one groupBy
async function batched() {
  const products = await db.product.findMany({ where, orderBy: { id: "desc" }, take: 24, include: { vendor: true } });
  const ratings = await db.review.groupBy({ by: ["productId"], where: { productId: { in: products.map((p) => p.id) } }, _avg: { rating: true } });
  const avg = new Map(ratings.map((r) => [r.productId, r._avg.rating]));
  return products.map((p) => [p.id, p.vendor.name, avg.get(p.id) ?? null]);
}

async function measure(label: string, fn: () => Promise<unknown[]>) {
  const times: number[] = [];
  let count = 0;
  for (let i = 0; i < 20; i++) {
    queries = 0;
    const start = performance.now();
    await fn();
    times.push(performance.now() - start);
    count = queries;
  }
  times.sort((a, b) => a - b);
  console.log(`${label}: ${count} SQL queries, median ${times[10].toFixed(1)} ms (20 runs)`);
}

async function main() {
  const [a, b] = [await loop(), await batched()]; // warm up, and check both give the same data
  console.log("Same result from both versions:", JSON.stringify(a) === JSON.stringify(b));
  await measure("A) query in a loop (N+1)", loop);
  await measure("B) include + groupBy", batched);
  await db.$disconnect();
}

main();
