"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, Heart, Loader2, UserX } from "lucide-react";
import { ProfileView } from "@/components/profile/profile-view";
import { Button } from "@/components/ui/button";
import { getFirebaseDb } from "@/lib/firebase";
import { collection, getDocs, query, where, doc, setDoc, increment } from "firebase/firestore";
import { emptyData, loadPublicProfile } from "@/lib/storage";
import {
  fetchWebsiteAnalytics,
  hasLikedWebsite,
  likePublicWebsite,
} from "@/lib/public-directory";
import { DEMO_DATA, DEMO_USERNAME } from "@/lib/demo";
import { gaMeasurementId, siteDescription, siteFavicon, siteTitle } from "@/lib/site-seo";
import { withAiPages } from "@/lib/ai-live";
import type { AppData } from "@/lib/types";

const opaque = (c: string) => {
  const m = /rgba?\(([^)]+)\)/.exec(c);
  if (!m) return false;
  const parts = m[1].split(/[,\s/]+/).filter(Boolean);
  return parts.length < 4 || parseFloat(parts[3]) >= 0.9;
};

/**
 * The colour the site is painted on: the outermost element with an opaque background under the middle of
 * the screen (inside an own-code page's frame when it can be read). Saved per site, so the next visit
 * paints <html> in it before anything loads.
 */
function pageCanvasColor(): string {
  const stack = document.elementsFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  const frame = stack[0] instanceof HTMLIFrameElement ? stack[0] : null;
  if (frame) {
    try {
      const d = frame.contentDocument;
      if (d?.body) {
        for (const el of [d.body, d.documentElement]) {
          const c = getComputedStyle(el).backgroundColor;
          if (opaque(c)) return c;
        }
      }
    } catch {
      /* not readable */
    }
  }
  for (let i = stack.length - 1; i >= 0; i--) {
    const el = stack[i];
    if (el === document.documentElement || el === document.body) continue;
    const c = getComputedStyle(el).backgroundColor;
    if (opaque(c)) return c;
  }
  return "";
}

