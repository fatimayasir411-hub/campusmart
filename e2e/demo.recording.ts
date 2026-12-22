// Records the demo video (not part of the test suite). Needs the app on port 3000.
// Rehearsal, changes no data:  npx tsx e2e/demo.recording.ts --dry
// Real recording:              npx tsx e2e/demo.recording.ts
import { mkdirSync, rmSync } from "node:fs";
import { chromium, type Locator, type Page } from "@playwright/test";

const BASE = "http://localhost:3000";
const DRY = process.argv.includes("--dry");
const BOOK = 1881; // calculus book the buyer orders
const VENDOR_BOOK = 1695; // vendor1's book: ordered too, and its price is edited
const OTHER_ORDER = 4329; // belongs to buyer2
const NEW_PRICE = "4650";

const BLUR = `setInterval(() => document.querySelectorAll("td span").forEach((el) => {
  if (/@/.test(el.textContent) && !/@campusmart\\.pk/.test(el.textContent)) el.style.filter = "blur(6px)";
}), 16)`;
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith("--")); // e.g. --dry admin routing

let planned = 0; // total length of all pauses
let page: Page;

async function pause(ms: number) {
  planned += ms;
  await page.waitForTimeout(DRY ? 50 : ms);
}

// Caption at the bottom of the video
async function say(text: string, ms = 4500) {
  await page.evaluate((t) => {
    document.getElementById("demo-caption")?.remove();
    const box = document.createElement("div");
    box.id = "demo-caption";
    box.textContent = t;
    box.style.cssText = "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9999;max-width:90%;padding:10px 22px;border-radius:12px;background:#000d;color:#fff;font:600 20px sans-serif;text-align:center;border:1px solid #38bdf8;pointer-events:none";
    document.body.append(box);
  }, text);
  await pause(ms);
}

// Outline the element so the viewer sees what is used, then act on it
async function show(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  await target.evaluate((el) => { (el as HTMLElement).style.outline = "3px solid #facc15"; });
  await pause(1100);
}
async function click(target: Locator) {
  await show(target);
  await target.click();
}
// Buttons that change the database are only checked, not pressed, in a rehearsal
async function clickSave(target: Locator) {
  await show(target);
  await target.click({ trial: DRY });
}
async function type(target: Locator, text: string) {
  await show(target);
  await target.fill("");
  await target.pressSequentially(text, { delay: DRY ? 0 : 90 });
}
async function open(path: string) {
  await page.goto(BASE + path);
  await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {}); // stop waiting after 3 s
}
async function scroll(y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);
  await pause(2200);
}
const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
const link = (name: string) => page.getByRole("link", { name, exact: true }).first();

async function login(email: string, landsOn: string) {
  await type(page.locator("[name=email]"), email);
  await type(page.locator("[name=password]"), "password123");
  await click(button("Login"));
  await page.waitForURL(`**${landsOn}`);
  await page.locator("h1").first().waitFor();
}

async function buyer() {
  await open("/");
  await say("CampusMart: a campus marketplace built with Next.js 16, Prisma and PostgreSQL", 6000);
  await say("A visitor lands on the home page, which is static and refreshed every 60 seconds (ISR)");
  await scroll(750);
  await say("Shop by category");
  await click(page.locator('main a[href="/categories/books"]').first());
  await page.waitForURL("**/categories/books");
  await say("Category pages use a catch-all route, up to three levels deep");
  await open("/categories/books/engineering/mechanics");
  await say("For example: books / engineering / mechanics");

  await click(link("Products"));
  await page.waitForURL("**/products");
  await say("The catalogue is rendered on the server for every search");
  await type(page.getByLabel("Search products"), "calculus");
  await page.waitForURL("**q=calculus**");
  await say("Search is debounced: it updates the URL and shows suggestions");
  await page.getByLabel("Search products").blur();
  await show(page.locator("select[name=category]"));
  await page.locator("select[name=category]").selectOption("textbooks");
  await type(page.locator("[name=min]"), "2400");
  await type(page.locator("[name=max]"), "2600");
  await click(button("Apply"));
  await page.waitForURL("**max=2600**");
  await say("Filtered by category and price, and the filters stay in the URL");

  await click(page.locator(`main a[href="/products/${BOOK}"]`).first());
  await page.waitForURL(`**/products/${BOOK}`);
  await say("Product page: static with ISR, while stock and reviews load separately");
  await say("The visitor presses the wishlist heart, but this needs an account");
  await click(page.getByRole("button", { name: "Add to wishlist" }));
  await page.waitForURL("**/login?**");
  await say("The visitor is sent to login, and the product is remembered in the URL");
  await login("buyer1@campusmart.pk", `/products/${BOOK}`);
  await say("After login the buyer is back on the same product");
  await click(button("Add to cart"));
  await page.waitForURL("**/cart");
  await say("The cart is kept in a cookie. Let's add one more book");
  await open(`/products/${VENDOR_BOOK}`);
  await click(button("Add to cart"));
  await page.waitForURL("**/cart");
  await say("Two books from two different sellers in one cart");
  await click(link("Proceed to checkout"));
  await page.waitForURL("**/checkout");
  await say("Checkout: delivery point on campus and payment method");
  await type(page.locator("[name=phone]"), "0300-1234567");
  await type(page.locator("[name=address]"), "Room 214, Block B");
  await say("Confirming reserves the stock in one database transaction, so nothing is oversold");
  await clickSave(button("Confirm order"));
  if (!DRY) {
    await page.waitForURL("**/checkout/success**");
    await say("The order is placed and the stock is reserved");
  }
  await open("/account/orders");
  await say("My orders");
  await click(page.locator('main a[href^="/account/orders/"], section a[href^="/account/orders/"], td a').first());
  await page.waitForURL(/\/account\/orders\/\d+/);
  await say("The order detail page");
  await say(`Now the buyer changes the URL to another user's order: /account/orders/${OTHER_ORDER}`);
  await open(`/account/orders/${OTHER_ORDER}`);
  await say("404: the server checks who owns the order, so nothing leaks", 6000);
  await open("/account/orders");
  await click(button("Logout"));
  await page.waitForURL(`${BASE}/`);
}

