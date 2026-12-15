"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Code2, Eye, Globe } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { WebsiteDirectoryGrid } from "@/components/websites/website-directory-card";
import {
  fetchPublicWebsites,
  readCachedWebsites,
  type PublicWebsiteEntry,
} from "@/lib/public-directory";

export function FeaturedWebsites() {
  const [websites, setWebsites] = useState<PublicWebsiteEntry[] | null>(null);
  // Start like the static HTML (loading, no list); the cached list is applied after hydration,
  // otherwise React throws away the page and wipes the dark-mode class on <html>.
  const [loading, setLoading] = useState(true);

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

  const topFour = (websites ?? []).slice(0, 4);
  const totalCount = websites?.length ?? 0;
  const totalViews = (websites ?? []).reduce((s, p) => s + p.views, 0);

  return (
    <section id="connected-websites" className="border-y border-border/60 bg-muted/20 py-16 sm:py-24">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Connected Websites"
            title="Live websites built with MiniSites"
            subtitle="Browse public small websites published by creators and brands, complete with real-time visitor counts."
            centered={false}
          />

          <div className="flex flex-wrap items-center gap-3">
            {totalCount > 0 && (
              <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-primary" />
                  <b className="text-foreground">{totalCount}</b> sites
                </span>
                <span className="h-3 w-px bg-border" />
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  <b className="text-foreground">{totalViews.toLocaleString()}</b> views
                </span>
              </div>
            )}
            <Link href="/showcase">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Code2 className="h-3.5 w-3.5 text-primary" />
                Gowtham HTML/CSS/JS
              </Button>
            </Link>
            <Link href="/websites">
              <Button variant="outline" size="sm" className="gap-1.5">
                View all websites
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="h-[26rem] animate-pulse rounded-2xl border border-border bg-card" />
          ) : topFour.length > 0 ? (
            <WebsiteDirectoryGrid sites={topFour} />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/70 p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                Publish your website to appear in Connected Websites
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Claim your handle, pick one of 61 templates, and go live in minutes.
              </p>
              <Link href="/login?tab=signup" className="mt-4 inline-block">
                <Button size="sm">Create your MiniSite</Button>
              </Link>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
