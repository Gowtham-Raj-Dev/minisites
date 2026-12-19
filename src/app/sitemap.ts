import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { BLOG_POSTS } from "@/lib/blog";
import { DESIGNS } from "@/lib/designs";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { SITE_URL } from "@/lib/seo";
import { getIndexableSites } from "@/lib/public-sites";
import { THEMES } from "@/lib/themes";

// Only indexable pages belong here: no dashboard, login, demo or unfinished
// user sites. Blog posts and keyword pages come from their lists, so new ones
// are added automatically. User sites come from Firestore at build time and
// only those that pass the indexing rule in src/lib/public-sites.ts are listed,
// at their canonical address (minisites.codelove.in/<username>).
//
// lastModified is a real date per page, not the build time: Google stops
// trusting lastmod when every URL claims to change on every deploy.
// Bump SITE_UPDATED when the home or keyword pages change meaningfully.
const SITE_UPDATED = "2026-12-15";
const LEGAL_UPDATED = "2026-10-01";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sites = await getIndexableSites();
  const entry = (path: string, lastModified: string, priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority,
  });

  const newestPost = BLOG_POSTS.map((p) => p.date).sort().at(-1) ?? SITE_UPDATED;

  return [
    entry("", SITE_UPDATED, 1.0),
    entry("/templates", SITE_UPDATED, 0.9),
    ...DESIGNS.map((d) => entry(`/templates/${d.id}`, SITE_UPDATED, 0.7)),
    ...THEMES.map((t) => entry(`/templates/${t.id}`, SITE_UPDATED, 0.6)),
    entry("/features", SITE_UPDATED, 0.9),
    entry("/websites", SITE_UPDATED, 0.9),
    entry("/showcase", SITE_UPDATED, 0.85),
    ...LANDING_PAGES.map((page) => entry(`/${page.slug}`, SITE_UPDATED, 0.9)),
    entry("/blog", newestPost, 0.8),
    ...BLOG_POSTS.map((post) => entry(`/blog/${post.slug}`, post.date, 0.7)),
    entry("/about", SITE_UPDATED, 0.5),
    entry("/community", "2026-11-30", 0.6),
    entry("/help", "2026-12-19", 0.6),
    entry("/contact", LEGAL_UPDATED, 0.4),
    entry("/privacy", LEGAL_UPDATED, 0.3),
    entry("/terms", LEGAL_UPDATED, 0.3),
    // lastModified is the site's own last edit.
    ...sites.map((site) => ({
      url: site.url,
      lastModified: site.lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
