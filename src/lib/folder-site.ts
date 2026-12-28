/**
 * Folder websites: a folder (or ZIP) with index.html and more pages becomes one website.
 *
 *  - prepareFolder: picks the usable files, shrinks big photos and checks the limits.
 *  - buildPage: one page as a single HTML document. The page runs in a sandboxed frame that has
 *    no address of its own, so its CSS, scripts and photos are put in as data: addresses, and a
 *    small script gives it links, location, localStorage and fetch() for the folder's files.
 */

import type { FolderSite } from "@/lib/types";
import type { ZipFile } from "@/lib/zip";

export const MAX_PAGES = 20;
export const MAX_FOLDER_IMAGES = 40;
export const MAX_SITE_BYTES = 3 * 1024 * 1024;
/** Everything read from the folder before photos are made smaller. */
export const MAX_SOURCE_BYTES = 80 * 1024 * 1024;
const MAX_MEDIA_BYTES = 1024 * 1024;
const BIG_IMAGE = 120 * 1024;

const MIME: Record<string, string> = {
  html: "text/html", htm: "text/html", css: "text/css", js: "text/javascript", mjs: "text/javascript",
  json: "application/json", webmanifest: "application/manifest+json", txt: "text/plain", md: "text/plain",
  csv: "text/csv", xml: "application/xml", svg: "image/svg+xml",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif",
  avif: "image/avif", bmp: "image/bmp", ico: "image/x-icon",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf", eot: "application/vnd.ms-fontobject",
  pdf: "application/pdf", mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", mp4: "video/mp4", webm: "video/webm",
};
const SHRINKABLE = new Set(["png", "jpg", "jpeg", "webp", "bmp", "avif"]);

export const extOf = (path: string) => (/\.([^./]+)$/.exec(path)?.[1] ?? "").toLowerCase();
const mimeOf = (path: string) => MIME[extOf(path)] ?? "application/octet-stream";
export const isPage = (path: string) => mimeOf(path) === "text/html";
const isImage = (path: string) => mimeOf(path).startsWith("image/");
const isText = (path: string) => /^text\/|json|xml/.test(mimeOf(path));
const isScript = (path: string) => mimeOf(path) === "text/javascript";
const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** Folders and files that are never part of a website. */
export function isJunk(path: string): boolean {
  return path.split("/").some((p) => p.startsWith(".") || p === "node_modules" || p === "__MACOSX") || /(^|\/)(Thumbs\.db|desktop\.ini)$/i.test(path);
}

const utf8 = new TextDecoder();
const mb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/* ------------------------------------------------------------------ import */

export interface SourceFile {
  path: string;
  size: number;
  /** Changes whenever the file does (used to skip work while a folder is connected). */
  stamp?: string;
  read: () => Promise<Uint8Array>;
}

export interface PreparedFolder {
  name: string;
  files: ZipFile[];
  home: string;
  pages: FolderSite["pages"];
  text: string;
  /** Files left out, with the reason. */
  skipped: { path: string; why: string }[];
  /** Files the pages ask for that are not in the folder. */
  missing: { page: string; ref: string }[];
  /** Photos made smaller. */
  shrunk: number;
}

export class FolderError extends Error {}

/** The folder that holds the website: the one with the highest index.html. */
function findRoot(paths: string[], sourceProject: boolean): string {
  const homes = paths.filter((p) => /(^|\/)index\.html?$/i.test(p)).sort((a, b) => a.split("/").length - b.split("/").length || a.length - b.length);
  const built = sourceProject ? homes.find((p) => /(^|\/)(dist|build|out)\/index\.html?$/i.test(p)) : undefined;
  const home = built ?? homes[0];
  if (!home) {
    throw new FolderError("No index.html found in this folder. Name your home page index.html and try again.");
  }
  return home.slice(0, home.lastIndexOf("/") + 1);
}

const shrinkCache = new Map<string, Uint8Array>();

