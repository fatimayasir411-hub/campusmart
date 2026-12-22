import { apiError, logged } from "@/lib/api";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic"; // never cached: stock must be live

// GET /api/products/5/stock -> { stock: 12 }
export const GET = logged(async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) return apiError(400, "Invalid product id");
  const product = await db.product.findUnique({ where: { id }, select: { stock: true } });
  if (!product) return apiError(404, "Product not found");
  return Response.json({ stock: product.stock }, { headers: { "Cache-Control": "no-store" } });
});
