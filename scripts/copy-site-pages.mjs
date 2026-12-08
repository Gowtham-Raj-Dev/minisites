// Runs after `next build` (npm "postbuild").
//
// Indexable user sites are pre-rendered at out/u/<username>.html. People share the
// short address minisites.codelove.in/<username>, which GitHub Pages would otherwise
// answer with 404.html (HTTP 404, so never indexed). Copying the page to
// out/<username>.html makes the short address a real 200 page with the same HTML.
//
// A page is copied only when its canonical link points at /<username> (the page
// decides that, see canonicalPath in src/lib/public-sites.ts) and nothing already
// lives at that path. Without a static export (no out/ folder) this does nothing.

import { copyFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
const USER_DIR = path.join(OUT, "u");

if (!existsSync(USER_DIR)) {
  console.log("[copy-site-pages] No out/u folder (not a static export build). Nothing to copy.");
  process.exit(0);
}

let copied = 0;
for (const file of readdirSync(USER_DIR)) {
  if (!file.endsWith(".html")) continue;
  const name = file.slice(0, -".html".length);
  const html = readFileSync(path.join(USER_DIR, file), "utf8");
  const href = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1];
  if (!href) continue; // demo or noindex page
  let canonical;
  try {
    canonical = new URL(href).pathname;
  } catch {
    continue;
  }
  if (canonical !== `/${name}`) continue;
  const target = path.join(OUT, `${name}.html`);
  if (existsSync(target) || existsSync(path.join(OUT, name))) {
    console.warn(`[copy-site-pages] Skipped /${name}: something already exists at that path.`);
    continue;
  }
  copyFileSync(path.join(USER_DIR, file), target);
  copied += 1;
}
console.log(`[copy-site-pages] Copied ${copied} user site page(s) to their short address.`);
