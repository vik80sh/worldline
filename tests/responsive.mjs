// Every page at phone, tablet, laptop and large-screen widths: nothing may stick out sideways.
import assert from "node:assert";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const PAGES = ["", "economy/", "jobs/", "ai/", "space/", "india/", "finance/"];
const SIZES = [[320, 640], [375, 760], [430, 900], [768, 1024], [1024, 700], [1366, 768], [1920, 1080]];
const server = spawn("python3", ["-m", "http.server", "8133", "--bind", "127.0.0.1", "-d", "out"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch({ channel: "chrome" });
const problems = [];
try {
  const page = await browser.newPage();
  // Outside data is not needed to judge layout, and repeated runs would hit the free services' limits.
  await page.route(/^https:\/\//, (r) => r.abort());
  page.on("pageerror", (e) => problems.push("error: " + e.message));
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const path of PAGES) {
      await page.goto("http://127.0.0.1:8133/" + path, { waitUntil: "networkidle" });
      if (path === "finance/") await page.waitForSelector("#globe");
      const wide = await page.evaluate(() => [...document.querySelectorAll("main *, header *")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest(".scroll, nav, details:not([open])"); })
        .slice(0, 3).map((e) => `${e.tagName}.${e.getAttribute("class")}`));
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide.length || scroll > 0) problems.push(`${width}px /${path}: ${wide.join(", ")} (page +${scroll}px)`);
      if ([375, 1366].includes(width)) await page.screenshot({ path: `test-results/${width}-${path.replace("/", "") || "home"}.png`, fullPage: true });
    }
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(problems.join("\n") || `LAYOUT OK: ${PAGES.length} pages x ${SIZES.length} sizes`);
assert.deepStrictEqual(problems, []);