async function vendor() {
  await open("/login");
  await say("Next: the seller. Vendor 1 logs in");
  await login("vendor1@campusmart.pk", "/vendor/dashboard");
  await say("Each role lands on its own dashboard");
  await open(`/products/${VENDOR_BOOK}`);
  await say("This is one of the vendor's books. Remember the price");
  await open("/vendor/products");
  await say("The vendor sees only their own products");
  await click(page.locator(`a[href="/vendor/products/${VENDOR_BOOK}/edit"]`));
  await page.waitForURL("**/edit");
  await type(page.locator("[name=price]"), NEW_PRICE);
  await say("Publish now clears the cached pages for this product");
  await clickSave(button("Publish now"));
  if (!DRY) await page.waitForURL("**/vendor/products");
  await open(`/products/${VENDOR_BOOK}`);
  if (!DRY) await page.getByText("Rs 4,650.00").first().waitFor();
  await say("The public page shows the new price at once: on-demand cache invalidation", 6000);
  await open("/vendor/orders");
  await say("Vendor orders: the order the buyer just placed is at the top");
  const row = page.locator("tbody tr").first();
  await show(row.locator("select"));
  await row.locator("select").selectOption("CONFIRMED");
  await clickSave(row.getByRole("button", { name: "Update" }));
  await pause(1000);
  await open("/vendor/orders"); // reload: the dropdown shows the old status until then
  if (!DRY && (await row.locator("select").inputValue()) !== "CONFIRMED") throw new Error("status not updated");
  await say("The seller confirmed the order");
  await click(button("Logout"));
  await page.waitForURL(`${BASE}/`);
}

async function admin() {
  await open("/login");
  await say("Last role: the admin");
  await login("admin@campusmart.pk", "/admin");
  await say("Platform overview");
  await open("/admin/vendors");
  await say("The admin approves new shops or suspends them");
  await open("/admin/reports");
  await say("Reports: order totals by status, and moderation of listings and reviews");
  await scroll(500);
  await scroll(0);
  await click(button("Logout"));
  await page.waitForURL(`${BASE}/`);
}

async function routing() {
  await open("/help");
  await say("The help centre is one optional catch-all route, fully static");
  await open("/help/orders/refunds");
  await say("The same file also serves /help/orders/refunds");
  await say(`Opening the old address /shop/${BOOK} ...`, 3500);
  await open(`/shop/${BOOK}`);
  if (!page.url().endsWith(`/products/${BOOK}`)) throw new Error("redirect failed");
  await say(`... redirects to /products/${BOOK}`);
  await open("/s/shop-1");
  if (!page.url().endsWith("/s/shop-1")) throw new Error("rewrite failed");
  await say("The short link /s/shop-1 shows the vendor page through a rewrite");
  await say("Thank you for watching CampusMart", 5000);
}

// Set the price of VENDOR_BOOK through the app, so the cached pages are refreshed too
async function setPrice(p: Page, price: string) {
  await p.goto(`${BASE}/login`);
  await p.locator("[name=email]").fill("vendor1@campusmart.pk");
  await p.locator("[name=password]").fill("password123");
  await p.getByRole("button", { name: "Login", exact: true }).click();
  await p.waitForURL("**/vendor/dashboard");
  await p.goto(`${BASE}/vendor/products/${VENDOR_BOOK}/edit`);
  const old = await p.locator("[name=price]").inputValue();
  if (old !== price) {
    await p.locator("[name=price]").fill(price);
    await p.getByRole("button", { name: "Publish now" }).click();
    await p.waitForURL("**/vendor/products");
  }
  return old;
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", slowMo: DRY ? 0 : 400 });
  const size = { width: 1280, height: 720 };
  const dir = "report-evidence/video-tmp";
  mkdirSync(dir, { recursive: true });
  const start = Date.now();
  const context = await browser.newContext({ viewport: size, recordVideo: { dir, size } });
  // Blur real email addresses (everything except the seeded @campusmart.pk accounts)
  await context.addInitScript({ content: BLUR });
  page = await context.newPage();
  page.setDefaultTimeout(15_000);
  const video = page.video();
  try {
    for (const scene of [buyer, vendor, admin, routing].filter((s) => !ONLY.length || ONLY.includes(s.name))) {
      await scene();
      console.log(`${scene.name} done at ${((Date.now() - start) / 1000).toFixed(0)} s`);
    }
  } catch (e) {
    process.exitCode = 1;
    console.error("Stopped at", page.url(), e);
    await page.screenshot({ path: `${dir}/error.png` });
  }
  await context.close(); // finishes the video file
  console.log(`Length ${((Date.now() - start) / 1000).toFixed(0)} s, pauses ${(planned / 1000).toFixed(0)} s`);
  if (!DRY) {
    await video?.saveAs("report-evidence/demo.webm");
    const other = await browser.newContext();
    const was = await setPrice(await other.newPage(), "4815");
    console.log(`Price put back to 4815 (was ${was})`);
  }
  await browser.close();
  if (!process.exitCode) rmSync(dir, { recursive: true, force: true });
}

main();
