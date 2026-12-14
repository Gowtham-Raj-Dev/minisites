"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CustomCodeFormat } from "@/lib/types";

/** Template values handed to user code as CSS variables. */
export interface CodeTheme {
  accent: string;
  accentText: string;
  text: string;
  muted: string;
  bg: string;
  surface: string;
  border: string;
  radius: number;
  font: string;
  headFont: string;
  fontsHref?: string;
}

const MAX_HEIGHT = 24000;

const BRIDGE_SCRIPT = `<script>(function(){
function send(){var h=Math.ceil(document.body.getBoundingClientRect().height);if(h>0)parent.postMessage({__minisitesCode:true,h:h},"*");}
try{new ResizeObserver(send).observe(document.body);}catch(e){}
addEventListener("load",send);setTimeout(send,50);setTimeout(send,350);setTimeout(send,1000);setTimeout(send,2200);send();
document.addEventListener("click",function(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;
  if(!a)return;
  var id=a.getAttribute("href");
  if(!id||id==="#"){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});return;}
  try{var el=document.querySelector(id);if(el){e.preventDefault();el.scrollIntoView({behavior:"smooth"});}}catch(_){}
});
})();</script>`;

const ANCHOR_ONLY_SCRIPT = `<script>document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;var id=a.getAttribute("href");if(!id||id==="#"){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});return;}try{var el=document.querySelector(id);if(el){e.preventDefault();el.scrollIntoView({behavior:"smooth"});}}catch(_){}});</script>`;

const MARKDOWN_CSS = `
.ms-md{max-width:780px;margin:0 auto;padding:40px 22px 64px;color:var(--text);font-family:var(--font);line-height:1.7;font-size:16px}
.ms-md h1,.ms-md h2,.ms-md h3,.ms-md h4{font-family:var(--head-font);line-height:1.2;margin:1.5em 0 .55em;letter-spacing:-.02em}
.ms-md h1{font-size:clamp(28px,5vw,42px);margin-top:0}
.ms-md h2{font-size:clamp(22px,3.6vw,30px);padding-bottom:.3em;border-bottom:1px solid var(--border)}
.ms-md h3{font-size:20px}
.ms-md p,.ms-md ul,.ms-md ol,.ms-md blockquote,.ms-md table,.ms-md pre{margin:0 0 1.15em}
.ms-md a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.ms-md ul,.ms-md ol{padding-left:1.35em}
.ms-md li{margin:.35em 0}
.ms-md blockquote{padding:12px 16px;border-left:3px solid var(--accent);background:var(--surface);border-radius:0 10px 10px 0;color:var(--muted)}
.ms-md code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em;background:var(--surface);border:1px solid var(--border);padding:2px 6px;border-radius:6px}
.ms-md pre{padding:16px;overflow-x:auto;background:var(--surface);border:1px solid var(--border);border-radius:12px}
.ms-md pre code{background:none;border:0;padding:0}
.ms-md table{width:100%;border-collapse:collapse;display:block;overflow-x:auto}
.ms-md th,.ms-md td{padding:10px 12px;border:1px solid var(--border);text-align:left}
.ms-md th{background:var(--surface);font-weight:700}
.ms-md img{border-radius:14px;display:block;margin:16px 0}
.ms-md hr{border:0;border-top:1px solid var(--border);margin:2em 0}`;

export function isFullHtmlDoc(html: string): boolean {
  return /^\s*(?:<!doctype\b|<html[\s>])/i.test(html);
}

function injectBefore(doc: string, tagRegex: RegExp, snippet: string): string {
  if (!snippet) return doc;
  if (tagRegex.test(doc)) return doc.replace(tagRegex, `${snippet}$&`);
  return `${doc}${snippet}`;
}

function injectIntoHeadStart(doc: string, snippet: string): string {
  if (/<head[\s>]/i.test(doc)) {
    return doc.replace(/<head[^>]*>/i, (m) => `${m}\n${snippet}`);
  }
  if (/<html[\s>]/i.test(doc)) {
    return doc.replace(/<html[^>]*>/i, (m) => `${m}\n<head>${snippet}</head>`);
  }
  return `<head>${snippet}</head>${doc}`;
}

