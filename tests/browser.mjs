// Serves the built site and exercises it in Google Chrome.
import assert from "node:assert";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const server = spawn("python3", ["-m", "http.server", "8131", "--bind", "127.0.0.1", "-d", "out"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [], sent = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !m.text().includes("429") && errors.push(m.text()));
  page.on("request", (r) => sent.push(r.url()));
  await page.goto("http://127.0.0.1:8131/", { waitUntil: "networkidle" });
  const text = async (s) => (await page.locator(s).innerText()).replace(/\s+/g, " ");
  const nav = async (name) => { await page.locator(".top nav").getByRole("link", { name }).click(); await page.waitForTimeout(1500); };
  assert.match(await text("h1"), /Where is the world heading/);
  await page.getByRole("button", { name: "2050", exact: true }).click(); await page.waitForTimeout(800);
  assert.match(await text(".rank"), /1\. China \$41\.9T 2\. United States \$37\.2T 3\. India \$22\.2T/);
  await page.getByRole("button", { name: "Space", exact: true }).click();
  assert.match(await text(".tl"), /Starship lands on Mars/);
  await page.screenshot({ path: "/tmp/h1.png" });
  await nav("Economies"); await page.getByText("IMF DataMapper").waitFor({ timeout: 30000 });
  await page.getByRole("button", { name: "Japan", exact: true }).click();
  console.log("imf:", (await text(".two-up .panel:nth-child(2) .rank")).slice(0, 90));
  await page.screenshot({ path: "/tmp/h2.png", fullPage: true });
  await nav("Space and tech"); await page.getByRole("button", { name: "Elon Musk" }).click(); assert.match(await text(".tl"), /Mars/);
  await nav("India"); assert.match(await text(".tl"), /bullet train/); assert.strictEqual(await page.locator(".top nav a[aria-current=page]").innerText(), "India"); await page.screenshot({ path: "/tmp/h3.png" });
  await nav("My finance"); await page.waitForTimeout(3000);
  await page.goto("http://127.0.0.1:8131/finance/", { waitUntil: "networkidle" }); await page.waitForTimeout(2000);
  await page.locator('input[name="age"]').fill("41");
  assert.strictEqual(await page.locator('input[name="age"]').inputValue(), "41", "the very first edit is kept");
  await page.locator('input[name="age"]').fill("32");
  const stats = () => text("#money .stats");
  console.log("now:", await text("#now")); console.log("city:", await text("#city .sub"));
  const before = await stats(); console.log("stats:", before);

  await page.locator('input[name="income"]').fill("250000"); await page.waitForTimeout(900);
  assert.notStrictEqual(await stats(), before, "typing updates results");
  await page.locator('input[aria-label="Monthly income slider"]').fill("150000"); await page.waitForTimeout(900);
  await page.locator('input[name="age"]').fill("5"); await page.getByRole("alert").filter({ hasText: "Check" }).waitFor();
  await page.locator('input[name="age"]').fill("32"); await page.waitForTimeout(600);

  await page.locator('input[name="age"]').fill("40"); await nav("India"); await nav("My finance");
  assert.strictEqual(await page.locator('input[name="age"]').inputValue(), "40");
  await page.locator('input[name="age"]').fill("32"); await page.waitForTimeout(1500);
  const base = await stats();
  await page.locator("#improve article", { hasText: "Raise your income" }).getByRole("button").click(); await page.waitForTimeout(900);
  assert.notStrictEqual(await stats(), base, "adding an option updates results");
  await page.getByRole("button", { name: "Clear plan" }).click();

  assert.strictEqual(await page.locator(".futures tbody tr").count(), 16);
  await page.getByText("See all 16 combinations").click();
  await page.locator(".futures tbody tr").first().getByRole("button").click();
  await page.waitForFunction(() => document.querySelector(".futures tbody tr").classList.contains("current"));
  await page.getByRole("button", { name: "Open the letter" }).click(); await page.waitForTimeout(3500);
  assert.match(await text(".letter"), /You, later/);
  await page.locator('input[aria-label="Year"]').fill("2050"); assert.match(await text("#now"), /Your age 56/);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download my future card" }).click()]);
  assert.match(dl.suggestedFilename(), /worldline-2050/);
  await page.locator('input[aria-label="Year"]').fill("2035"); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
  await page.screenshot({ path: "/tmp/n1.png" });
  await page.screenshot({ path: "/tmp/nfull.png", fullPage: true });
  await page.locator('select[name="country"]').selectOption("US"); await page.waitForTimeout(6000);
  assert.match(await stats(), /\$/);
  assert.deepStrictEqual(sent.filter((u) => /1500000|150000|savings|income=/.test(u)), []);
  await page.setViewportSize({ width: 375, height: 760 }); await page.waitForTimeout(600);
  assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "no sideways scroll on a phone");
  await page.screenshot({ path: "/tmp/nm.png" });
  for (const path of ["/", "/economy/", "/space/", "/india/"]) {
    await page.goto("http://127.0.0.1:8131" + path, { waitUntil: "networkidle" });
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "no sideways scroll on " + path);
  }
  await page.goto("http://127.0.0.1:8131/", { waitUntil: "networkidle" }); await page.screenshot({ path: "/tmp/hm.png" });
  console.log("errors:", errors);
  assert.deepStrictEqual(errors, []);
  console.log("BROWSER CHECKS PASSED");
} finally {
  await browser.close();
  server.kill();
}
