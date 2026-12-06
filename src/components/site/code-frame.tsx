"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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

const MAX_HEIGHT = 8000;

/** One self-contained HTML document for the user's code. */
export function buildCodeDoc(html: string, css: string, js: string, theme: CodeTheme): string {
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
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<base target="_blank">
${theme.fontsHref ? `<link rel="stylesheet" href="${theme.fontsHref}">` : ""}
<style>:root{${vars}}*,*::before,*::after{box-sizing:border-box}html,body{margin:0;background:transparent;color:var(--text);font-family:var(--font);line-height:1.5}body{display:flow-root}img,video,iframe{max-width:100%}</style>
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>
</head><body>${html}
<script>${safeJs}</script>
<script>(function(){function send(){parent.postMessage({__minisitesCode:true,h:Math.ceil(document.body.getBoundingClientRect().height)},"*")}
try{new ResizeObserver(send).observe(document.body)}catch(e){}addEventListener("load",send);setTimeout(send,50);setTimeout(send,600);send();})();</script>
</body></html>`;
}

/**
 * Runs user HTML/CSS/JS inside a sandboxed frame. Without `allow-same-origin` the code gets an
 * opaque origin: it cannot read the visitor's login, cookies or storage, or touch the page around it.
 * It also cannot redirect the page (no top navigation). Links open in a new tab.
 */
export function CodeFrame({ html, css, js, theme, title }: { html: string; css: string; js: string; theme: CodeTheme; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(160);
  const doc = useMemo(() => buildCodeDoc(html, css, js, theme), [html, css, js, theme]);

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
