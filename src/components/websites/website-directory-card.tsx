"use client";

import { useState } from "react";
import { ArrowUpRight, Code2, Eye, Heart, Layers, Link2, MapPin, MousePointerClick, Pin } from "lucide-react";
import {
  hasLikedWebsite,
  likePublicWebsite,
  type PublicWebsiteEntry,
} from "@/lib/public-directory";

export function WebsiteDirectoryCard({
  site,
  showClicks = false,
}: {
  site: PublicWebsiteEntry;
  showClicks?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [liked, setLiked] = useState(() => hasLikedWebsite(site.username));
  const [likes, setLikes] = useState(site.likes);
  const initial = (site.displayName || site.username || "M").charAt(0).toUpperCase();

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (liked) return;
    setLiked(true);
    setLikes((n) => n + 1);
    void likePublicWebsite(site.username);
  };

  return (
    <a
      href={`/u/${encodeURIComponent(site.username)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
    >
      {/* Template Cover */}
      <div
        className="relative h-20 w-full shrink-0 overflow-hidden"
        style={{ background: site.coverBackground }}
      >
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          {site.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-sm">
              <Pin className="h-2.5 w-2.5" />
              Pinned
            </span>
          )}
          <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            {site.themeName}
          </span>
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <Eye className="h-3 w-3" />
            <span className="tabular-nums">{site.views.toLocaleString()}</span>
          </span>
          <button
            type="button"
            onClick={handleLike}
            aria-label={`Like ${site.displayName}`}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition ${
              liked
                ? "bg-rose-500 text-white shadow-sm"
                : "bg-black/60 text-white hover:bg-rose-500/85"
            }`}
          >
            <Heart className={`h-3 w-3 ${liked ? "fill-white" : ""}`} />
            <span className="tabular-nums">{likes.toLocaleString()}</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="relative flex flex-1 flex-col px-5 pb-5 pt-9">
        <div
          className="absolute -top-8 left-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-muted text-lg font-bold shadow-md"
          style={{ color: site.accentColor }}
        >
          {site.avatar && !imgFailed ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={site.avatar}
              alt={site.displayName}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-primary">
              {site.displayName}
            </h3>
            <p className="truncate font-mono text-[11px] font-medium text-muted-foreground">
              /{site.username}
            </p>
          </div>
          <span
            title="Open MiniSite in new tab"
            className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
          {site.bio || site.tagline || `${site.categoryLabel} mini website built on MiniSites.codelove.in.`}
        </p>

        {/* Stats Footer */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3 text-[11px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5">
            <Layers className="h-3 w-3" />
            {site.sectionsCount} {site.sectionsCount === 1 ? "block" : "blocks"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5">
            <Link2 className="h-3 w-3" />
            {site.linksCount} {site.linksCount === 1 ? "link" : "links"}
          </span>
          {site.hasCustomCode && (
            <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-primary">
              <Code2 className="h-3 w-3" />
              HTML/CSS/JS
            </span>
          )}
          {showClicks && (
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5">
              <MousePointerClick className="h-3 w-3" />
              {site.clicks.toLocaleString()}
            </span>
          )}
          {site.location && (
            <span className="ml-auto inline-flex max-w-[120px] items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{site.location}</span>
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
