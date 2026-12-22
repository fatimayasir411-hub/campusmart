import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// One shared client. PrismaPg uses a pg connection pool (max 10 connections).
function createClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 10 });
  const client = new PrismaClient({ adapter, log: [{ emit: "event", level: "query" }] });
  // Slow query log: print any query slower than 200 ms
  client.$on("query", (e) => {
    if (e.duration > 200) console.log(JSON.stringify({ level: "warn", msg: "slow query", ms: e.duration, query: e.query }));
  });
  return client;
}

const g = globalThis as unknown as { prisma?: ReturnType<typeof createClient> };
export const db = g.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;
