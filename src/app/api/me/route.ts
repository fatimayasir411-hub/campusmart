import { logged } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/me -> who is logged in (or null) + their wishlist product ids.
// Used by the header and the wishlist heart, so shop pages can stay static (ISR).
export const GET = logged(async () => {
  const session = await getSession();
  if (!session) return Response.json({ user: null, wishlist: [] }, { headers: { "Cache-Control": "no-store" } });
  const items = await db.wishlistItem.findMany({ where: { userId: session.id }, select: { productId: true } });
  return Response.json({ user: session, wishlist: items.map((i) => i.productId) }, { headers: { "Cache-Control": "no-store" } });
});