async function shrink(data: Uint8Array, path: string, side: number, quality: number): Promise<Uint8Array> {
  try {
    const bitmap = await createImageBitmap(new Blob([data as BlobPart], { type: mimeOf(path) }));
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const save = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));
    let blob = await save("image/webp");
    // Safari cannot write WebP; JPG is only right for a photo that was one.
    if (blob?.type !== "image/webp") blob = /^jpe?g$/.test(extOf(path)) ? await save("image/jpeg") : null;
    if (!blob || blob.size >= data.length) return data;
    return new Uint8Array(await blob.arrayBuffer());
  } catch {
    return data;
  }
}

export async function prepareFolder(name: string, source: SourceFile[]): Promise<PreparedFolder> {
  const usable = source.filter((f) => !isJunk(f.path));
  if (!usable.length) throw new FolderError("This folder is empty.");

  const top = usable.filter((f) => /(^|\/)index\.html?$/i.test(f.path)).sort((a, b) => a.path.split("/").length - b.path.split("/").length)[0];
  const topHtml = top ? utf8.decode(await top.read()) : "";
  const sourceProject = /<script[^>]+src\s*=\s*["'][^"']+\.(?:jsx|tsx?)["']/i.test(topHtml);
  const root = findRoot(usable.map((f) => f.path), sourceProject);
  if (sourceProject && top && top.path === `${root}${nameOf(top.path)}`) {
    throw new FolderError("This is a React / Vite project folder. Run its build first (npm run build), then upload the dist folder.");
  }

  const skipped: PreparedFolder["skipped"] = [];
  const kept: SourceFile[] = [];
  for (const f of usable) {
    if (!f.path.startsWith(root)) continue;
    const path = f.path.slice(root.length);
    const mime = MIME[extOf(path)];
    if (!mime) {
      skipped.push({ path, why: /^(php|py|rb|asp|aspx|jsp)$/.test(extOf(path)) ? "needs a server, which MiniSites does not have" : "this file type is not used" });
    } else if (/^(audio|video)\//.test(mime) && f.size > MAX_MEDIA_BYTES) {
      skipped.push({ path, why: `${mb(f.size)}: use a YouTube or Drive link for big videos and audio` });
    } else kept.push({ ...f, path });
  }
  kept.sort((a, b) => (a.path < b.path ? -1 : 1));

  const pagePaths = kept.filter((f) => isPage(f.path)).map((f) => f.path);
  if (pagePaths.length > MAX_PAGES) throw new FolderError(`This folder has ${pagePaths.length} pages. A site can have up to ${MAX_PAGES}.`);
  const images = kept.filter((f) => isImage(f.path) && extOf(f.path) !== "svg").length;
  if (images > MAX_FOLDER_IMAGES) throw new FolderError(`This folder has ${images} images. A site can have up to ${MAX_FOLDER_IMAGES}. Remove the ones you do not use.`);
  if (kept.reduce((n, f) => n + f.size, 0) > MAX_SOURCE_BYTES) throw new FolderError("This folder is too big. Remove files your website does not use.");

  const files: ZipFile[] = [];
  let shrunk = 0;
  const used = new Set<string>();
  for (const f of kept) {
    const key = f.stamp && `${name}/${f.path}|${f.stamp}`;
    let data = key ? shrinkCache.get(key) : undefined;
    if (!data) {
      data = await f.read();
      if (SHRINKABLE.has(extOf(f.path)) && data.length > BIG_IMAGE) {
        data = await shrink(data, f.path, 1600, 0.8);
        if (key) shrinkCache.set(key, data);
      }
    }
    if (key) used.add(key);
    if (data.length < f.size) shrunk++;
    files.push({ path: f.path, data });
  }
  for (const key of shrinkCache.keys()) if (!used.has(key)) shrinkCache.delete(key);

  const weigh = () => files.reduce((n, f) => n + f.data.length, 0);
  if (weigh() > MAX_SITE_BYTES) {
    for (const f of files) if (SHRINKABLE.has(extOf(f.path)) && f.data.length > 60 * 1024) f.data = await shrink(f.data, f.path, 1200, 0.65);
  }

  const home = pagePaths.find((p) => /^index\.html?$/i.test(p)) as string;
  const map = fileMap(files);
  const parser = new DOMParser();
  const pages = pagePaths
    .map((path) => {
      const doc = parser.parseFromString(utf8.decode(map.get(path)), "text/html");
      return { path, title: (doc.title.trim() || prettyPath(path, home) || "Home").slice(0, 120) };
    })
    .sort((a, b) => Number(b.path === home) - Number(a.path === home));
  const homeDoc = parser.parseFromString(utf8.decode(map.get(home)), "text/html");
  homeDoc.querySelectorAll("script,style,noscript,template").forEach((el) => el.remove());
  const text = (homeDoc.body?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 1200);

  const missing = new Map<string, { page: string; ref: string }>();
  for (const path of pagePaths) {
    buildPage(map, path, { home, onMissing: (ref) => missing.set(`${path}|${ref}`, { page: path, ref }) });
  }
  return { name, files, home, pages, text, skipped, missing: [...missing.values()], shrunk };
}

