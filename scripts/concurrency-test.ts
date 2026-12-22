// Concurrency test: 20 buyers check out the last 5 units at the same moment, using the
// same reserveCart() as the real checkout. Exactly 5 must succeed and stock must end at 0.
// It makes its own test product and removes it (and its orders) at the end.
// Run: npm run concurrency
import { db } from "@/lib/db";
import { reserveCart } from "@/lib/reserve";

const details = { fullName: "Test Buyer", phone: "0300-1234567", location: "Library", address: "Concurrency test", paymentMethod: "CASH_ON_DELIVERY" } as const;

async function main() {
  const buyer = await db.user.findFirstOrThrow({ where: { role: "BUYER" } });
  const vendor = await db.vendor.findFirstOrThrow({ where: { status: "APPROVED" } });
  const category = await db.category.findFirstOrThrow();
  const { id } = await db.product.create({ data: { title: "Concurrency test item", description: "Temporary", priceCents: 100, stock: 5, vendorId: vendor.id, categoryId: category.id } });
  try {
    const results = await Promise.allSettled(Array.from({ length: 20 }, () => reserveCart(buyer.id, { [id]: 1 }, details)));
    const ok = results.filter((r) => r.status === "fulfilled").length;
    const messages = new Set(results.flatMap((r) => (r.status === "rejected" ? [String(r.reason.message)] : [])));
    const { stock } = await db.product.findUniqueOrThrow({ where: { id } });
    console.log(`Successful checkouts: ${ok} of 20, stock left: ${stock}`);
    console.log("Message for the others:", [...messages].join(" | "));
    const pass = ok === 5 && stock === 0;
    console.log(pass ? "PASS: no overselling" : "FAIL");
    if (!pass) process.exitCode = 1;
  } finally {
    await db.order.deleteMany({ where: { items: { some: { productId: id } } } });
    await db.product.delete({ where: { id } });
    await db.$disconnect();
  }
}

main();
