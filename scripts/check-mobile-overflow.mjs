/**
 * Loads every HTML page at 360, 390, and 430px and asserts
 * document.documentElement.scrollWidth <= the viewport width.
 *
 * Usage:
 *   npm run dev
 *   npm run check:overflow
 *   BASE_URL=http://127.0.0.1:4173 npm run check:overflow
 */
import { readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const widths = [360, 390, 430];
const baseUrl = (process.env.BASE_URL || "http://127.0.0.1:5173").replace(/\/$/, "");

const chromeCandidates = [
  process.env.CHROME_PATH,
  "/usr/local/bin/google-chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const executablePath = chromeCandidates.find((path) => existsSync(path));
if (!executablePath) {
  console.error("Chrome not found. Set CHROME_PATH to a Chrome or Chromium binary.");
  process.exit(1);
}

function pagePaths() {
  const routesDir = join(dirname(fileURLToPath(import.meta.url)), "../src/routes");
  const paths = new Set();
  for (const file of readdirSync(routesDir)) {
    if (!file.endsWith(".tsx") || file.startsWith("__") || file.startsWith("api.")) continue;
    let name = file.slice(0, -".tsx".length);
    if (name.endsWith(".index")) name = name.slice(0, -".index".length);
    paths.add(name === "index" ? "/" : `/${name.replaceAll(".", "/")}`);
  }
  return [...paths].sort();
}

const paths = pagePaths();
const browser = await puppeteer.launch({
  executablePath,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"],
});

const page = await browser.newPage();
const failures = [];
const rows = [];

for (const width of widths) {
  await page.setViewport({ width, height: 800, deviceScaleFactor: 1 });
  for (const path of paths) {
    const url = baseUrl + path;
    try {
      const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.evaluate(() => document.fonts.ready);
      await new Promise((resolve) => setTimeout(resolve, 150));
      const status = response?.status() ?? 0;
      const measured = await page.evaluate(() => {
        const doc = document.documentElement;
        const viewport = window.innerWidth;
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          viewport,
        };
      });
      const ok = status < 400 && measured.scrollWidth <= measured.viewport;
      const delta = measured.scrollWidth - measured.viewport;
      rows.push({ path, width, status, ...measured, delta, ok });
      if (!ok) failures.push({ path, width, status, ...measured, delta });
      console.log(
        `${ok ? "ok  " : "FAIL"} ${String(width).padStart(3)} ${path} scroll ${measured.scrollWidth} viewport ${measured.viewport} (${delta >= 0 ? "+" : ""}${delta})`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push({ path, width, error: message });
      rows.push({ path, width, ok: false, error: message });
      console.log(`FAIL ${String(width).padStart(3)} ${path} ${message}`);
    }
  }
}

await browser.close();

console.log("\nPages checked: " + paths.length);
console.log("Widths: " + widths.join(", "));
console.log("Failures: " + failures.length);

if (failures.length > 0) {
  console.log("\nOverflow:");
  for (const failure of failures) {
    console.log(
      `- ${failure.width}px ${failure.path} ${failure.error || "+" + failure.delta + "px"}`,
    );
  }
  process.exit(1);
}

console.log("Every page fits: scrollWidth <= viewport width.");