/** Message when the packed site is over the limit, naming the files to look at. */
export function tooBig(files: ZipFile[], bytes: number): FolderError {
  const biggest = [...files].sort((a, b) => b.data.length - a.data.length).slice(0, 3);
  return new FolderError(`Your site is ${mb(bytes)}. The limit is ${mb(MAX_SITE_BYTES)}. Biggest files: ${biggest.map((f) => `${f.path} (${mb(f.data.length)})`).join(", ")}.`);
}

/* ------------------------------------------------------------------ paths */

export type FileMap = Map<string, Uint8Array>;
export const fileMap = (files: ZipFile[]): FileMap => new Map(files.map((f) => [f.path, f.data]));

/** Address of a page after the site's name: about.html -> about, blog/index.html -> blog. */
export function prettyPath(path: string, home: string): string {
  if (path === home) return "";
  return path.replace(/\.html?$/i, "").replace(/\/index$/i, "");
}

function findFile(files: FileMap, path: string): string | undefined {
  if (files.has(path)) return path;
  const low = path.toLowerCase();
  for (const p of files.keys()) if (p.toLowerCase() === low) return p;
  return undefined;
}

/** Page for an address: "about", "about.html", "blog/" ... */
export function findPage(files: FileMap, address: string, home: string): string | undefined {
  let clean = address.replace(/^\/+|\/+$/g, "");
  try {
    clean = decodeURIComponent(clean);
  } catch {
    /* keep as typed */
  }
  if (!clean) return home;
  for (const p of [clean, `${clean}.html`, `${clean}.htm`, `${clean}/index.html`, `${clean}/index.htm`]) {
    const hit = findFile(files, p);
    if (hit && isPage(hit)) return hit;
  }
  return undefined;
}

/** A relative address in `from` -> path in the folder. null for outside, data: and # addresses. */
function toLocal(from: string, ref: string): { path: string; tail: string } | null {
  const raw = ref.trim();
  if (!raw || raw.startsWith("#") || raw.startsWith("//") || /^[a-z][\w+.-]*:/i.test(raw)) return null;
  const u = new URL(raw, `https://x/${from.split("/").map(encodeURIComponent).join("/")}`);
  let path = u.pathname.slice(1);
  try {
    path = decodeURIComponent(path);
  } catch {
    /* keep as written */
  }
  return { path, tail: u.hash };
}

/* ------------------------------------------------------------------ one page */

