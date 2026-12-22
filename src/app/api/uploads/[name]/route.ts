import { readFile } from "node:fs/promises";
import path from "node:path";
import { apiError, logged } from "@/lib/api";

// Serves images that vendors uploaded (saved in the uploads/ folder)
export const GET = logged(async (_req: Request, { params }: { params: Promise<{ name: string }> }) => {
  const { name } = await params;
  if (!/^[\w-]+\.(jpeg|png|webp)$/.test(name)) return apiError(400, "Bad file name"); // blocks ../ tricks
  try {
    const file = await readFile(path.join(process.cwd(), "uploads", name));
    return new Response(file, { headers: { "Content-Type": `image/${name.split(".").pop()}`, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return apiError(404, "Image not found");
  }
});