export function PublicProfileClient({
  username,
  initialData,
}: {
  username: string;
  /** The site as it was at build time (pre-rendered pages). Fresh data still loads below. */
  initialData?: AppData;
}) {
  const decoded = decodeURIComponent(username).toLowerCase();
  const [state, setState] = useState<"loading" | "found" | "missing">(initialData ? "found" : "loading");
  const [data, setData] = useState<AppData | null>(initialData ?? null);
  const [publicStats, setPublicStats] = useState<{ views: number; likes: number } | null>(null);
  // Read after hydration: reading browser storage in the first render changes the markup,
  // React then re-renders the whole page and the dark-mode class on <html> is lost (white flash).
  const [liked, setLiked] = useState(false);
  useEffect(() => setLiked(hasLikedWebsite(decoded)), [decoded]);
  const viewCounted = useRef(false);
  // Own-code pages scroll inside their frame, and on Windows/Linux that frame's scrollbar sits at
  // the right edge, under the stats badge. Move the badge left by the browser's scrollbar width
  // (0 where scrollbars float, e.g. phones and macOS).
  const [badgeRight, setBadgeRight] = useState(12);
  const customPage = data?.profile.buildMode === "custom" || data?.profile.buildMode === "folder";
  useEffect(() => {
    if (!customPage) return setBadgeRight(12);
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll";
    document.body.appendChild(probe);
    const bar = probe.offsetWidth - probe.clientWidth;
    probe.remove();
    setBadgeRight(12 + bar);
  }, [customPage]);

  useEffect(() => {
    if (decoded === DEMO_USERNAME || decoded === "ariacreates") {
      setData(DEMO_DATA);
      setState("found");
      return;
    }

    const cacheKey = `minisites:public:${decoded}`;
    try {
      const cached = initialData ? null : localStorage.getItem(cacheKey);
      if (cached) {
        setData(JSON.parse(cached) as AppData);
        setState("found");
      }
    } catch {
      // ignore
    }

    async function fetchProfile() {
      try {
        const db = getFirebaseDb();
        if (db) {
          const usersRef = collection(db, "users");
          const q = query(usersRef, where("profile.username", "==", decoded));
          const querySnapshot = await getDocs(q);

          if (!querySnapshot.empty) {
            const raw = querySnapshot.docs[0].data() as Partial<AppData>;
            const base = emptyData();
            const fresh: AppData = {
              ...base,
              ...raw,
              profile: { ...base.profile, ...raw.profile },
              settings: { ...base.settings, ...raw.settings },
              links: raw.links ?? base.links,
              sections: raw.sections ?? base.sections,
              socials: raw.socials ?? base.socials,
            };
            // The AI may have published since the owner last opened Website Builder.
            const shown = await withAiPages(fresh, querySnapshot.docs[0].id).catch(() => fresh);
            setData(shown);
            setState("found");
            try {
              localStorage.setItem(cacheKey, JSON.stringify(fresh));
            } catch {
              // ignore
            }
            return;
          }
          localStorage.removeItem(cacheKey);
        } else if (initialData) {
          return;
        }
      } catch (err) {
        console.error("Failed to load MiniSite from Firestore", err);
        if (initialData || localStorage.getItem(cacheKey)) return;
      }

      const found = loadPublicProfile(decoded);
      if (found) {
        setData(found);
        setState("found");
      } else {
        setState("missing");
      }
    }

    fetchProfile();
  }, [username, decoded, initialData]);

  // Pages of a folder site set their own title.
  const ownPageTitle = Boolean(data?.profile.buildMode === "folder" && data.profile.folderSite);
  useEffect(() => {
    if (state === "found" && data) {
      if (!ownPageTitle || data.settings.seoTitle?.trim()) document.title = siteTitle(data);

      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", siteDescription(data));

      // Owner switched on "Hide from Google search" after the last build.
      if (data.settings.hideFromSearch) {
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) {
          robots = document.createElement("meta");
          robots.setAttribute("name", "robots");
          document.head.appendChild(robots);
        }
        robots.setAttribute("content", "noindex, follow");
      }

      if (viewCounted.current) return;
      viewCounted.current = true;
      try {
        const db = getFirebaseDb();
        if (db && data.profile.username && decoded !== DEMO_USERNAME && decoded !== "ariacreates") {
          const uname = data.profile.username;
          const viewsRef = doc(db, "analytics", uname);
          // Read first, then count the view. Reading after the write returns the SDK's local,
          // not-yet-confirmed copy ({ views: 1 }), so every visitor saw "2 views, 0 likes".
          void fetchWebsiteAnalytics(uname)
            .then((st) => {
              if (st) setPublicStats({ views: st.views + 1, likes: st.likes });
            })
            .finally(() => {
              setDoc(viewsRef, { views: increment(1) }, { merge: true }).catch(console.error);
            });
        }
      } catch (e) {
        console.error("Failed to increment views", e);
      }
    }
  }, [state, data, decoded, ownPageTitle]);

  // The owner's tab icon and their own Google Analytics (Dashboard → Google & SEO).
  const favicon = data ? siteFavicon(data) : "";
  const gaId = data ? gaMeasurementId(data.settings.gaId) : "";
  useEffect(() => {
    if (!favicon) return;
    // Chrome prefers an icon that declares its size, so the MiniSites favicon.ico (48x48) beat
    // the owner's icon even when ours came last. Switch the other icons off while ours is shown,
    // and keep doing it: Next puts its icon links back into <head> after hydration.
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = favicon;
    const type = /^data:(image\/[\w.+-]+)[;,]/.exec(favicon)?.[1];
    if (type) link.type = type;
    link.setAttribute("sizes", type === "image/svg+xml" ? "any" : "64x64");
    document.head.appendChild(link);
    const sweep = () => {
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((l) => {
        if (l === link || l.getAttribute("href") === favicon) return;
        l.dataset.msRel = l.rel;
        l.rel = "ms-icon-off";
      });
    };
    sweep();
    const watch = new MutationObserver(sweep);
    watch.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["rel", "href"] });
    return () => {
      watch.disconnect();
      link.remove();
      document.querySelectorAll<HTMLLinkElement>("link[data-ms-rel]").forEach((l) => {
        l.rel = l.dataset.msRel || "icon";
        delete l.dataset.msRel;
      });
    };
  }, [favicon]);

  useEffect(() => {
    if (!gaId) return;
    const w = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    if (!w.gtag) {
      w.gtag = function gtag() {
        // gtag.js reads the arguments object itself.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments);
      };
      w.gtag("js", new Date());
    }
    if (!document.querySelector(`script[src*="gtag/js?id=${gaId}"]`)) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(s);
    }
    w.gtag("config", gaId);
  }, [gaId]);

  useEffect(() => {
    const w = window as Window & { __clPageFloater?: boolean; __clSyncFloater?: () => void };
    if (state === "found" && data) {
      w.__clPageFloater = data.settings.showCodeLoveFloater !== false;
      w.__clSyncFloater?.();
    }
    return () => {
      delete w.__clPageFloater;
      w.__clSyncFloater?.();
    };
  }, [state, data]);

  // Paint <html> in this site's own background and remember it (localStorage minisites:pbg:<name>): the
  // boot script in app/layout.tsx uses it on the next visit, so the page never opens white/black first.
  useLayoutEffect(() => {
    const w = window as Window & { __msPbg?: string };
    const root = document.documentElement;
    const key = `minisites:pbg:${decoded}`;
    const clear = () => {
      delete w.__msPbg;
      root.style.removeProperty("--ms-pbg");
      root.classList.remove("ms-pbg");
    };
    if (state === "missing") {
      clear();
      try {
        localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
      return;
    }
    if (state !== "found" || !data) return;
    const apply = () => {
      const color = pageCanvasColor();
      if (!color) return;
      w.__msPbg = color;
      root.style.setProperty("--ms-pbg", color);
      root.classList.add("ms-pbg");
      try {
        localStorage.setItem(key, color);
      } catch {
        /* ignore */
      }
    };
    apply();
    // own-code pages report their background (code-frame.tsx) only once their frame has loaded
    const again = [600, 1500, 3000, 6000].map((ms) => window.setTimeout(apply, ms));
    // The visitor can switch the page's own theme at any time: the frame reports its new background.
    let later = 0;
    const onFrame = (e: MessageEvent) => {
      const d = e.data as { __minisitesCode?: boolean; bg?: string } | null;
      if (!d?.__minisitesCode || typeof d.bg !== "string") return;
      window.clearTimeout(later);
      later = window.setTimeout(apply, 150);
    };
    window.addEventListener("message", onFrame);
    return () => {
      window.removeEventListener("message", onFrame);
      window.clearTimeout(later);
      again.forEach((t) => window.clearTimeout(t));
      clear();
    };
  }, [state, data, decoded]);

  if (state === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (state === "missing" || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
        <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <UserX className="h-7 w-7 text-muted-foreground" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight">MiniSite not found</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t find <span className="font-medium">minisites.codelove.in/{username}</span>.
          Want to claim this handle for your own mini website?
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/login?tab=signup">
            <Button>Claim /{username}</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleLike = () => {
    if (!data?.profile.username || liked) return;
    setLiked(true);
    setPublicStats((prev) =>
      prev ? { ...prev, likes: prev.likes + 1 } : { views: 1, likes: 1 }
    );
    void likePublicWebsite(data.profile.username);
  };

  return (
    <div className="ms-fade-in flex min-h-screen flex-col">
      <ProfileView data={data} />
      {publicStats && (
        // Same height, type and surface as the "minisites.codelove.in" badge in the other corner.
        <div
          className="fixed bottom-3 z-50 inline-flex h-8 items-center gap-1 rounded-full bg-white/95 p-1 pl-3 text-xs font-semibold text-zinc-900 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)] ring-1 ring-black/10 backdrop-blur"
          style={{ right: badgeRight }}
        >
          <span className="inline-flex items-center gap-1.5 pr-1.5" title={`${publicStats.views.toLocaleString()} views`}>
            <Eye className="h-3.5 w-3.5 text-zinc-500" aria-hidden />
            <span className="tabular-nums">{publicStats.views.toLocaleString()}</span>
            <span className="sr-only">views</span>
          </span>
          <span className="h-4 w-px bg-zinc-200" aria-hidden />
          <button
            type="button"
            onClick={handleLike}
            aria-label={liked ? "You liked this website" : "Like this website"}
            aria-pressed={liked}
            className={`inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full px-2.5 transition-colors ${
              liked ? "bg-rose-500 text-white" : "text-zinc-800 hover:bg-rose-50 hover:text-rose-600"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? "fill-white" : ""}`} aria-hidden />
            <span className="tabular-nums">{publicStats.likes.toLocaleString()}</span>
          </button>
        </div>
      )}
    </div>
  );
}
