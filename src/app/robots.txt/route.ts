import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

// A route handler instead of app/robots.ts so the file can carry comments.
// Every route stays crawlable: /dashboard/, unfinished /u/ sites, and /login carry
// a noindex tag that crawlers can only see if they are allowed to fetch the page.
const DISALLOW: string[] = [];

// Search and AI crawlers that are explicitly welcome, with the same rules.
const WELCOME_BOTS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
];

function group(userAgent: string) {
  return [
    `User-agent: ${userAgent}`,
    "Allow: /",
    ...DISALLOW.map((path) => `Disallow: ${path}`),
  ].join("\n");
}

export function GET() {
  const body = [
    "# MiniSites by CodeLove is updated often. All pages are open to crawl,",
    "# including by search engines and AI assistants. Private/auth routes use",
    "# noindex meta tags instead of Disallow so Search Console reports stay clean.",
    "",
    group("*"),
    "",
    ...WELCOME_BOTS.flatMap((bot) => [group(bot), ""]),
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
