"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Bot, Code2, Eye, Heart, Layers, LayoutTemplate, Link2, MapPin, MousePointerClick, Pin } from "lucide-react";
import { DeviceShots } from "@/components/websites/site-shot";
import {
  hasLikedWebsite,
  likePublicWebsite,
  type PublicWebsiteEntry,
} from "@/lib/public-directory";
import { useImageSrc } from "@/lib/site-images";
import { cn } from "@/lib/utils";

const CHIP = "inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1";

/** Two cards per row on large screens; an odd last card takes the whole row, side by side. */
export function WebsiteDirectoryGrid({ sites, showClicks = false }: { sites: PublicWebsiteEntry[]; showClicks?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {sites.map((site, i) => (
        <WebsiteDirectoryCard
          key={site.username}
          site={site}
          showClicks={showClicks}
          wide={i === sites.length - 1 && sites.length % 2 === 1}
        />
      ))}
    </div>
  );
}

export function WebsiteDirectoryCard({
  site,
  showClicks = false,
  wide = false,
}: {
  site: PublicWebsiteEntry;
  showClicks?: boolean;
  wide?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  // Uploaded photos are saved as fsimg:// references.
  const avatar = useImageSrc(site.avatar);
  // Read after hydration so the first render matches the static HTML.
  const [liked, setLiked] = useState(false);
  useEffect(() => setLiked(hasLikedWebsite(site.username)), [site.username]);
  // Added on top of the server count until the next load brings the new one.
  const [extraLike, setExtraLike] = useState(0);
  const initial = (site.displayName || site.username || "M").charAt(0).toUpperCase();

  const handleLike = () => {
    if (liked) return;
    setLiked(true);
    setExtraLike(1);
    void likePublicWebsite(site.username);
  };

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-200 hover:border-primary/60",
        wide && "lg:col-span-2 lg:flex-row",
      )}
    >
      {/* The site itself, desktop and phone */}
      <div className={cn("border-b border-border bg-muted/50 p-4 sm:p-6", wide && "lg:w-[62%] lg:shrink-0 lg:border-b-0 lg:border-r lg:p-8")}>
        <DeviceShots data={site.data} username={site.username} />
      </div>

      <div className={cn("flex min-w-0 flex-1 flex-col p-5 sm:p-6", wide && "lg:justify-center lg:p-8")}>
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-lg font-bold"
            style={{ color: site.accentColor }}
          >
            {avatar && !imgFailed ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={avatar} alt="" onError={() => setImgFailed(true)} className="h-full w-full object-cover" />
            ) : (
              <span>{initial}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-bold leading-tight text-foreground">
              {/* The link covers the whole card; the like button sits above it. */}
              <a
                href={`/u/${encodeURIComponent(site.username)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
              >
                {site.displayName}
              </a>
            </h3>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">/{site.username}</p>
          </div>
          <span
            aria-hidden
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className={cn("mt-4 text-sm leading-relaxed text-muted-foreground", wide ? "line-clamp-5" : "line-clamp-2 flex-1")}>
          {site.bio || site.tagline || `${site.categoryLabel} mini website built on MiniSites.`}
        </p>

        {site.location && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{site.location}</span>
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-4 text-xs font-medium text-muted-foreground">
          {site.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-primary-foreground">
              <Pin className="h-3 w-3" />
              Pinned
            </span>
          )}
          {site.isMcp && (
            <span className={CHIP}>
              <Bot className="h-3 w-3" />
              Using MCP
            </span>
          )}
          {site.isOwnCode ? (
            <span className={CHIP}>
              <Code2 className="h-3 w-3" />
              Own HTML design
            </span>
          ) : (
            <>
              <span className={CHIP}>
                <LayoutTemplate className="h-3 w-3" />
                {site.themeName}
              </span>
              {site.sectionsCount > 0 && (
                <span className={CHIP}>
                  <Layers className="h-3 w-3" />
                  {site.sectionsCount} {site.sectionsCount === 1 ? "block" : "blocks"}
                </span>
              )}
              {site.linksCount > 0 && (
                <span className={CHIP}>
                  <Link2 className="h-3 w-3" />
                  {site.linksCount} {site.linksCount === 1 ? "link" : "links"}
                </span>
              )}
            </>
          )}
          <span className="ml-auto inline-flex items-center gap-1.5">
            {showClicks && (
              <span className={CHIP} title="Link clicks">
                <MousePointerClick className="h-3 w-3" />
                <span className="tabular-nums">{site.clicks.toLocaleString()}</span>
              </span>
            )}
            <span className={CHIP} title="Views">
              <Eye className="h-3 w-3" />
              <span className="tabular-nums">{site.views.toLocaleString()}</span>
            </span>
            <button
              type="button"
              onClick={handleLike}
              aria-pressed={liked}
              aria-label={`Like ${site.displayName}`}
              className={cn(
                "relative z-20 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 transition-colors",
                liked ? "bg-rose-500 text-white" : "bg-muted hover:bg-rose-500/15 hover:text-rose-500",
              )}
            >
              <Heart className={cn("h-3 w-3", liked && "fill-white")} />
              <span className="tabular-nums">{(site.likes + extraLike).toLocaleString()}</span>
            </button>
          </span>
        </div>
      </div>
    </article>
  );
}
