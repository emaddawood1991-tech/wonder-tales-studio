import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
});
test.afterEach(() => expect(errors).toEqual([]));

/** A small real PNG produced by the browser, used as an upload. */
async function pngFile(page: Page) {
  const data = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 600;
    const x = c.getContext("2d")!;
    x.fillStyle = "#2a9d8f";
    x.fillRect(0, 0, 600, 600);
    return c.toDataURL("image/png").split(",")[1];
  });
  return { name: "photo.png", mimeType: "image/png", buffer: Buffer.from(data, "base64") };
}

async function saveDownload(page: Page, click: () => Promise<void>) {
  const [download] = await Promise.all([page.waitForEvent("download"), click()]);
  return readFile((await download.path())!);
}

const thumbs = (page: Page) => page.getByRole("complementary", { name: "Pages" }).getByRole("listitem");

test("library shows 25 adventures with working covers", async ({ page }) => {
  await page.goto("/");
  const covers = page.getByRole("img", { name: /^Cover artwork/ });
  await expect(covers).toHaveCount(25);
  for (const img of await covers.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  }
  await page.getByLabel("Search stories").fill("dragon");
  expect(await covers.count()).toBeLessThan(25);
});

test("installable: manifest and offline worker load without errors", async ({ page }) => {
  const failures: string[] = [];
  page.on("console", (m) => m.type() === "error" && failures.push(m.text()));
  await page.goto("/");
  await expect.poll(() => page.evaluate(async () => Boolean((await navigator.serviceWorker.ready).active))).toBe(true);
  expect((await page.request.get("/manifest.webmanifest")).ok()).toBe(true);
  expect(failures).toEqual([]);
});

