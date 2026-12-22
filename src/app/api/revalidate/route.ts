import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { apiError, logged } from "@/lib/api";

const bodySchema = z.object({ tag: z.string().min(1).optional(), path: z.string().startsWith("/").optional() });

// POST /api/revalidate with header "x-revalidate-secret" and body { "tag": "products" } or { "path": "/" }
export const POST = logged(async (req: Request) => {
  if (req.headers.get("x-revalidate-secret") !== process.env.REVALIDATE_SECRET) return apiError(401, "Wrong secret");
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || (!parsed.data.tag && !parsed.data.path)) return apiError(400, "Send a tag or a path");
  if (parsed.data.tag) revalidateTag(parsed.data.tag, "max");
  if (parsed.data.path) revalidatePath(parsed.data.path);
  return Response.json({ revalidated: true, ...parsed.data });
});
