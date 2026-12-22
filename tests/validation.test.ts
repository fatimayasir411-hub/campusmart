import { describe, expect, it } from "vitest";
import {
  checkImages, checkoutSchema, formatPrice, homeFor, loginSchema, productQuerySchema, productSchema,
  rateLimit, registerSchema, reviewSchema, safeNext, slugify, toCents,
} from "@/lib/validation";

describe("safeNext", () => {
  it("keeps relative paths", () => expect(safeNext("/account/orders")).toBe("/account/orders"));
  it("blocks other sites", () => {
    expect(safeNext("https://evil.com")).toBe("/");
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("/\\evil.com")).toBe("/");
    expect(safeNext(null)).toBe("/");
  });
});

describe("money", () => {
  it("formats cents as rupees", () => expect(formatPrice(123456)).toBe("Rs 1,234.56"));
  it("converts rupees to cents", () => expect(toCents(19.99)).toBe(1999));
});

describe("schemas", () => {
  it("accepts a valid register form and lowercases email", () => {
    const r = registerSchema.parse({ name: "Ali", email: "ALI@x.com", password: "12345678", role: "BUYER" });
    expect(r.email).toBe("ali@x.com");
  });
  it("rejects a short password", () => {
    expect(registerSchema.safeParse({ name: "Ali", email: "a@x.com", password: "123", role: "BUYER" }).success).toBe(false);
  });
  it("rejects an admin role on register", () => {
    expect(registerSchema.safeParse({ name: "Ali", email: "a@x.com", password: "12345678", role: "ADMIN" }).success).toBe(false);
  });
  it("rejects a bad login email", () => expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false));
  it("coerces product form strings to numbers", () => {
    const p = productSchema.parse({ title: "Calculator", description: "Scientific calculator", price: "1500", stock: "3", categoryId: "2" });
    expect(p.price).toBe(1500);
    expect(p.stock).toBe(3);
  });
  it("rejects negative stock", () => {
    expect(productSchema.safeParse({ title: "Pen", description: "Blue ink pen", price: "10", stock: "-1", categoryId: "1" }).success).toBe(false);
  });
  it("limits review rating to 1-5", () => expect(reviewSchema.safeParse({ rating: "6", comment: "great" }).success).toBe(false));
  it("accepts only real page cursors", () => {
    expect(productQuerySchema.safeParse({ after: "839700_2000" }).success).toBe(true);
    expect(productQuerySchema.safeParse({ after: "1; DROP TABLE" }).success).toBe(false);
  });
  it("gives defaults for the product query", () => expect(productQuerySchema.parse({})).toEqual({ sort: "new", page: 1 }));
});

describe("seller registration", () => {
  const base = { name: "Ali", email: "a@x.com", password: "12345678", role: "VENDOR" };
  it("requires a valid student ID for student sellers", () => {
    expect(registerSchema.safeParse({ ...base, shopName: "Ali Books", sellerType: "STUDENT", studentId: "abc", phone: "03001234567" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, shopName: "Ali Books", sellerType: "STUDENT", studentId: "FA22-BCS-123", phone: "03001234567" }).success).toBe(true);
  });
  it("lets outside sellers register without a student ID", () => {
    expect(registerSchema.safeParse({ ...base, shopName: "City Store", sellerType: "OUTSIDE", phone: "0300-1234567" }).success).toBe(true);
  });
  it("sends each role to its own dashboard after login", () => {
    expect([homeFor("BUYER"), homeFor("VENDOR"), homeFor("ADMIN")]).toEqual(["/account", "/vendor/dashboard", "/admin"]);
  });
});

describe("images", () => {
  it("allows up to 5 small images", () => expect(checkImages([{ type: "image/png", size: 1000 }])).toBeNull());
  it("rejects more than 5 images", () => expect(checkImages(Array(6).fill({ type: "image/png", size: 1 }))).toMatch(/5/));
  it("rejects wrong type and big files", () => {
    expect(checkImages([{ type: "application/pdf", size: 1 }])).not.toBeNull();
    expect(checkImages([{ type: "image/jpeg", size: 3 * 1024 * 1024 }])).not.toBeNull();
  });
});

describe("helpers", () => {
  it("slugifies names", () => expect(slugify("Ali's Book Shop!")).toBe("ali-s-book-shop"));
  it("rate limits after 5 tries", () => {
    const results = Array.from({ length: 6 }, () => rateLimit("test-key", 5, 60_000, 1000));
    expect(results).toEqual([true, true, true, true, true, false]);
  });
});

describe("checkoutSchema", () => {
  const good = { fullName: "Ali Khan", phone: "0300-1234567", location: "Boys Hostel", address: "Room 214", paymentMethod: "CASH_ON_DELIVERY" };
  it("accepts valid delivery details", () => {
    expect(checkoutSchema.safeParse(good).success).toBe(true);
  });
  it("rejects a bad phone number", () => {
    expect(checkoutSchema.safeParse({ ...good, phone: "12" }).success).toBe(false);
  });
  it("rejects an unknown delivery point or payment method", () => {
    expect(checkoutSchema.safeParse({ ...good, location: "Mars" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...good, paymentMethod: "BITCOIN" }).success).toBe(false);
  });
});