test("personalise, review, edit, save, reopen and export a book", async ({ page }) => {
  await page.goto("/create?template=brave-little-knight");
  await page.getByRole("button", { name: "Personalise this book" }).click();
  await page.getByLabel("Child's first name").fill("Lina");
  await page.getByLabel("Pronouns").selectOption("she");
  await page.getByLabel("Dedication (optional)").fill("For Lina, from Baba");

  await page.getByRole("button", { name: "3. Photographs" }).click();
  await expect(page.getByLabel("Add photographs")).toBeDisabled();
  await page.getByRole("checkbox", { name: /parent or legal guardian/ }).check();
  await page.getByLabel("Add photographs").setInputFiles(await pngFile(page));
  await expect(page.getByRole("img", { name: "Reference photograph 1" })).toBeVisible();

  await page.getByRole("button", { name: "6. Story" }).click();
  await page.getByRole("button", { name: /Use the sample story/ }).click();
  await expect(page.getByRole("textbox", { name: "Story page 2", exact: true })).toHaveValue(/Lina had a helmet that slid over her nose/);
  await page.getByRole("textbox", { name: "Story page 1", exact: true }).fill("Every night the hill roared.");

  await page.getByRole("button", { name: "8. Edit" }).click();
  await expect(thumbs(page)).toHaveCount(14);
  await thumbs(page).nth(2).getByRole("button").click();
  await page.getByRole("button", { name: "Add page" }).click();
  await expect(thumbs(page)).toHaveCount(15);
  await page.getByRole("button", { name: "Duplicate" }).click();
  await expect(thumbs(page)).toHaveCount(16);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(thumbs(page)).toHaveCount(15);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(thumbs(page)).toHaveCount(16);
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(thumbs(page)).toHaveCount(15);
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(thumbs(page)).toHaveCount(14);

  // Reorder by moving a page, then check the order really changed.
  await thumbs(page).nth(2).getByRole("button").click();
  await page.getByRole("button", { name: "Move down" }).click();
  const canvasLabel = () => page.getByRole("region", { name: "Canvas" }).getByRole("img").first().getAttribute("aria-label");
  await expect.poll(canvasLabel).toContain("Every night the hill roared.");
  await expect.poll(canvasLabel).toContain("Page 4");
  await page.getByRole("button", { name: "Undo" }).click();

  // Drag, keyboard-move and restyle a text box.
  await thumbs(page).nth(2).getByRole("button").click();
  const box = page.getByRole("button", { name: /^Text: Every night/ });
  const before = (await box.boundingBox())!;
  await page.mouse.move(before.x + 40, before.y + 20);
  await page.mouse.down();
  await page.mouse.move(before.x + 40, before.y - 40, { steps: 5 });
  await page.mouse.up();
  expect((await box.boundingBox())!.y).toBeLessThan(before.y - 30);
  await box.press("ArrowDown");
  await page.getByRole("textbox", { name: "Words", exact: true }).fill("Every night the hill roared loudly.");
  await page.getByLabel(/^Size:/).fill("20");
  await page.getByLabel("Upload or replace picture").setInputFiles(await pngFile(page));
  await expect(page.getByRole("button", { name: /^Picture, layer 1/ })).toBeVisible();

  await page.getByRole("button", { name: "Read fullscreen" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Saved on this device" })).toBeVisible();
  await page.reload();
  await thumbs(page).nth(2).getByRole("button").click();
  await expect(page.getByRole("button", { name: /hill roared loudly/ })).toBeVisible();

  await page.getByRole("link", { name: "Export", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Print checks" })).toBeVisible();
  await expect(page.getByText(/\d+ (error|errors), \d+ warnings/)).toContainText("0 errors");

  async function pdf(profile: string, part: string) {
    await page.getByLabel("Print profile").selectOption(profile);
    await page.getByLabel("What to include").selectOption(part);
    await page.getByRole("button", { name: /^Preview PDF/ }).click();
    await expect(page.getByTitle("PDF preview")).toBeVisible({ timeout: 90_000 });
    const bytes = await saveDownload(page, () => page.getByRole("button", { name: /^Download PDF/ }).click());
    return PDFDocument.load(bytes);
  }

  const digital = await pdf("digital", "book");
  expect(digital.getPageCount()).toBe(14);
  expect(digital.getPage(0).getSize()).toEqual({ width: 576, height: 576 });
  const interior = await pdf("print", "interior");
  expect(interior.getPageCount()).toBe(12);
  expect(interior.getPage(0).getSize().width).toBeCloseTo(594, 1);
  expect(interior.getPage(0).getTrimBox().width).toBeCloseTo(576, 1);
  expect((await pdf("digital", "cover")).getPageCount()).toBe(2);

  const png = await saveDownload(page, () => page.getByRole("button", { name: /^Download PNG/ }).click());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2400, 2400]);
  const project = await saveDownload(page, () => page.getByRole("button", { name: "Full project file" }).click());

  await page.goto("/books");
  await page.getByLabel("Open a project file").setInputFiles({ name: "p.json", mimeType: "application/json", buffer: project });
  await expect(page.getByRole("button", { name: "Delete", exact: true })).toHaveCount(2);
  await page.getByLabel("Open a project file").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByRole("alert").filter({ hasText: "not a Wonder Tales project" })).toBeVisible();

  await page.goto("/settings");
  await page.getByRole("button", { name: "Delete all my data" }).click();
  await expect(page.getByText(/have been removed/)).toBeVisible();
  await page.goto("/books");
  await expect(page.getByText("No books yet.")).toBeVisible();
});

test.describe(() => {
test.use({ serviceWorkers: "block" });
test("AI flow: connect, write, draw and translate (provider replies are faked in this test)", async ({ page }) => {
  const sent: { url: string; key: string; body: Record<string, unknown> }[] = [];
  await page.goto("/connections");
  const image = `data:image/png;base64,${(await pngFile(page)).buffer.toString("base64")}`;
  const draft = (word: string) => JSON.stringify({ title: `${word} title`, pages: Array.from({ length: 10 }, (_, i) => ({ text: `${word} ${i + 1}`, note: "a room" })) });
  await page.route("**/api/**", async (route) => {
    const body = route.request().postDataJSON();
    sent.push({ url: route.request().url(), key: route.request().headers()["x-provider-key"], body });
    if (route.request().url().endsWith("/api/models")) return route.fulfill({ json: { text: ["test-text"], image: ["test-image"] } });
    if (route.request().url().endsWith("/image")) return route.fulfill({ json: { image } });
    return route.fulfill({ json: { text: draft(String(body.prompt).startsWith("Translate") ? "مرحبا" : "Story") } });
  });
  await page.getByLabel("OpenAI API key").fill("sk-test-not-a-real-key");
  await page.getByRole("button", { name: "Test connection" }).first().click();
  await expect(page.getByText(/^Connected\./)).toBeVisible();

  // Client-side navigation keeps the in-memory key.
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Create a Book" }).click();
  await page.getByRole("button", { name: "Personalise this book" }).click();
  await page.getByRole("button", { name: "3. Photographs" }).click();
  await page.getByRole("checkbox", { name: /sent to the AI provider/ }).check();
  await page.getByRole("button", { name: "Generate sheet" }).click();
  await page.getByRole("button", { name: "Approve character" }).click();
  await page.getByRole("button", { name: "6. Story" }).click();
  await page.getByRole("button", { name: "Write with AI" }).click();
  await expect(page.getByRole("textbox", { name: "Story page 10", exact: true })).toHaveValue("Story 10");
  await page.getByRole("button", { name: "Translate" }).click();
  await expect(page.getByRole("textbox", { name: "Story page 1", exact: true })).toHaveValue("مرحبا 1");
  await page.getByRole("button", { name: "7. Illustrations" }).click();
  await page.getByRole("button", { name: /Generate 10 missing pictures/ }).click();
  await expect(page.getByText("11 of 11 pictures are in place.", { exact: false })).toBeVisible({ timeout: 60_000 });

  expect(sent.filter((s) => s.url.endsWith("/text"))).toHaveLength(5);
  expect(sent.filter((s) => s.url.endsWith("/image"))).toHaveLength(11);
  expect((sent.at(-1)!.body.references as string[]).length).toBe(1);
  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, document.cookie]));
  expect(stored).not.toContain("sk-test");
});

});

test("phone width has no sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/create?template=magical-unicorn");
  await page.getByRole("button", { name: "Open a finished demo book" }).click();
  await page.waitForURL(/editor/);
  const id = new URL(page.url()).searchParams.get("id");
  for (const path of ["/", "/create", `/create?id=${id}&step=2`, `/create?id=${id}&step=6`, `/editor?id=${id}`, `/export?id=${id}`, "/books", "/connections", "/settings", "/privacy"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(1);
  }
});
