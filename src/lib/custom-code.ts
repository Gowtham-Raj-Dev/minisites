import type { CustomCodeFiles, CustomCodeFormat, ProfileData } from "@/lib/types";

/**
 * Own-code websites. Every mode (HTML + CSS, Single File, Tailwind…) keeps its own files.
 *  - customFormat + customHtml/Css/Js: the mode visitors see.
 *  - customDrafts: files of the modes that are not live.
 *  - customEditing: the mode open in the studio (the dashboard preview shows this one).
 */

export const BLANK_FILES: CustomCodeFiles = { html: "", css: "", js: "" };

export const CODE_MODES: CustomCodeFormat[] = ["auto", "single", "tailwind", "react", "markdown"];

export function isFullHtmlDoc(html: string): boolean {
  return /^\s*(?:<!--[\s\S]*?-->\s*)*(?:<!doctype\b|<html[\s>])/i.test(html);
}

/** The React mount point alone is not the user's own HTML. */
const ROOT_ONLY = /^\s*<div id="root"><\/div>\s*$/;

export function hasCode(f: CustomCodeFiles): boolean {
  return Boolean((f.html.trim() && !ROOT_ONLY.test(f.html)) || f.css.trim() || f.js.trim());
}

export function fileHasCode(f: CustomCodeFiles, key: keyof CustomCodeFiles): boolean {
  return Boolean(f[key].trim()) && !(key === "html" && ROOT_ONLY.test(f.html));
}

export function liveMode(p: ProfileData): CustomCodeFormat {
  return p.customFormat ?? "auto";
}

export function editingMode(p: ProfileData): CustomCodeFormat {
  return p.customEditing ?? liveMode(p);
}

export function filesOf(p: ProfileData, mode: CustomCodeFormat): CustomCodeFiles {
  if (mode === liveMode(p)) return { html: p.customHtml ?? "", css: p.customCss ?? "", js: p.customJs ?? "" };
  return { ...BLANK_FILES, ...p.customDrafts?.[mode] };
}

function withDraft(p: ProfileData, mode: CustomCodeFormat, files: CustomCodeFiles | null): ProfileData["customDrafts"] {
  const drafts = { ...p.customDrafts };
  if (files && hasCode(files)) drafts[mode] = files;
  else delete drafts[mode];
  return drafts;
}

/** Publish a mode: visitors see it, and the old live files stay saved under their own mode. */
export function makeLive(p: ProfileData, mode: CustomCodeFormat): ProfileData {
  const live = liveMode(p);
  if (mode === live) return p;
  const next = filesOf(p, mode);
  const parked = { ...p, customDrafts: withDraft(p, live, filesOf(p, live)) };
  return {
    ...p,
    customFormat: mode,
    customHtml: next.html,
    customCss: next.css,
    customJs: next.js,
    customDrafts: withDraft(parked, mode, null),
  };
}

/** Save files for one mode only. The first mode that gets code becomes the live one. */
export function saveFiles(p: ProfileData, mode: CustomCodeFormat, files: CustomCodeFiles): ProfileData {
  const live = liveMode(p);
  if (mode === live) return { ...p, customFormat: mode, customHtml: files.html, customCss: files.css, customJs: files.js };
  const saved = { ...p, customDrafts: withDraft(p, mode, files) };
  return hasCode(files) && !hasCode(filesOf(p, live)) ? makeLive(saved, mode) : saved;
}

/* ------------------------------------------------------------ connect modes */