/** One self-contained HTML document for the user's code (supports fragments, full single-file HTML, Tailwind, React JSX, Markdown, SVG). */
export function buildCodeDoc(
  html: string,
  css: string,
  js: string,
  theme: CodeTheme,
  format: CustomCodeFormat = "auto",
  includeBridge = true,
): string {
  const safeCss = css.replace(/<\/style/gi, "<\\/style");
  const safeJs = js.replace(/<\/script/gi, "<\\/script");
  const vars = [
    `--accent:${theme.accent}`,
    `--accent-text:${theme.accentText}`,
    `--text:${theme.text}`,
    `--muted:${theme.muted}`,
    `--bg:${theme.bg}`,
    `--surface:${theme.surface}`,
    `--border:${theme.border}`,
    `--radius:${theme.radius}px`,
    `--font:${theme.font}`,
    `--head-font:${theme.headFont}`,
  ].join(";");
  const footerScript = includeBridge ? BRIDGE_SCRIPT : ANCHOR_ONLY_SCRIPT;

  // Full single-file HTML document: preserve user's <head>, <html>, <body>, CDNs & styles intact
  if ((format === "auto" || format === "single") && isFullHtmlDoc(html)) {
    let doc = html;
    const hasBase = /<base[\s>]/i.test(doc);
    const headInit = `${hasBase ? "" : '<base target="_blank">\n'}<style>:root{${vars}}</style>`;
    doc = injectIntoHeadStart(doc, headInit);
    if (safeCss.trim()) {
      doc = injectBefore(doc, /<\/head>/i, `<style>${safeCss}</style>`);
    }
    const bodyTail = `${safeJs.trim() ? `<script>${safeJs}</script>\n` : ""}${footerScript}`;
    doc = injectBefore(doc, /<\/body>/i, bodyTail);
    return doc;
  }

  let headExtras = "";
  let bodyContent = html;
  let extraStyle = "";
  let scriptTag = safeJs.trim() ? `<script>${safeJs}</script>` : "";

  if (format === "tailwind") {
    headExtras += `<script src="https://cdn.tailwindcss.com"></script>\n`;
  } else if (format === "react") {
    headExtras +=
      `<script src="https://cdn.tailwindcss.com"></script>\n` +
      `<script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>\n` +
      `<script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>\n` +
      `<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>\n`;
    if (!bodyContent.trim()) {
      bodyContent = `<div id="root"></div>`;
    }
    if (safeJs.trim()) {
      scriptTag = `<script type="text/babel" data-presets="react">${safeJs}</script>`;
    }
  } else if (format === "markdown") {
    headExtras += `<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>\n`;
    extraStyle = MARKDOWN_CSS;
    const escapedMd = html.replace(/<\/script/gi, "<\\/script");
    bodyContent =
      `<article class="ms-md" id="__ms_md_out"></article>` +
      `<script type="text/plain" id="__ms_md">${escapedMd}</script>` +
      `<script>(function(){var src=document.getElementById("__ms_md").textContent||"";var out=document.getElementById("__ms_md_out");if(window.marked&&typeof window.marked.parse==="function"){out.innerHTML=window.marked.parse(src,{breaks:true,gfm:true});}else{out.textContent=src;}})();</script>`;
  } else if (/^\s*<svg[\s>]/i.test(html)) {
    extraStyle = `svg{max-width:100%;height:auto;display:block;margin:0 auto}`;
  }

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<base target="_blank">
${theme.fontsHref ? `<link rel="stylesheet" href="${theme.fontsHref}">` : ""}
${headExtras}<style>:root{${vars}}*,*::before,*::after{box-sizing:border-box}html,body{margin:0;background:transparent;color:var(--text);font-family:var(--font);line-height:1.5}body{display:flow-root}img,video,iframe{max-width:100%}${extraStyle}</style>
<style>${safeCss}</style>
</head><body>${bodyContent}
${scriptTag}
${footerScript}
</body></html>`;
}

/**
 * Runs user HTML/CSS/JS inside a sandboxed frame. Without `allow-same-origin` the code gets an
 * opaque origin: it cannot read the visitor's login, cookies or storage, or touch the page around it.
 * It also cannot redirect the page (no top navigation). Links open in a new tab.
 */
export function CodeFrame({
  html,
  css,
  js,
  theme,
  title,
  format = "auto",
}: {
  html: string;
  css: string;
  js: string;
  theme: CodeTheme;
  title: string;
  format?: CustomCodeFormat;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(160);
  const doc = useMemo(() => buildCodeDoc(html, css, js, theme, format, true), [html, css, js, theme, format]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const d = e.data as { __minisitesCode?: boolean; h?: number } | null;
      if (d?.__minisitesCode && typeof d.h === "number" && Number.isFinite(d.h)) {
        setHeight(Math.min(Math.max(Math.ceil(d.h), 20), MAX_HEIGHT));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={doc}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals"
      loading="lazy"
      className="block w-full"
      style={{ height, border: 0, background: "transparent", colorScheme: "normal" }}
    />
  );
}
