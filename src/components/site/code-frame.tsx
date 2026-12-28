"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { isFullHtmlDoc } from "@/lib/custom-code";
import type { CustomCodeFiles, CustomCodeFormat } from "@/lib/types";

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
function bg(){var c=getComputedStyle(document.body).backgroundColor;if(/^transparent$|^rgba\(.*, 0\)$/.test(c))c=getComputedStyle(document.documentElement).backgroundColor;return /^transparent$|^rgba\(.*, 0\)$/.test(c)?"":c;}
function send(){var h=Math.ceil(document.body.getBoundingClientRect().height);if(h>0)parent.postMessage({__minisitesCode:true,h:h,bg:bg()},"*");}
try{new ResizeObserver(send).observe(document.body);}catch(e){}
document.addEventListener("transitionend",function(e){if(e.target===document.body||e.target===document.documentElement)send();});
document.addEventListener("click",function(){setTimeout(send,60);});
var y=0,t=0;addEventListener("scroll",function(){if(t)return;t=setTimeout(function(){t=0;y=Math.round(scrollY);parent.postMessage({__minisitesCode:true,y:y},"*");},120);},{passive:true});
addEventListener("message",function(e){if(e.source!==parent||!e.data)return;if(e.data.__minisitesPing)send();if(typeof e.data.__minisitesScroll==="number")scrollTo({top:e.data.__minisitesScroll,behavior:"instant"});});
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

function injectBefore(doc: string, tagRegex: RegExp, snippet: string): string {
  if (!snippet) return doc;
  if (tagRegex.test(doc)) return doc.replace(tagRegex, (m) => `${snippet}${m}`);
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
      `<script src="https://unpkg.com/@babel/standalone@7/babel.min.js"></script>\n`;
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

interface Frame {
  key: number;
  doc: string;
  height: number;
  ready: boolean;
}

/** Time for layout, Tailwind and fonts to settle before a new version is shown. */
const SETTLE_MS = 160;
/** Show the new version anyway when a slow image or CDN keeps it loading. */
const MAX_WAIT_MS = 2500;

/**
 * How a whole website sits in its frame: the frame is as tall as its box and the page scrolls inside
 * it, so fixed/sticky headers and vh units behave as in any browser.
 *  - "page": the visitor's full window.
 *  - "box": a dashboard or directory preview (no scrollbar drawn).
 */
export type FrameFill = "page" | "box";
const HIDE_SCROLLBAR = `<style>html{scrollbar-width:none}html::-webkit-scrollbar{display:none}</style>`;

/**
 * Runs user HTML/CSS/JS inside a sandboxed frame. Without `allow-same-origin` the code gets an
 * opaque origin: it cannot read the visitor's login, cookies or storage, or touch the page around it.
 * It also cannot redirect the page (no top navigation). Links open in a new tab.
 *
 * An edit loads in a second, hidden frame and replaces the old one once it is drawn, so the
 * preview never blinks white between two versions.
 */
export function CodeFrame({
  html,
  css,
  js,
  theme,
  title,
  format = "auto",
  fill,
  quiet = false,
  place = "",
  onBackground,
}: {
  html: string;
  css: string;
  js: string;
  theme: CodeTheme;
  title: string;
  format?: CustomCodeFormat;
  /** Leave out for a code block: the frame then grows to the height of its content. */
  fill?: FrameFill;
  /** Picture-like preview on our own pages: no dialogs, popups or form posts. */
  quiet?: boolean;
  /** Which page of the website this is: a new one starts at the top. */
  place?: string;
  /** Page background the code ended up with ("" = see-through). */
  onBackground?: (color: string) => void;
}) {
  const nodes = useRef(new Map<number, HTMLIFrameElement>());
  const timers = useRef(new Map<number, number>());
  const colors = useRef(new Map<number, string>());
  const report = useRef(onBackground);
  /** Where the owner had scrolled to, so an edit does not jump the preview back to the top. */
  const scrollTop = useRef(0);
  useEffect(() => {
    scrollTop.current = 0;
  }, [place]);
  const doc = useMemo(
    () => buildCodeDoc(html, css, js, theme, format, true) + (fill === "box" ? HIDE_SCROLLBAR : ""),
    [html, css, js, theme, format, fill],
  );
  const [frames, setFrames] = useState<Frame[]>([{ key: 0, doc, height: 160, ready: true }]);
  const shownKey = frames[0].key;
  const shown = useRef(shownKey);

  // Newest code waits behind the version on screen.
  const newest = frames[frames.length - 1];
  if (newest.doc !== doc) {
    const front = frames[0];
    setFrames(front.doc === doc ? [front] : [front, { key: newest.key + 1, doc, height: 160, ready: false }]);
  }

  useEffect(() => {
    report.current = onBackground;
  }, [onBackground]);

  useEffect(() => {
    shown.current = shownKey;
    const color = colors.current.get(shownKey);
    if (color !== undefined) report.current?.(color);
  }, [shownKey]);

  const swap = (key: number, wait: number) => {
    const old = timers.current.get(key);
    if (old !== undefined) window.clearTimeout(old);
    timers.current.set(
      key,
      window.setTimeout(() => {
        timers.current.delete(key);
        if (scrollTop.current > 0) nodes.current.get(key)?.contentWindow?.postMessage({ __minisitesScroll: scrollTop.current }, "*");
        setFrames((list) => {
          const next = list.find((f) => f.key === key);
          return next && !next.ready ? [{ ...next, ready: true }] : list;
        });
      }, wait),
    );
  };

  useEffect(() => {
    if (!newest.ready) swap(newest.key, MAX_WAIT_MS);
  }, [newest.key, newest.ready]);

  useEffect(() => {
    const pending = timers.current;
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { __minisitesCode?: boolean; h?: number; y?: number; bg?: string } | null;
      if (d?.__minisitesCode && typeof d.y === "number") {
        if (nodes.current.get(shown.current)?.contentWindow === e.source) scrollTop.current = d.y;
        return;
      }
      if (!d?.__minisitesCode || typeof d.h !== "number" || !Number.isFinite(d.h)) return;
      const key = [...nodes.current].find(([, el]) => el.contentWindow === e.source)?.[0];
      if (key === undefined) return;
      const height = Math.min(Math.max(Math.ceil(d.h), 20), MAX_HEIGHT);
      setFrames((list) => (list.some((f) => f.key === key && f.height !== height) ? list.map((f) => (f.key === key ? { ...f, height } : f)) : list));
      if (typeof d.bg === "string" && /^(|[a-z]+\([\w\s.,%/+-]*\))$/i.test(d.bg) && colors.current.get(key) !== d.bg) {
        colors.current.set(key, d.bg);
        if (key === shown.current) report.current?.(d.bg);
      }
    };
    window.addEventListener("message", onMessage);
    // A frame can load and report its height before this page hydrates; ask again now that we listen.
    const ping = () => nodes.current.forEach((el) => el.contentWindow?.postMessage({ __minisitesPing: 1 }, "*"));
    ping();
    const late = window.setTimeout(ping, 1500);
    return () => {
      window.clearTimeout(late);
      window.removeEventListener("message", onMessage);
      pending.forEach((t) => window.clearTimeout(t));
      pending.clear();
    };
  }, []);

  return (
    <div className={fill ? "absolute inset-0 overflow-hidden" : "relative w-full overflow-hidden"} style={fill ? undefined : { height: frames[0].height }}>
      {frames.map((f) => (
        <iframe
          key={f.key}
          ref={(el) => {
            if (el) nodes.current.set(f.key, el);
            else nodes.current.delete(f.key);
          }}
          title={title}
          srcDoc={f.doc}
          sandbox={quiet ? "allow-scripts" : "allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals"}
          loading={f.key === 0 ? "lazy" : "eager"}
          onLoad={(e) => {
            e.currentTarget.contentWindow?.postMessage({ __minisitesPing: 1 }, "*");
            if (!f.ready) swap(f.key, SETTLE_MS);
            // The page scrolls inside the frame, so arrow keys and Space must land there.
            if (fill === "page" && document.activeElement === document.body) e.currentTarget.focus({ preventScroll: true });
          }}
          aria-hidden={!f.ready}
          tabIndex={f.ready ? undefined : -1}
          className="absolute inset-x-0 top-0 block w-full"
          style={{
            height: fill ? "100%" : f.height,
            border: 0,
            background: "transparent",
            colorScheme: "normal",
            opacity: f.ready ? 1 : 0,
            pointerEvents: f.ready ? undefined : "none",
          }}
        />
      ))}
    </div>
  );
}

