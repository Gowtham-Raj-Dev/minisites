"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { photosLoading, useImageSrc } from "@/lib/site-images";

const PublicProfileClient = dynamic(
  () => import("./u/[username]/client-page").then((m) => m.PublicProfileClient),
  { ssr: false, loading: () => <ProfileLoader /> }
);

const RESERVED_TOP_ROUTES = new Set([
  "",
  "about",
  "blog",
  "community",
  "contact",
  "dashboard",
  "login",
  "privacy",
  "showcase",
  "templates",
  "designs",
  "terms",
  "websites",
  "help",
  "features",
  "demo",
  "img",
  "auth",
  "bg-images",
  "404",
  "u",
  ...LANDING_PAGES.map((p) => p.slug),
]);

function ProfileLoader() {
  return (
    // no bg-background: on a site link <html> is already painted in that site's colour (see layout.tsx)
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

const noop = () => () => {};

/** /img/<id>.webp opened in a tab: show the uploaded photo. */
function PhotoPage({ id }: { id: string }) {
  const src = useImageSrc(`fsimg://${id}`);
  const loading = photosLoading([`fsimg://${id}`]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      {loading ? (
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      ) : src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="max-h-[92vh] max-w-full rounded-lg" />
      ) : (
        <p className="text-sm text-muted-foreground">This photo was deleted or the address is wrong.</p>
      )}
    </div>
  );
}

function usePathOnClient(): string | null {
  return useSyncExternalStore(
    noop,
    () => window.location.pathname,
    () => null
  );
}

function extractSlugFromPath(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("/u/")) {
    const u = path.split("/u/")[1]?.split("/")[0];
    return u || null;
  }
  // Pages of a folder site: /<username>/about, /<username>/blog/post
  const clean = path.replace(/^\/+/, "").split("/")[0];
  if (!clean || clean.startsWith("_")) return null;
  if (RESERVED_TOP_ROUTES.has(clean.toLowerCase())) return null;
  if (clean.includes(".")) return null;
  return clean;
}

/**
 * Static export serves minisites.codelove.in/<username> (and /u/<username>) via 404.html fallback.
 */
export default function NotFound() {
  const path = usePathOnClient();
  const router = useRouter();
  const slug = extractSlugFromPath(path);
  const photoId = path && /^\/img\/([A-Za-z0-9_-]+)(?:\.(?:jpg|webp))?\/?$/.exec(path)?.[1];
  const isReal404 = path !== null && !slug && !photoId;
  const [left, setLeft] = useState(3);

  useEffect(() => {
    if (isReal404) {
      document.documentElement.classList.remove("route-profile");
      const tick = window.setInterval(() => setLeft((p) => (p <= 1 ? 0 : p - 1)), 1000);
      const timer = window.setTimeout(() => router.replace("/"), 3000);
      return () => {
        window.clearInterval(tick);
        window.clearTimeout(timer);
      };
    }
  }, [isReal404, router]);

  if (photoId) return <PhotoPage id={photoId} />;
  if (slug) {
    return <PublicProfileClient username={slug} />;
  }

  return (
    <>
      <div className="nf-loader">
        <ProfileLoader />
      </div>
      <div className="nf-page relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
        <div className="aurora-bg" />
        <div className="relative">
          <Logo href="/" />
          <h1 className="font-display mt-8 text-7xl font-bold tracking-tight brand-text">404</h1>
          <p className="mt-4 text-lg font-semibold">This mini site was not found</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            The link you followed may be misspelled, or this username hasn&apos;t been claimed yet.
          </p>
          <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
            Redirecting to homepage in {left}s…
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login?tab=signup">
              <Button size="lg">Claim this URL</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="lg">Back to home</Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
