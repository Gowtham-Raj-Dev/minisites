"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Code2, Eye, Globe, Heart, Layers, Search } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { WebsiteDirectoryGrid } from "@/components/websites/website-directory-card";
import {
  fetchPublicWebsites,
  readCachedWebsites,
  type PublicWebsiteEntry,
} from "@/lib/public-directory";

export function PublicWebsitesDirectory() {
  const [websites, setWebsites] = useState<PublicWebsiteEntry[] | null>(null);
  // Start like the static HTML (loading, no list); the cached list is applied after hydration,
  // otherwise React throws away the page and wipes the dark-mode class on <html>.
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"views" | "recent" | "sections">("views");

  useEffect(() => {
    let alive = true;
    const cached = readCachedWebsites();
    if (cached) {
      setWebsites(cached);
      setLoading(false);
    }
    fetchPublicWebsites()
      .then((list) => {
        if (!alive) return;
        setWebsites(list);
      })
      .catch(() => {
        if (!alive) return;
        setWebsites([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const list = websites ?? [];
    return {
      totalSites: list.length,
      totalViews: list.reduce((s, p) => s + p.views, 0),
      totalLikes: list.reduce((s, p) => s + p.likes, 0),
      totalSections: list.reduce((s, p) => s + p.sectionsCount, 0),
    };
  }, [websites]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (websites ?? []).filter((p) => {
      if (!q) return true;
      return `${p.displayName} ${p.username} ${p.tagline} ${p.bio} ${p.location} ${p.categoryLabel}`
        .toLowerCase()
        .includes(q);
    });
    return list.slice().sort((a, b) => {
      const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
      if (pinDiff !== 0) return pinDiff;
      if (sortBy === "recent") return b.updatedAt.localeCompare(a.updatedAt);
      if (sortBy === "sections") return b.sectionsCount - a.sectionsCount || b.views - a.views;
      return b.views - a.views || b.likes - a.likes || b.sectionsCount - a.sectionsCount;
    });
  }, [websites, query, sortBy]);

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        {/* Aggregate Stats Bar */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Connected Sites</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalSites.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Eye className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Views</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalViews.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <Heart className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Site Likes</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalLikes.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Live Sections</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalSections.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Founder Featured HTML/CSS/JS Showcase Banner */}
        <Link
          href="/showcase"
          className="group flex flex-col justify-between gap-4 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 via-card to-card p-6 transition-all hover:border-primary/60 hover:shadow-lg sm:flex-row sm:items-center"
        >
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <Code2 className="h-3.5 w-3.5" />
              Founder HTML / CSS / JS Showcase
            </span>
            <h2 className="text-lg font-bold text-foreground sm:text-xl">
              Gowtham · What we built across all 24 CodeLove websites
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Explore live interactive HTML, CSS &amp; JavaScript widgets running inside MiniSites alongside the complete 24-site CodeLove directory.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-transform group-hover:translate-x-0.5">
            Open Showcase <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search websites by name, /slug, category, or city..."
              className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-1">
            {(
              [
                { id: "views", label: "Most Viewed" },
                { id: "recent", label: "Recently Active" },
                { id: "sections", label: "Most Blocks" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sortBy === opt.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Websites Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[28rem] animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <WebsiteDirectoryGrid sites={filtered} showClicks />
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center">
            <p className="text-base font-semibold text-foreground">
              {query.trim()
                ? `No public websites matched "${query.trim()}"`
                : "No public websites listed yet"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {query.trim()
                ? "Try clearing your search filter or exploring all connected sites."
                : "Be the first to publish your small website on MiniSites!"}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {query.trim() ? (
                <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              ) : (
                <Link href="/login?tab=signup">
                  <Button size="sm">Create your website free</Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
