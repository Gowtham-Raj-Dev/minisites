"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { CustomCodePage, type CodeTheme, type FrameFill } from "@/components/site/code-frame";
import { buildPage, findPage, NOT_FOUND_PAGE, prettyPath, type FileMap } from "@/lib/folder-site";
import { loadFolderSite } from "@/lib/folder-store";
import type { FolderSite } from "@/lib/types";

interface Place {
  /** Address after the site's name: "", "about", "blog/post.html" */
  path: string;
  search: string;
  hash: string;
  visit: number;
  /** Version of the site this address was opened in (preview only). */
  v?: string;
}

type Values = Record<string, string>;
/** Room for a cart or settings, not for files. */
const MAX_STORE = 200_000;
/** sessionStorage of each site, for as long as this tab is open. */
const sessions = new Map<string, Values>();

const readStore = (key: string): Values => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as Values;
  } catch {
    return {};
  }
};

/** Where this site lives in the address bar: /name/ or /u/name/. */
function siteRoot(username: string): string {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const lead = parts[0] === "u" ? parts.slice(0, 2) : parts.slice(0, 1);
  const at = lead.at(-1)?.toLowerCase() === username.toLowerCase() ? lead.join("/") : username || "site";
  return `/${at}/`;
}

function placeFromAddress(username: string): Omit<Place, "visit"> {
  const { pathname, search, hash } = window.location;
  const root = siteRoot(username);
  return { path: pathname.startsWith(root) ? pathname.slice(root.length) : "", search, hash };
}

/** A website uploaded as a folder: shows one page at a time and moves between them. */
export function FolderSiteView({
  site,
  username,
  theme,
  title,
  fill,
  quiet,
  titleFixed = false,
  className,
  style,
  children,
}: {
  site: FolderSite;
  username: string;
  theme: CodeTheme;
  title: string;
  /** "page": the public website, which also keeps the address bar and Back button right. */
  fill: FrameFill;
  quiet?: boolean;
  /** The owner wrote a title in Google & SEO: it stays on the home page. */
  titleFixed?: boolean;
  className: string;
  style: CSSProperties;
  children?: ReactNode;
}) {
  const live = fill === "page";
  const [loaded, setLoaded] = useState<{ site: FolderSite; files: FileMap } | null>(null);
  const [failed, setFailed] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const storeKey = `minisites:site:${username || site.owner}`;

  useEffect(() => {
    let on = true;
    let timer = 0;
    const load = (tries: number) => {
      loadFolderSite(site)
        .catch(() => null)
        .then((files) => {
          if (!on) return;
          if (files) {
            setFailed(false);
            setLoaded({ site, files });
          } else if (tries > 0) timer = window.setTimeout(() => load(tries - 1), 2000);
          else setFailed(true);
        });
    };
    load(2);
    return () => {
      on = false;
      window.clearTimeout(timer);
    };
    // The same version arrives again as a new object with every save of the profile.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site.v]);

  useEffect(() => {
    if (!live) {
      setPlace({ path: "", search: "", hash: "", visit: 0 });
      return;
    }
    const sync = () => setPlace((p) => ({ ...placeFromAddress(username), visit: (p?.visit ?? 0) + 1 }));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [live, username]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { __minisitesSite?: boolean; go?: string; search?: string; hash?: string; replace?: boolean; tab?: boolean; reload?: boolean; file?: string; store?: string; data?: Values } | null;
      if (!d?.__minisitesSite || !loaded) return;
      if (![...(box.current?.querySelectorAll("iframe") ?? [])].some((f) => f.contentWindow === e.source)) return;
      const { files, site: shown } = loaded;

      if (d.store && d.data && typeof d.data === "object") {
        if (d.store === "session") sessions.set(storeKey, d.data);
        else if (!quiet) {
          const text = JSON.stringify(d.data);
          try {
            if (text.length <= MAX_STORE) localStorage.setItem(storeKey, text);
          } catch {
            /* storage full or off */
          }
        }
      } else if (d.reload) setPlace((p) => p && { ...p, visit: p.visit + 1 });
      else if (typeof d.file === "string") {
        const data = files.get(d.file);
        if (!data || quiet) return;
        const url = URL.createObjectURL(new Blob([data as BlobPart]));
        const a = document.createElement("a");
        a.href = url;
        a.download = d.file.slice(d.file.lastIndexOf("/") + 1);
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      } else if (typeof d.go === "string") {
        const page = findPage(files, d.go, shown.home);
        const path = page === undefined ? d.go : prettyPath(page, shown.home);
        const search = d.search ?? "";
        const hash = d.hash ?? "";
        const root = siteRoot(username);
        // "/name" is the address people share; without its last "/" it is the same page.
        const address = `${path ? root + path.split("/").map(encodeURIComponent).join("/") : root.slice(0, -1)}${search}${hash}`;
        if (d.tab) {
          if (!quiet) window.open(address, "_blank", "noopener");
          return;
        }
        if (live) window.history[d.replace ? "replaceState" : "pushState"](null, "", address);
        setPlace((p) => ({ path, search, hash, visit: (p?.visit ?? 0) + 1, v: shown.v }));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [loaded, live, quiet, storeKey, username]);

  const page = loaded && place ? (findPage(loaded.files, place.path, loaded.site.home) ?? findPage(loaded.files, "404", loaded.site.home)) : undefined;
  // In the preview another folder can take over while a page the new one does not have is open.
  const switched = !live && loaded && !page && loaded.site.v !== place?.v;
  if (switched) setPlace({ path: "", search: "", hash: "", visit: 0, v: loaded.site.v });

  const html = useMemo(() => {
    if (!loaded || !place) return "";
    const files = page ? loaded.files : new Map(loaded.files).set("404.html", new TextEncoder().encode(NOT_FOUND_PAGE));
    return buildPage(files, page ?? "404.html", {
      home: loaded.site.home,
      root: window.location.origin + siteRoot(username),
      search: place.search,
      hash: place.hash,
      local: readStore(storeKey),
      session: sessions.get(storeKey),
      visit: place.visit,
    });
  }, [loaded, place, page, username, storeKey]);

  const pageTitle = loaded?.site.pages.find((p) => p.path === page)?.title;
  const isHome = page === loaded?.site.home;
  useEffect(() => {
    if (!live || !pageTitle || (isHome && titleFixed)) return;
    document.title = pageTitle;
  }, [live, pageTitle, isHome, titleFixed]);

  if (!loaded || !html) {
    return (
      <div className={className} style={style}>
        {children}
        <div className="flex flex-1 items-center justify-center p-6 text-center">
          {failed ? <p className="text-sm text-zinc-500">This website could not be loaded. Please refresh the page.</p> : <Loader2 className="h-7 w-7 animate-spin text-zinc-400" aria-label="Loading" />}
        </div>
      </div>
    );
  }
  return (
    <div ref={box} className="contents">
      <CustomCodePage files={{ html, css: "", js: "" }} format="single" theme={theme} title={pageTitle ?? title} fill={fill} quiet={quiet} place={`${place?.path}${place?.search}`} className={className} style={style}>
        {children}
      </CustomCodePage>
    </div>
  );
}
