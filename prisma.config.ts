import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

config({ path: ".env.local" }); // Prisma CLI reads the same file as Next.js

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: env("DATABASE_URL") },
});