/** A whole website in the owner's own code. The area around the frame takes the page's own background. */
export function CustomCodePage({
  files,
  format,
  theme,
  title,
  className,
  style,
  loading = false,
  fill,
  quiet,
  place,
  children,
}: {
  files: CustomCodeFiles;
  format: CustomCodeFormat;
  theme: CodeTheme;
  title: string;
  className: string;
  style: CSSProperties;
  /** Photos are still on their way: wait, so the code runs once with all of them. */
  loading?: boolean;
  fill: FrameFill;
  quiet?: boolean;
  place?: string;
  children?: ReactNode;
}) {
  const [reported, setReported] = useState<string | null>(null);
  const { html, css, js } = files;
  // A complete HTML file without a background is a white page, as in any browser.
  const fallback = isFullHtmlDoc(html) ? "#ffffff" : theme.bg;
  // While the frame is still loading (nothing reported yet), stay see-through: the page behind
  // (dark or light mode) shows instead of a flash of a guessed colour.
  const background = reported || (reported === null ? "transparent" : fallback);
  return (
    <div className={className} style={{ ...style, background, colorScheme: background.startsWith("light-dark") ? "light dark" : undefined }}>
      {children}
      <main className="relative w-full flex-1">
        {!loading && <CodeFrame html={html} css={css} js={js} theme={theme} title={title} format={format} fill={fill} quiet={quiet} place={place} onBackground={setReported} />}
      </main>
    </div>
  );
}