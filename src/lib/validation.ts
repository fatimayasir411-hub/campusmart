// Plain helpers and Zod schemas. No database here, so they are easy to unit test.
import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short"),
    email: z.email("Invalid email").toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["BUYER", "VENDOR"]),
    // seller details, only used when role is VENDOR
    shopName: z.string().trim().max(60).optional(),
    sellerType: z.enum(["STUDENT", "SOCIETY", "OUTSIDE"]).optional(),
    studentId: z.string().trim().max(30).optional(),
    department: z.string().trim().max(60).optional(),
    phone: z.string().trim().max(20).optional(),
  })
  .refine((d) => d.role === "BUYER" || (d.shopName && d.shopName.length >= 3), { message: "Shop name is required for sellers", path: ["shopName"] })
  .refine((d) => d.role === "BUYER" || d.sellerType, { message: "Choose what kind of seller you are", path: ["sellerType"] })
  .refine((d) => d.role === "BUYER" || d.sellerType === "OUTSIDE" || /^[A-Za-z]{2}\d{2}-[A-Za-z]{2,4}-\d{3}$/.test(d.studentId ?? ""), {
    message: "Student ID must look like FA22-BCS-123",
    path: ["studentId"],
  })
  .refine((d) => d.role === "BUYER" || /^[0-9+\- ]{10,15}$/.test(d.phone ?? ""), { message: "Enter a valid phone number", path: ["phone"] });

export const vendorProfileSchema = z.object({
  name: z.string().trim().min(3).max(60),
  description: z.string().trim().min(5).max(300),
  department: z.string().trim().max(60).optional(),
  phone: z.string().trim().regex(/^[0-9+\- ]{10,15}$/, "Enter a valid phone number"),
});

export const loginSchema = z.object({
  email: z.email("Invalid email").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const productSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive().max(1_000_000), // in rupees, saved as cents
  stock: z.coerce.number().int().min(0).max(10_000),
  categoryId: z.coerce.number().int().positive(),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(500),
});

export const vendorStatusSchema = z.enum(["PENDING", "APPROVED", "SUSPENDED"]);

// Checkout form: who receives the order, where on campus, and how they pay
export const LOCATIONS = ["Boys Hostel", "Girls Hostel", "Academic Block", "Library", "Cafeteria", "Main Gate"] as const;
export const PAYMENTS = {
  CASH_ON_DELIVERY: "Cash on delivery",
  MOBILE_WALLET: "JazzCash / Easypaisa on delivery",
  CASH_ON_PICKUP: "Cash at pickup",
} as const;
export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name").max(80),
  phone: z.string().trim().regex(/^[0-9+\- ]{10,15}$/, "Enter a valid phone number"),
  location: z.enum(LOCATIONS, "Choose a delivery point"),
  address: z.string().trim().min(3, "Add room, block or a landmark").max(120),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "MOBILE_WALLET", "CASH_ON_PICKUP"], "Choose a payment method"),
  note: z.string().trim().max(300).optional(),
});

export const orderStatusSchema = z.enum(["RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"]);

export const productQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().max(100).optional(),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  sort: z.enum(["new", "price_asc", "price_desc"]).default("new"),
  page: z.coerce.number().int().min(1).default(1), // only the page number shown; after/before decide the rows
  after: z.string().regex(/^\d+_\d+$/).optional(),
  before: z.string().regex(/^\d+_\d+$/).optional(),
});

// Only allow relative paths like "/account" so ?next= cannot send users to another site
export function safeNext(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/";
  return next;
}

// Where each role lands after login when no ?next= page was asked for
export function homeFor(role: string): string {
  return role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor/dashboard" : "/account";
}

export function formatPrice(cents: number): string {
  return "Rs " + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function toCents(rupees: number): number {
  return Math.round(rupees * 100);
}

export function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// Image upload rules: max 5 files, jpg/png/webp, max 2 MB each
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export function checkImages(files: { type: string; size: number }[]): string | null {
  if (files.length > 5) return "Up to 5 images allowed";
  for (const f of files) {
    if (!IMAGE_TYPES.includes(f.type)) return "Only JPG, PNG or WEBP images";
    if (f.size > 2 * 1024 * 1024) return "Each image must be under 2 MB";
  }
  return null;
}

// Simple in-memory rate limiter: max `limit` tries per key in `windowMs`
const hits = new Map<string, number[]>();
export function rateLimit(key: string, limit = 5, windowMs = 60_000, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length <= limit;
}
