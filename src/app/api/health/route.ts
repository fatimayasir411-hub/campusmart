import { apiError, logged } from "@/lib/api";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/health -> pings the database
export const GET = logged(async () => {
  const start = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", db: "up", ms: Date.now() - start });
  } catch {
    return apiError(500, "Database is down");
  }
});