function base64(data: Uint8Array): string {
  let s = "";
  for (let i = 0; i < data.length; i += 0x8000) s += String.fromCharCode(...data.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Shrunk photos keep their file name, so the real type is read from the bytes. */
function realMime(path: string, d: Uint8Array): string {
  if (d[0] === 0x52 && d[1] === 0x49 && d[8] === 0x57 && d[9] === 0x45) return "image/webp";
  if (d[0] === 0xff && d[1] === 0xd8) return "image/jpeg";
  return mimeOf(path);
}

const textUrl = (mime: string, text: string) => `data:${mime};charset=utf-8,${encodeURIComponent(text)}`;

/** location in a framed page is not the page's address: the folder's own code gets __msLoc instead. */
function fixLocation(js: string): string {
  let out = js
    .replace(/(?<![\w$.])(?:window|document|self|top|parent)\.location\s*=(?![=>])/g, "__msLoc.href=")
    .replace(/(?<![\w$.])(?:window|document|self|top|parent)\.location\b/g, "__msLoc");
  if (!/\b(?:const|let|var|function|class)\s+location\b|[{,]\s*location\s*[,}]|\(\s*location\s*[,)]\s*(?:=>|\{)/.test(js)) {
    out = out
      .replace(/(?<![\w$.'"`/-])location\s*=\s*(?=["'`])/g, "__msLoc.href=")
      .replace(/(?<![\w$.'"`/-])location(?=\.(?:href|search|hash|pathname|assign|replace|reload|origin|host|hostname|protocol)\b)/g, "__msLoc");
  }
  return out;
}

const IMPORT = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(["'])((?:\.{1,2})?\/[^"'\n]+)\2/g;

export interface PageOptions {
  home: string;
  /** Address of the site, ending in "/". */
  root?: string;
  search?: string;
  hash?: string;
  /** What the site keeps in localStorage / sessionStorage. */
  local?: Record<string, string>;
  session?: Record<string, string>;
  /** A new number loads the page again even when nothing in it changed. */
  visit?: number;
  onMissing?: (ref: string) => void;
}

export function buildPage(files: FileMap, page: string, options: PageOptions): string {
  const { home, root = "https://minisites.codelove.in/site/", search = "", hash = "", onMissing } = options;
  const urls = new Map<string, string>();
  const modules: Record<string, string> = {};
  const text = (path: string) => utf8.decode(files.get(path));

  const locate = (from: string, ref: string, quiet = false): { path: string; tail: string } | null => {
    const local = toLocal(from, ref);
    if (!local) return null;
    const path = findFile(files, local.path);
    if (path) return { path, tail: local.tail };
    if (!quiet) onMissing?.(ref);
    return null;
  };

  /** The file behind `ref` as a data: address, or null to leave the text as it is. */
  const link = (from: string, ref: string): string | null => {
    const hit = locate(from, ref);
    return hit && fileUrl(hit.path) + hit.tail;
  };

  const fixCss = (css: string, from: string, seen: string[]): string => {
    const outside: string[] = [];
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@charset[^;]+;/gi, "");
    const joined = clean.replace(/@import\s+(?:url\(\s*)?(["']?)([^"')\s;]+)\1\s*\)?\s*([^;]*);/gi, (whole, _q, ref: string, media: string) => {
      const local = toLocal(from, ref);
      if (!local) {
        outside.push(whole);
        return "";
      }
      const hit = locate(from, ref);
      if (!hit || seen.includes(hit.path)) return "";
      const inner = fixCss(text(hit.path), hit.path, [...seen, hit.path]).replace(/@import[^;]+;/gi, (m) => {
        outside.push(m);
        return "";
      });
      return media.trim() ? `@media ${media.trim()}{${inner}}` : inner;
    });
    const linked = joined.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (whole, _q, ref: string) => {
      const url = link(from, ref);
      return url ? `url("${url}")` : whole;
    });
    return outside.join("\n") + linked;
  };

  const fixJs = (js: string, from: string): string =>
    fixLocation(js).replace(IMPORT, (whole, lead: string, q: string, ref: string) => {
      const hit = locate(from, ref, true);
      if (!hit || !isScript(hit.path)) return whole;
      const key = `ms:/${encodeURI(hit.path)}`;
      if (!(key in modules)) {
        modules[key] = "";
        modules[key] = fileUrl(hit.path);
      }
      return `${lead}${q}${key}${q}`;
    });

  function fileUrl(path: string): string {
    const known = urls.get(path);
    if (known) return known;
    const data = files.get(path) as Uint8Array;
    let url: string;
    if (mimeOf(path) === "text/css") url = textUrl("text/css", fixCss(text(path), path, [path]));
    else if (isScript(path)) url = textUrl("text/javascript", fixJs(text(path), path));
    else if (isText(path) || extOf(path) === "svg") url = textUrl(mimeOf(path), text(path));
    else url = `data:${realMime(path, data)};base64,${base64(data)}`;
    urls.set(path, url);
    return url;
  }

  const doc = new DOMParser().parseFromString(text(page), "text/html");
  const each = (selector: string, fn: (el: Element) => void) => doc.querySelectorAll(selector).forEach(fn);
  const swap = (el: Element, attr: string) => {
    const ref = el.getAttribute(attr);
    const url = ref === null ? null : link(page, ref);
    if (url) el.setAttribute(attr, url);
    return Boolean(url);
  };

  let redirect = "";
  each("base", (el) => el.remove());
  each("meta[http-equiv]", (el) => {
    const kind = el.getAttribute("http-equiv")?.toLowerCase();
    if (kind === "content-security-policy") el.remove();
    if (kind !== "refresh") return;
    const [, wait, to] = /^\s*([\d.]+)\s*[;,]\s*url\s*=\s*["']?([^"']+)/i.exec(el.getAttribute("content") ?? "") ?? [];
    if (!to) return;
    el.remove();
    redirect = `setTimeout(function(){__msLoc.replace(${JSON.stringify(to)})},${Number(wait) * 1000});`;
  });
  each("link[href]", (el) => {
    const rel = el.getAttribute("rel")?.toLowerCase() ?? "";
    if (rel === "modulepreload" || rel === "manifest" || rel === "canonical") {
      if (toLocal(page, el.getAttribute("href") ?? "")) el.remove();
    } else if (swap(el, "href")) {
      el.removeAttribute("integrity");
      el.removeAttribute("crossorigin");
    }
  });
  each("style", (el) => {
    el.textContent = fixCss(el.textContent ?? "", page, []);
  });
  each("[style*='url(']", (el) => el.setAttribute("style", fixCss(el.getAttribute("style") ?? "", page, [])));
  each("img[srcset], source[srcset]", (el) => {
    const first = (el.getAttribute("srcset") ?? "").trim().split(/\s+/)[0].replace(/,$/, "");
    if (!toLocal(page, first)) return;
    const url = link(page, first);
    if (el.tagName === "IMG") {
      if (url && !el.getAttribute("src")) el.setAttribute("src", first);
      el.removeAttribute("srcset");
    } else if (url) el.setAttribute("srcset", url);
  });
  each("img[src], source[src], video[src], audio[src], track[src], embed[src], input[type=image][src]", (el) => swap(el, "src"));
  each("video[poster]", (el) => swap(el, "poster"));
  each("object[data]", (el) => swap(el, "data"));
  each("image", (el) => ["href", "xlink:href"].forEach((a) => swap(el, a)));

  let imports: { imports?: Record<string, string> } = {};
  each("script", (el) => {
    const type = (el.getAttribute("type") ?? "").toLowerCase();
    if (type === "importmap") {
      try {
        imports = JSON.parse(el.textContent ?? "{}");
        for (const [k, v] of Object.entries(imports.imports ?? {})) (imports.imports as Record<string, string>)[k] = link(page, v) ?? v;
      } catch {
        /* not valid JSON: the browser would ignore it too */
      }
      el.remove();
      return;
    }
    if (el.hasAttribute("src")) {
      if (swap(el, "src")) {
        el.removeAttribute("integrity");
        el.removeAttribute("crossorigin");
      }
    } else if (!type || /javascript|module|babel/.test(type)) {
      el.textContent = fixJs(el.textContent ?? "", page).replace(/<\/script/gi, "<\\/script");
    }
  });
  each("*", (el) => {
    for (const a of [...el.attributes]) if (/^on/i.test(a.name) && a.value.includes("location")) el.setAttribute(a.name, fixLocation(a.value));
  });
  // Links to pages work by themselves (see the script below); here they are only checked.
  each("a[href], area[href]", (el) => {
    const local = toLocal(page, el.getAttribute("href") ?? "");
    if (local && !findPage(files, local.path, home) && !findFile(files, local.path)) onMissing?.(el.getAttribute("href") as string);
  });

  // Files that scripts ask for while running: photo sliders, fetch("data.json"), header.html ...
  const code = [...files.keys()].filter(isScript).map(text).concat([...doc.querySelectorAll("script:not([src])")].map((s) => s.textContent ?? "")).join("\n");
  const dynamic: Record<string, string> = {};
  // Photos opened by a gallery: <a href="big.jpg">.
  each("a[href]", (el) => {
    const hit = locate(page, el.getAttribute("href") ?? "", true);
    if (hit && isImage(hit.path)) dynamic[hit.path] = fileUrl(hit.path);
  });
  for (const path of files.keys()) {
    if (path === page || isScript(path)) continue;
    const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
    if (code.includes(nameOf(path)) || (dir && !isPage(path) && code.includes(dir))) dynamic[path] = fileUrl(path);
  }

  const here = `${root}${page.split("/").map(encodeURIComponent).join("/")}`;
  const setup = {
    root,
    url: here + search + hash,
    home,
    hash,
    files: dynamic,
    local: options.local ?? {},
    session: options.session ?? {},
    visit: options.visit ?? 0,
  };
  const head: Element[] = [];
  const add = (tag: string, attrs: Record<string, string>, content = "") => {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.textContent = content;
    head.push(el);
  };
  add("base", { href: here, target: "_blank" });
  add("script", {}, `(${pageRuntime.toString()})(${JSON.stringify(setup).replace(/</g, "\\u003c")});${redirect.replace(/</g, "\\u003c")}`);
  const allImports = { ...imports, imports: { ...imports.imports, ...modules } };
  if (Object.keys(allImports.imports).length) add("script", { type: "importmap" }, JSON.stringify(allImports).replace(/</g, "\\u003c"));
  doc.head.prepend(...head);
  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
}

/** Shown for an address that is not in the folder (unless the folder has its own 404.html). */
export const NOT_FOUND_PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;font-family:system-ui,sans-serif;color:#18181b;background:#fff;padding:24px;box-sizing:border-box}h1{font-size:28px;margin:0 0 8px}p{margin:0 0 20px;color:#52525b}a{color:#4f46e5;font-weight:600}</style></head><body><h1>Page not found</h1><p>This page is not on this website.</p><a href="/">Go to the home page</a></body></html>`;

interface RuntimeSetup {
  root: string;
  url: string;
  home: string;
  hash: string;
  files: Record<string, string>;
  local: Record<string, string>;
  session: Record<string, string>;
  visit: number;
}

/**
 * Runs first inside every page of a folder site. It is sent as text (toString), so it must not use
 * anything from outside itself.
 */
function pageRuntime(setup: RuntimeSetup) {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const w = window as any;
  let here = new URL(setup.url);
  const origin = here.origin;
  const rootPath = new URL(setup.root).pathname;
  const send = (msg: Record<string, unknown>) => parent.postMessage({ __minisitesSite: true, ...msg }, "*");

  /** Path in the folder for an address on this site, or null for anything outside. */
  const localPath = (u: URL): string | null => {
    if (u.origin !== origin) return null;
    const p = u.pathname;
    let out = p.startsWith(rootPath) ? p.slice(rootPath.length) : `${p}/` === rootPath ? "" : p.slice(1);
    try {
      out = decodeURIComponent(out);
    } catch {
      /* keep */
    }
    return out;
  };
  const resolve = (ref: unknown): URL | null => {
    try {
      return new URL(String(ref), here.href);
    } catch {
      return null;
    }
  };
  const fileFor = (ref: unknown): string | null => {
    if (ref === null || ref === undefined || /^(data|blob):/.test(String(ref))) return null;
    const u = resolve(ref);
    const p = u && localPath(u);
    return (p && setup.files[p]) || null;
  };

  const scrollToHash = (hash: string) => {
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      /* keep */
    }
    const el = id ? document.getElementById(id) || document.getElementsByName(id)[0] : null;
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else if (!id || id === "top") scrollTo({ top: 0, behavior: "smooth" });
  };
  const go = (ref: unknown, replace = false) => {
    const u = resolve(ref);
    if (!u) return;
    const p = localPath(u);
    if (p === null) {
      window.open(u.href, "_blank", "noopener");
      return;
    }
    if (u.hash && u.pathname === here.pathname && u.search === here.search) {
      here = u;
      scrollToHash(u.hash);
      window.dispatchEvent(new Event("hashchange"));
      return;
    }
    send({ go: p, search: u.search, hash: u.hash, replace });
  };

  const loc: any = { assign: (r: unknown) => go(r), replace: (r: unknown) => go(r, true), reload: () => send({ reload: true }), toString: () => here.href };
  for (const key of ["href", "search", "hash", "pathname"] as const) {
    Object.defineProperty(loc, key, {
      get: () => here[key],
      set: (v: unknown) => {
        if (key === "href") return go(v);
        const u = new URL(here.href);
        u[key] = String(v);
        go(u.href);
      },
    });
  }
  for (const key of ["origin", "host", "hostname", "protocol", "port"] as const) Object.defineProperty(loc, key, { get: () => here[key] });
  w.__msLoc = loc;

  // Single-page apps change the address without loading a page.
  for (const name of ["pushState", "replaceState"] as const) {
    const real = history[name].bind(history);
    history[name] = (state: unknown, _title: string, url?: string | URL | null) => {
      const u = url === undefined || url === null ? null : resolve(url);
      if (u) here = u;
      try {
        real(state, "");
      } catch {
        /* not allowed in this browser */
      }
    };
  }

  // A sandboxed page has no storage of its own: the website around it keeps the values.
  const storage = (kind: "local" | "session", start: Record<string, string>) => {
    const data = new Map(Object.entries(start));
    const save = () => send({ store: kind, data: Object.fromEntries(data) });
    const api: any = {
      getItem: (k: string) => data.get(String(k)) ?? null,
      setItem: (k: string, v: string) => {
        data.set(String(k), String(v));
        save();
      },
      removeItem: (k: string) => {
        data.delete(String(k));
        save();
      },
      clear: () => {
        data.clear();
        save();
      },
      key: (i: number) => [...data.keys()][i] ?? null,
    };
    return new Proxy(api, {
      get: (t, k) => (k === "length" ? data.size : k in t ? t[k] : typeof k === "string" ? data.get(k) : undefined),
      set: (t, k, v) => {
        t.setItem(k, v);
        return true;
      },
      deleteProperty: (t, k) => {
        t.removeItem(k);
        return true;
      },
      has: (_t, k) => data.has(String(k)),
      ownKeys: () => [...data.keys()],
      getOwnPropertyDescriptor: (_t, k) => (data.has(String(k)) ? { value: data.get(String(k)), enumerable: true, configurable: true, writable: true } : undefined),
    });
  };
  const define = (target: object, key: string, d: PropertyDescriptor) => {
    try {
      Object.defineProperty(target, key, { configurable: true, ...d });
    } catch {
      /* the browser keeps its own */
    }
  };
  define(window, "localStorage", { value: storage("local", setup.local) });
  define(window, "sessionStorage", { value: storage("session", setup.session) });
  const jar = new Map<string, string>();
  define(document, "cookie", {
    get: () => [...jar].map(([k, v]) => `${k}=${v}`).join("; "),
    set: (v: string) => {
      const m = /^\s*([^=;]+)=([^;]*)/.exec(String(v));
      if (m) jar.set(m[1], m[2]);
    },
  });

  // Files that scripts load by name.
  if (Object.keys(setup.files).length) {
    const realFetch = window.fetch.bind(window);
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const file = fileFor(input instanceof Request ? input.url : input);
      return file ? realFetch(file) : realFetch(input, init);
    };
    const open = XMLHttpRequest.prototype.open as any;
    XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, method: string, url: string | URL, ...rest: unknown[]) {
      return open.call(this, method, fileFor(url) ?? url, ...(rest.length ? rest : [true]));
    } as any;
    for (const proto of [HTMLImageElement.prototype, HTMLMediaElement.prototype]) {
      const own = Object.getOwnPropertyDescriptor(proto, "src");
      if (own?.set) Object.defineProperty(proto, "src", { ...own, set(v) { own.set!.call(this, fileFor(v) ?? v); } });
    }
    const fix = (el: Element) => {
      for (const attr of ["src", "poster", el.tagName === "LINK" ? "href" : ""]) {
        const v = attr && el.getAttribute(attr);
        const file = v ? fileFor(v) : null;
        if (file && el.tagName !== "SCRIPT" && el.tagName !== "IFRAME") el.setAttribute(attr, file);
      }
      const style = el.getAttribute("style");
      if (style && style.includes("url(")) {
        const next = style.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (whole, _q, ref) => {
          const file = fileFor(ref);
          return file ? `url("${file}")` : whole;
        });
        if (next !== style) el.setAttribute("style", next);
      }
    };
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "attributes") fix(m.target as Element);
        else
          m.addedNodes.forEach((n) => {
            if (!(n instanceof Element)) return;
            fix(n);
            n.querySelectorAll("[src],[poster],[style],link[href]").forEach(fix);
          });
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "poster", "style", "href"] });
  }

  // On window, after the page's own handlers, so a link they cancelled stays cancelled.
  window.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    const a = (e.target as Element | null)?.closest?.("a[href],area[href]");
    const raw = a?.getAttribute("href")?.trim();
    if (!a || !raw || raw.startsWith("#") || /^(javascript|mailto|tel|sms|data|blob):/i.test(raw)) return;
    const u = resolve(raw);
    const p = u && localPath(u);
    if (!u || p === null) return;
    e.preventDefault();
    if (/\.\w+$/.test(p) && !/\.html?$/i.test(p)) send({ file: p });
    else if (e.ctrlKey || e.metaKey || a.getAttribute("target") === "_blank") send({ go: p, search: u.search, hash: u.hash, tab: true });
    else go(u.href);
  });
  window.addEventListener("submit", (e) => {
    const form = e.target as HTMLFormElement;
    if (e.defaultPrevented) return;
    const u = resolve(form.getAttribute("action") || here.pathname);
    if (!u || localPath(u) === null) return;
    e.preventDefault();
    const query = new URLSearchParams();
    if ((form.getAttribute("method") ?? "get").toLowerCase() === "get") {
      new FormData(form, (e as SubmitEvent).submitter).forEach((v, k) => typeof v === "string" && query.append(k, v));
    }
    const q = query.toString();
    u.search = q ? `?${q}` : "";
    go(u.href);
  });
  if (setup.hash) window.addEventListener("load", () => setTimeout(() => scrollToHash(setup.hash), 60));
}
