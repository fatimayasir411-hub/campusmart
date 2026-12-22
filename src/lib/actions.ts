"use server";
// All Server Actions. Every action validates input with Zod and checks the role on the server.
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { createSession, getSession, requireRole } from "@/lib/auth";
import { readCart, writeCart } from "@/lib/cart";
import { reserveCart } from "@/lib/reserve";
import {
  checkImages, checkoutSchema, loginSchema, orderStatusSchema, productSchema, rateLimit,
  homeFor, registerSchema, reviewSchema, safeNext, slugify, toCents, vendorProfileSchema, vendorStatusSchema,
} from "@/lib/validation";

const SIGN_UP_FIRST = "Please log in or register to save items to your wishlist";

const fail = (to: string, message: string): never => redirect(`${to}${to.includes("?") ? "&" : "?"}error=${encodeURIComponent(message)}`);

// ---------- Auth ----------
export async function register(formData: FormData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("/register", parsed.error.issues[0].message);
  const { name, email, password, role, shopName, sellerType, studentId, department, phone } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) return fail("/register", "Email already registered");

  // A seller gets a vendor profile that starts as PENDING until an admin approves it
  const shop = shopName ?? name;
  const user = await db.user.create({
    data: {
      name, email, role,
      passwordHash: await bcrypt.hash(password, 10),
      vendor: role === "VENDOR"
        ? {
            create: {
              name: shop,
              slug: `${slugify(shop)}-${Date.now().toString(36)}`,
              description: sellerType === "OUTSIDE" ? `${shop}, outside seller` : `${shop}, run by ${name}`,
              sellerType,
              studentId: sellerType === "OUTSIDE" ? null : studentId?.toUpperCase(),
              department: department || null,
              phone,
            },
          }
        : undefined,
    },
  });
  await createSession({ id: user.id, name: user.name, role: user.role });
  redirect(homeFor(role));
}

export async function login(formData: FormData) {
  const rawNext = formData.get("next");
  const next = safeNext(rawNext);
  const back = rawNext ? `/login?next=${encodeURIComponent(next)}` : "/login";
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(back, parsed.error.issues[0].message);
  if (!rateLimit(`login:${parsed.data.email}`)) return fail(back, "Too many attempts, wait a minute");

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return fail(back, "Wrong email or password");
  await createSession({ id: user.id, name: user.name, role: user.role });
  redirect(rawNext ? next : homeFor(user.role)); // no ?next= -> go to this user's own dashboard
}

export async function logout() {
  (await cookies()).delete("session");
  redirect("/");
}

// ---------- Products (vendor) ----------
async function saveImages(formData: FormData, to: string) {
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  const error = checkImages(files);
  if (error) fail(to, error);
  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  const urls: string[] = [];
  for (const file of files) {
    const name = `${randomUUID()}.${file.type.split("/")[1]}`;
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    urls.push(`/api/uploads/${name}`);
  }
  return urls;
}

// "Publish now" -> updateTag: the catalogue shows the change immediately.
// Normal save -> revalidateTag(..., "max"): visitors see the change within the 60 s revalidation window.
function refreshProduct(id: number, now = true) {
  if (now) {
    updateTag("products");
    updateTag(`product-${id}`);
  } else {
    revalidateTag("products", "max");
    revalidateTag(`product-${id}`, "max");
  }
  revalidatePath("/vendor/products");
}

async function myVendor() {
  const session = await requireRole("VENDOR");
  const vendor = await db.vendor.findUniqueOrThrow({ where: { userId: session.id } });
  if (vendor.status !== "APPROVED") fail("/vendor/dashboard", "Your shop must be approved by the admin before you can manage products");
  return vendor;
}

// Which button the vendor pressed: "draft", "save" or "publish"
function intentOf(formData: FormData) {
  const intent = formData.get("intent");
  return intent === "draft" || intent === "publish" ? intent : "save";
}

export async function createProduct(formData: FormData) {
  const vendor = await myVendor();
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("/vendor/products/new", parsed.error.issues[0].message);
  const urls = await saveImages(formData, "/vendor/products/new");
  const { price, ...rest } = parsed.data;
  const product = await db.product.create({
    data: {
      ...rest,
      priceCents: toCents(price),
      status: intentOf(formData) === "draft" ? "DRAFT" : "PUBLISHED",
      vendorId: vendor.id,
      images: { create: urls.map((url, position) => ({ url, position })) },
    },
  });
  refreshProduct(product.id);
  redirect("/vendor/products");
}

export async function updateProduct(id: number, formData: FormData) {
  const vendor = await myVendor();
  const to = `/vendor/products/${id}/edit`;
  const product = await db.product.findUnique({ where: { id }, include: { _count: { select: { images: true } } } });
  if (!product || product.vendorId !== vendor.id) return fail("/vendor/products", "Not your product"); // ownership check
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(to, parsed.error.issues[0].message);
  const urls = await saveImages(formData, to);
  if (product._count.images + urls.length > 5) return fail(to, "Up to 5 images allowed");
  const { price, ...rest } = parsed.data;
  const intent = intentOf(formData);
  await db.product.update({
    where: { id },
    data: {
      ...rest,
      priceCents: toCents(price),
      status: intent === "draft" ? "DRAFT" : intent === "publish" ? "PUBLISHED" : undefined,
      images: { create: urls.map((url, i) => ({ url, position: product._count.images + i })) },
    },
  });
  refreshProduct(id, intent !== "save");
  redirect("/vendor/products");
}

