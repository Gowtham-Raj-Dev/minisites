"use client";

import { useEffect, useRef, useState } from "react";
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
import type { AppData } from "@/lib/types";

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
            setData(fresh);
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

  useEffect(() => {
    if (state === "found" && data) {
      document.title = siteTitle(data);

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
          setDoc(viewsRef, { views: increment(1) }, { merge: true }).catch(console.error);
          void fetchWebsiteAnalytics(uname).then((st) => {
            if (st) setPublicStats({ views: st.views + 1, likes: st.likes });
          });
        }
      } catch (e) {
        console.error("Failed to increment views", e);
      }
    }
  }, [state, data, decoded]);

  // The owner's tab icon and their own Google Analytics (Dashboard → Google & SEO).
  const favicon = data ? siteFavicon(data) : "";
  const gaId = data ? gaMeasurementId(data.settings.gaId) : "";
  useEffect(() => {
    if (!favicon) return;
    // Browsers use the icon declared last, so ours (added at the end) wins over the MiniSites one.
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = favicon;
    document.head.appendChild(link);
    return () => link.remove();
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

  if (state === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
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
    <div className="flex min-h-screen flex-col">
      <ProfileView data={data} />
      {publicStats && (
        <div className="fixed bottom-3 right-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-zinc-900 shadow-lg backdrop-blur">
          <span className="inline-flex items-center gap-1 px-1">
            <Eye className="h-3.5 w-3.5 text-zinc-600" />
            <span className="tabular-nums">{publicStats.views.toLocaleString()}</span>
          </span>
          <span className="h-3 w-px bg-zinc-300" />
          <button
            type="button"
            onClick={handleLike}
            aria-label="Like this website"
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 transition ${
              liked ? "bg-rose-500 text-white" : "text-zinc-800 hover:bg-rose-500/15 hover:text-rose-600"
            }`}
          >
            <Heart className={`h-3 w-3 ${liked ? "fill-white" : ""}`} />
            <span className="tabular-nums">{publicStats.likes.toLocaleString()}</span>
          </button>
        </div>
      )}
    </div>
  );
}