const INLINE_STYLE = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
/** Classic inline scripts only: module, JSON and Babel scripts must stay where they are. */
const INLINE_SCRIPT = /<script\b(?![^>]*\bsrc\s*=)(?![^>]*\btype\s*=\s*["']?(?!text\/javascript|application\/javascript))[^>]*>([\s\S]*?)<\/script>/gi;

export function canSplit(html: string): boolean {
  return isFullHtmlDoc(html) || html.search(INLINE_STYLE) >= 0 || html.search(INLINE_SCRIPT) >= 0;
}

/** One HTML file -> separate HTML, CSS and JS. Outside stylesheets and CDN scripts stay in the HTML. */
export function splitFiles(f: CustomCodeFiles): CustomCodeFiles {
  let html = f.html;
  const styles: string[] = [];
  const scripts: string[] = [];
  if (isFullHtmlDoc(html)) {
    const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? "";
    const keep = head.match(/<link\b[^>]*\bstylesheet\b[^>]*>|<style\b[\s\S]*?<\/style>|<script\b[\s\S]*?<\/script>/gi) ?? [];
    const body = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html.replace(/<!doctype[^>]*>|<head\b[\s\S]*?<\/head>|<\/?(?:html|body)\b[^>]*>/gi, "");
    html = [...keep, body].join("\n");
  }
  html = html.replace(INLINE_STYLE, (_, inner: string) => {
    if (inner.trim()) styles.push(inner.trim());
    return "";
  });
  html = html.replace(INLINE_SCRIPT, (_, inner: string) => {
    if (inner.trim()) scripts.push(inner.trim());
    return "";
  });
  return {
    html: html.replace(/\n\s*\n\s*\n/g, "\n\n").trim(),
    css: [...styles, f.css.trim()].filter(Boolean).join("\n\n"),
    js: [...scripts, f.js.trim()].filter(Boolean).join("\n\n"),
  };
}

/** Separate files -> one complete HTML document. */
export function joinFiles(f: CustomCodeFiles, title: string, tailwind = false): CustomCodeFiles {
  const style = f.css.trim() ? `  <style>\n${f.css.trim()}\n  </style>\n` : "";
  const script = f.js.trim() ? `\n<script>\n${f.js.trim()}\n</script>\n` : "";
  const cdn = tailwind ? `  <script src="https://cdn.tailwindcss.com"></script>\n` : "";
  if (isFullHtmlDoc(f.html)) {
    // Function replacers: "$&" and "$1" inside the user's code must stay as written.
    const html = f.html
      .replace(/<\/head>/i, (m) => `${cdn}${style}${m}`)
      .replace(/<\/body>/i, (m) => `${script}${m}`);
    return { html, css: "", js: "" };
  }
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return {
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
${cdn}${style}</head>
<body>
${f.html.trim()}
${script}</body>
</html>`,
    css: "",
    js: "",
  };
}

/** Modes whose code can be copied into `to`. React and Markdown are written differently, so they stay apart. */
export function sourcesFor(to: CustomCodeFormat): CustomCodeFormat[] {
  const web: CustomCodeFormat[] = ["auto", "single", "tailwind"];
  return web.includes(to) ? web.filter((m) => m !== to) : [];
}

export function convertFiles(files: CustomCodeFiles, from: CustomCodeFormat, to: CustomCodeFormat, title: string): CustomCodeFiles {
  if (to === "single") return joinFiles(files, title, from === "tailwind");
  const out = from === "single" ? splitFiles(files) : { ...files };
  if (from === "tailwind" && to === "auto") out.html = `<script src="https://cdn.tailwindcss.com"></script>\n${out.html}`;
  return out;
}

/* ------------------------------------------------------------ page colour */

/** Page background written in the code, so the first paint already has the right colour. */
export function guessPageBackground(f: CustomCodeFiles): string | undefined {
  const css = [...f.html.matchAll(INLINE_STYLE)].map((m) => m[1]).concat(f.css).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  const vars = new Map<string, string>();
  for (const root of css.matchAll(/(?:^|[}\s,;]):root\s*\{([^}]*)\}/g)) {
    for (const v of root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) vars.set(v[1], v[2].trim());
  }
  let found: string | undefined;
  for (const rule of css.matchAll(/(?:^|[}\s,])(?:body|html)\s*(?:,\s*(?:body|html)\s*)?\{([^}]*)\}/g)) {
    const bg = /(?:^|[;\s])background(?:-color)?\s*:\s*([^;]+)/.exec(rule[1])?.[1].trim();
    if (bg) found = bg;
  }
  const ref = found && /^var\(\s*(--[\w-]+)\s*\)$/.exec(found)?.[1];
  const value = ref ? vars.get(ref) : found;
  return value && /^(#[\da-f]{3,8}|(?:rgb|hsl|light-dark)a?\([^()]*\)|[a-z]+)$/i.test(value) && !/^(none|transparent|inherit|initial|unset)$/i.test(value) ? value : undefined;
}