export async function deleteProduct(id: number) {
  const vendor = await myVendor();
  const result = await db.product.deleteMany({ where: { id, vendorId: vendor.id } }); // only deletes own product
  if (result.count === 0) return fail("/vendor/products", "Not your product");
  refreshProduct(id);
}

// ---------- Buyer ----------
export async function setWishlist(productId: number, save: boolean) {
  const session = await getSession();
  if (!session) redirect(`/login?next=/products/${productId}&error=${encodeURIComponent(SIGN_UP_FIRST)}`); // visitors must sign up first
  if (save) {
    await db.wishlistItem.upsert({
      where: { userId_productId: { userId: session.id, productId } },
      create: { userId: session.id, productId },
      update: {},
    });
  } else {
    await db.wishlistItem.deleteMany({ where: { userId: session.id, productId } });
  }
  revalidatePath("/account/wishlist");
}

// ---------- Cart and checkout ----------
const clampQty = (v: unknown) => Math.max(1, Math.min(10, Number(v) || 1));

// "Add to cart" or "Buy now" (intent=buy goes straight to checkout)
export async function addToCart(productId: number, formData: FormData) {
  const cart = await readCart();
  cart[productId] = clampQty((cart[productId] ?? 0) + clampQty(formData.get("qty")));
  await writeCart(cart);
  redirect(formData.get("intent") === "buy" ? "/checkout" : "/cart");
}

export async function updateCartItem(productId: number, formData: FormData) {
  const cart = await readCart();
  const qty = Number(formData.get("qty"));
  if (qty <= 0) delete cart[productId];
  else cart[productId] = clampQty(qty);
  await writeCart(cart);
  revalidatePath("/cart");
}

// Checkout: validate details, then reserve every item in one transaction (see lib/reserve.ts)
export async function placeOrder(formData: FormData) {
  const session = await getSession();
  if (!session) redirect(`/login?next=/checkout&error=${encodeURIComponent("Please log in or register to checkout")}`);
  if (session.role !== "BUYER") return fail("/checkout", "Only buyer accounts can place orders");
  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("/checkout", parsed.error.issues[0].message);
  const cart = await readCart();
  const ids = Object.keys(cart).map(Number);
  if (ids.length === 0) return fail("/cart", "Your cart is empty");

  let order;
  try {
    order = await reserveCart(session.id, cart, parsed.data);
  } catch (e) {
    return fail("/cart", e instanceof Error ? e.message : "Checkout failed");
  }
  ids.forEach((id) => updateTag(`product-${id}`));
  await writeCart({});
  redirect(`/checkout/success?order=${order.id}`);
}

// Only buyers with a COMPLETED order for this product can review it
export async function addReview(productId: number, formData: FormData) {
  const session = await requireRole("BUYER");
  const to = `/products/${productId}`;
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(to, parsed.error.issues[0].message);
  const bought = await db.orderItem.findFirst({ where: { productId, order: { userId: session.id, status: "COMPLETED" } } });
  if (!bought) return fail(to, "Only buyers with a completed order can review");
  await db.review.upsert({
    where: { userId_productId: { userId: session.id, productId } },
    create: { ...parsed.data, userId: session.id, productId },
    update: parsed.data,
  });
  revalidatePath(to);
}

// ---------- Orders and admin ----------
export async function updateOrderStatus(orderId: number, formData: FormData) {
  const session = await requireRole("VENDOR", "ADMIN");
  const status = orderStatusSchema.safeParse(formData.get("status"));
  if (!status.success) return fail("/vendor/orders", "Invalid status");
  if (session.role === "VENDOR") {
    // ownership: the order must contain one of this vendor's products
    const mine = await db.orderItem.findFirst({ where: { orderId, product: { vendor: { userId: session.id } } } });
    if (!mine) return fail("/vendor/orders", "Not your order");
  }
  await db.order.update({ where: { id: orderId }, data: { status: status.data } });
  revalidatePath("/vendor/orders");
}

export async function updateVendorProfile(formData: FormData) {
  const session = await requireRole("VENDOR");
  const parsed = vendorProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("/vendor/dashboard", parsed.error.issues[0].message);
  const vendor = await db.vendor.update({ where: { userId: session.id }, data: { ...parsed.data, department: parsed.data.department || null } });
  updateTag(`vendor-${vendor.slug}`);
  updateTag("vendors");
  redirect("/vendor/dashboard?saved=1");
}

// Admin: approve or suspend a vendor
export async function setVendorStatus(vendorId: number, formData: FormData) {
  await requireRole("ADMIN");
  const status = vendorStatusSchema.safeParse(formData.get("status"));
  if (!status.success) return fail("/admin/vendors", "Invalid status");
  await db.vendor.update({ where: { id: vendorId }, data: { status: status.data } });
  updateTag("vendors");
  updateTag("products"); // a suspended vendor's products leave the catalogue
  revalidatePath("/admin/vendors");
}

// Admin: remove a listing
export async function adminDeleteProduct(productId: number) {
  await requireRole("ADMIN");
  await db.product.deleteMany({ where: { id: productId } });
  refreshProduct(productId);
  revalidatePath("/admin/reports");
}

// Admin: remove a review
export async function adminDeleteReview(reviewId: number) {
  await requireRole("ADMIN");
  const review = await db.review.findUnique({ where: { id: reviewId } });
  if (!review) return;
  await db.review.delete({ where: { id: reviewId } });
  revalidatePath(`/products/${review.productId}`);
  revalidatePath("/admin/reports");
}
