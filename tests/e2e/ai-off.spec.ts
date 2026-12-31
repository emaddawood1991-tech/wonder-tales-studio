import { expect, test } from "@playwright/test";

// Run against a build made without NEXT_PUBLIC_ENABLE_AI=true.
test.skip(process.env.AI_OFF !== "true", "needs a build with AI switched off");

test("AI and photo upload are unavailable when switched off", async ({ page, request }) => {
  const api = await request.post("/api/generate/text", { headers: { "x-provider-key": "sk-test-0000000000" }, data: {} });
  expect(api.status()).toBe(403);

  await page.goto("/connections");
  await expect(page.getByText("switched off on this site")).toBeVisible();
  await expect(page.locator("input[type=password]")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "AI Connections" })).toHaveCount(0);

  await page.goto("/create");
  await page.getByRole("button", { name: "Personalise this book" }).click();
  await page.getByRole("button", { name: "3. Photographs" }).click();
  await expect(page.locator("input[type=file]")).toHaveCount(0);
  await expect(page.getByText("switched off on this site")).toBeVisible();
});

test("motion can be paused and the choice is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-still", "1");
  await page.reload();
  await expect(page.getByRole("button", { name: "Play motion" })).toBeVisible();
});
