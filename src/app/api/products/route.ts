import { z } from "zod";
import { apiError, logged } from "@/lib/api";
import { inCategory } from "@/lib/data";
import { db } from "@/lib/db";

const querySchema = z.object({
  q: z.string().max(100).optional(),
  category: z.string().max(100).optional(),
  cursor: z.coerce.number().int().positive().optional(),
});

// GET /api/products?q=&category=&cursor=
// Keyset (cursor) pagination: "WHERE id < cursor ORDER BY id DESC" stays fast on deep pages.
export const GET = logged(async (req: Request) => {
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return apiError(400, parsed.error.issues[0].message);
  const { q, category, cursor } = parsed.data;

  const items = await db.product.findMany({
    where: {
      status: "PUBLISHED",
      vendor: { status: "APPROVED" },
      ...(category ? inCategory(category) : {}),
      id: cursor ? { lt: cursor } : undefined,
      title: q ? { contains: q, mode: "insensitive" } : undefined,
    },
    orderBy: { id: "desc" },
    take: 20,
    select: { id: true, title: true, priceCents: true, stock: true },
  });
  const nextCursor = items.length === 20 ? items[items.length - 1].id : null;
  return Response.json({ items, nextCursor });
});
