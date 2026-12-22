import { expect, test } from "@playwright/test";

// Full buyer flow: register -> browse -> add to cart -> checkout -> confirmed -> view order
test("buyer can register, shop, check out and view the order", async ({ page }) => {
  const email = `e2e${Date.now()}@test.com`;
  await page.goto("/register");
  await page.getByLabel("Name").fill("E2E Buyer");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page).toHaveURL(/\/account/);

  // pick a product that is in stock
  await page.goto("/api/products");
  const { items } = JSON.parse((await page.locator("body").textContent()) ?? "{}");
  const product = items.find((p: { stock: number }) => p.stock > 1);
  await page.goto(`/products/${product.id}`);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page).toHaveURL(/\/cart/);
  await page.getByRole("link", { name: "Proceed to checkout" }).click();

  await page.getByLabel("Phone").fill("0300-1234567");
  await page.getByLabel("Room / block / landmark").fill("Room 214, Block B");
  await page.getByRole("button", { name: "Confirm order" }).click();
  await expect(page.getByRole("heading", { name: /your order is placed/ })).toBeVisible();

  await page.getByRole("link", { name: "Track order" }).click();
  await expect(page.getByText("Status: RESERVED")).toBeVisible();
  await expect(page.getByText(/Room 214, Block B/)).toBeVisible();
});
