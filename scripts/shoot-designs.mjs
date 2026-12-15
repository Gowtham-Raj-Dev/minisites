// Takes the desktop + phone pictures of the HTML designs in public/designs.
//   node scripts/shoot-designs.mjs            every design
//   node scripts/shoot-designs.mjs pattu-silks   only these
// Run it after editing a design. Not part of the build: it uses the Chrome on this
// computer and puppeteer-core from a neighbour project (set PUPPETEER_FROM to change it).

import { createReadStream, existsSync, mkdirSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve("public");
const SHOTS = path.join(ROOT, "designs", "shots");
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const from = path.resolve(process.env.PUPPETEER_FROM ?? "../three-d-models", "package.json");
const puppeteer = createRequire(pathToFileURL(from))("puppeteer-core");

const VIEWS = [
  { name: "desktop", width: 1280, height: 800, scale: 1, maxHeight: 4400, out: 960, quality: 72 },
  { name: "phone", width: 390, height: 844, scale: 1.25, maxHeight: 5200, out: 440, quality: 72 },
];
const TYPES = { ".html": "text/html; charset=utf-8", ".webp": "image/webp" };

const server = createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(ROOT) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/designs`;

const asked = process.argv.slice(2);
const ids = readdirSync(path.join(ROOT, "designs"))
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.slice(0, -5))
  .filter((id) => !asked.length || asked.includes(id));

mkdirSync(SHOTS, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, args: ["--hide-scrollbars", "--mute-audio"] });
for (const id of ids) {
  for (const v of VIEWS) {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(`  ${id} ${v.name}: script error: ${e.message}`));
    let failed = [];
    page.on("requestfailed", (r) => failed.push(r.url()));
    await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: v.scale, isMobile: v.name === "phone", hasTouch: v.name === "phone" });
    // Steady pictures: no slideshows or fades caught half way.
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    // A dropped font request would give a picture in the wrong typeface: try again.
    for (let tries = 0; tries < 5; tries++) {
      failed = [];
      await page.goto(`${base}/${id}.html`, { waitUntil: "networkidle2", timeout: 25000 }).catch((e) => failed.push(e.message));
      if (!failed.length) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
    failed.forEach((url) => console.error(`  ${id} ${v.name}: failed ${url}`));
    // Walk down the page so lazy photos load.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 60));
      }
      scrollTo({ top: 0, behavior: "instant" });
      await document.fonts.ready;
    });
    await new Promise((r) => setTimeout(r, 500));
    const size = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth }));
    if (size.w > v.width) console.error(`  ${id} ${v.name}: page is ${size.w - v.width}px too wide`);
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: v.width, height: Math.min(size.h, v.maxHeight) } });
    const info = await sharp(png).resize({ width: v.out }).webp({ quality: v.quality, effort: 6 }).toFile(path.join(SHOTS, `${id}-${v.name}.webp`));
    console.log(`${id} ${v.name}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB (page ${size.h}px)`);
    // Small first-screen picture for the home page wall of templates.
    if (v.name === "desktop") {
      await sharp(png).extract({ left: 0, top: 0, width: v.width, height: v.height }).resize({ width: 640 }).webp({ quality: 74, effort: 6 }).toFile(path.join(SHOTS, `${id}-thumb.webp`));
    }
    await page.close();
  }
}
await browser.close();
server.close();
