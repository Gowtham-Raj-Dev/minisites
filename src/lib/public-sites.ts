/**
 * Build-time access to users' public sites, for search engines.
 *
 * The site is a static export on GitHub Pages, so a user's page only reaches Google
 * with real text (and an HTTP 200) when it is pre-rendered at build time. This module
 * reads every site document through the Firestore REST API (the `users` collection is
 * public read), decides which sites are real enough to index, and gives the page,
 * the sitemap and the JSON-LD the data they need.
 *
 * Server / build only: it imports the whole block catalog to recognise sample text.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { BLOCKS, STARTER_PAGES } from "./blocks";
import { DEMO_DATA, DEMO_USERNAME } from "./demo";
import { designMarker, getDesign } from "./designs";
import { LANDING_PAGES } from "./landing-pages";
import { SITE_URL } from "./seo";
import { sampleData } from "./site-samples";
import { siteDescription, siteName } from "./site-seo";
import { emptyData } from "./storage";
import { TEMPLATE_CATEGORIES, THEMES } from "./themes";
import type { AppData, MiniSiteSection } from "./types";

/* ------------------------------------------------------------------ rule */

/** Usernames that are demos, not real sites. They stay noindex. */
export const DEMO_USERNAMES = ["demo", "ariacreates", DEMO_USERNAME];

/** A site needs at least this many characters of its owner's own words to be indexed. */
export const MIN_OWN_TEXT = 150;

const USERNAME_RE = /^[a-z0-9_-]{1,30}$/;

/** Top-level paths that belong to the app. A user with one of these names keeps
 *  /u/<name> as the canonical address instead of /<name>. */
const RESERVED_TOP = new Set([
  "", "about", "blog", "community", "contact", "dashboard", "demo", "login", "privacy", "terms",
  "u", "websites", "showcase", "templates", "designs", "help", "404", "index", "_next", "_not-found", "sitemap", "robots", "ads", "icon", "apple-icon",
  "favicon", "manifest", "auth", "bg-images", "codelove",
  ...LANDING_PAGES.map((p) => p.slug),
]);

/** Fields that hold links, colours, code or ids, never visible words. */
const SKIP_KEYS = new Set([
  "id", "type", "layout", "tone", "align", "enabled", "url", "image", "bannerImage", "videoUrl",
  "ctaUrl", "contactButtonUrl", "contactWhatsapp", "contactEmail", "mapQuery", "phone", "html",
  "css", "js", "icon", "galleryAspect", "animation", "productCols", "highlight", "formId",
]);

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const looksLikeLink = (s: string) => /^(https?:|\/|#|mailto:|tel:|fsimg:|data:)/i.test(s.trim());

function collectText(value: unknown, out: string[]) {
  if (typeof value === "string") {
    if (value.trim() && !looksLikeLink(value)) out.push(value);
  } else if (Array.isArray(value)) {
    for (const v of value) collectText(v, out);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) if (!SKIP_KEYS.has(k)) collectText(v, out);
  }
}

/** Older builder defaults that early sites still carry. */
const LEGACY_DEFAULTS = [
  "Words & Story", "About Me", "Story", "Hi, welcome to my MiniSite",
  "Share your story, bio, services, or mission here in clean readable paragraphs.",
  "Products Store", "Products & Services", "Featured items available now", "Starter Digital Pack",
  "Featured", "Ready-to-use templates and creative assets.", "Buy Now", "Image Gallery", "Photo Gallery",
  "Recent highlights", "Showcase 1", "Showcase 2", "Promo Banner", "Special Launch", "New Release",
  "Check out my newest project", "Limited launch offer or key announcement right on your mini website.",
  "Explore Now", "Stats Row", "Highlights", "50+", "Projects", "10K+", "Followers", "4.9★", "Rating",
  "Testimonials", "Reviews", "Super fast delivery and clean design work. Highly recommended!",
  "Arjun K.", "Founder", "FAQ Accordion", "Frequently Asked Questions", "How can I book or order?",
  "Tap any WhatsApp or Buy button on this page to get started right away.", "Contact & CTA",
  "Get in Touch", "Let's work together", "Message directly via WhatsApp or email for collaborations & orders.",
  "Book a Call", "New Product", "Product details here.", "New Photo", "100%", "Satisfaction",
  "Great experience!", "Client", "Creator", "Question?", "Answer here.",
  // current builder "add row" defaults
  "New product", "₹299", "Order now", "Happy customers", "Customer", "Your question?", "The answer.",
  // "Add samples" on the Links page
  "My Portfolio", "Instagram", "Twitter", "GitHub", "LinkedIn", "YouTube Channel", "My Blog", "Podcast",
  "Newsletter", "Store",
];

let defaultText: Set<string> | null = null;

/** Every piece of sample text a site can start with: block defaults, starter pages,
 *  template samples, the demo site and legacy defaults. */
function defaultTextSet(): Set<string> {
  if (defaultText) return defaultText;
  const all: string[] = [...LEGACY_DEFAULTS];
  for (const b of BLOCKS) {
    all.push(b.label);
    collectText(b.create(), all);
    if (b.items) collectText(b.items.blank(), all);
  }
  for (const p of STARTER_PAGES) collectText(p.build(), all);
  // Every template's sample business, plus the plain per-category samples.
  for (const sample of [...TEMPLATE_CATEGORIES.map((c) => sampleData(c.id, "")), ...THEMES.map((t) => sampleData(t.category, t.id))]) {
    collectText([sample.sections, sample.links, sample.profile.bio, sample.profile.displayName], all);
  }
  collectText([DEMO_DATA.sections, DEMO_DATA.links, DEMO_DATA.profile.bio], all);
  defaultText = new Set(all.map(norm));
  return defaultText;
}

/** True when a value is filled in and is not sample text. */
export function isOwnValue(value: string | undefined): value is string {
  return Boolean(value && value.trim() && !defaultTextSet().has(norm(value)));
}

/** Visible words of an HTML document. */
const htmlText = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const wordsOf = (text: string) => norm(text).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/** A site that started from a designer template counts only words the template did not have,
 *  so an untouched template with a new name on it is not indexed. */
function ownDesignText(html: string): string | null {
  const design = getDesign(designMarker(html));
  if (!design) return null;
  try {
    const sample = readFileSync(path.join(process.cwd(), "public", "designs", `${design.id}.html`), "utf8");
    const known = new Set(wordsOf(htmlText(sample)));
    return [...new Set(wordsOf(htmlText(html)))].filter((w) => !known.has(w)).join(" ");
  } catch (err) {
    console.warn(`[public-sites] Could not read the ${design.id} template: its site is not indexed.`, err);
    return "";
  }
}

/** Characters of the owner's own words on the visible page (sample text, links,
 *  code and repeats don't count). */
export function ownTextLength(data: AppData): number {
  const texts: string[] = [];
  collectText(
    [
      data.profile.bio,
      data.settings.seoTitle,
      data.settings.seoDescription,
      data.links.map((l) => l.title),
      (data.sections ?? []).filter((s) => s.enabled),
    ],
    texts
  );
  if (data.profile.buildMode === "custom" && data.profile.customHtml) {
    const visibleHtml = ownDesignText(data.profile.customHtml) ?? htmlText(data.profile.customHtml);
    if (visibleHtml) texts.push(visibleHtml);
  }
  if (data.profile.buildMode === "folder" && data.profile.folderSite?.text) texts.push(data.profile.folderSite.text);
  const own = new Set(texts.map(norm).filter((t) => !defaultTextSet().has(t)));
  let total = 0;
  for (const t of own) total += t.length;
  return total;
}

/**
 * The indexing rule. A site is indexed only when:
 *  - it has a valid claimed username that is not a demo,
 *  - the owner has not switched on "Hide from Google search",
 *  - it has a name (display name or Website Title Tag), and
 *  - at least MIN_OWN_TEXT characters of visible text are the owner's own words,
 *    not the template / starter-page / block sample text.
 */
export function isIndexable(data: AppData): boolean {
  const username = data.profile.username;
  if (!USERNAME_RE.test(username) || DEMO_USERNAMES.includes(username)) return false;
  if (data.settings.hideFromSearch) return false;
  if (!data.profile.displayName?.trim() && !data.settings.seoTitle?.trim()) return false;
  return ownTextLength(data) >= MIN_OWN_TEXT;
}

/** Path Google should index: the short address people share, unless it clashes with an app page. */
export function canonicalPath(username: string): string {
  return RESERVED_TOP.has(username) ? `/u/${username}` : `/${username}`;
}

/* ------------------------------------------------------------------ fetch */

export interface PublicSite {
  username: string;
  data: AppData;
  /** Absolute canonical URL. */
  url: string;
  /** YYYY-MM-DD of the last edit. */
  lastModified: string;
}

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  timestampValue?: string;
  referenceValue?: string;
  bytesValue?: string;
  geoPointValue?: { latitude: number; longitude: number };
  mapValue?: { fields?: Record<string, FsValue> };
  arrayValue?: { values?: FsValue[] };
};

type FsDoc = { name: string; fields?: Record<string, FsValue>; updateTime?: string };

function decodeFields(fields: Record<string, FsValue> | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields ?? {})) out[k] = decode(v);
  return out;
}

function decode(v: FsValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("mapValue" in v) return decodeFields(v.mapValue?.fields);
  if ("arrayValue" in v) return (v.arrayValue?.values ?? []).map(decode);
  if ("referenceValue" in v) return v.referenceValue;
  if ("geoPointValue" in v) return v.geoPointValue;
  if ("bytesValue" in v) return v.bytesValue;
  return undefined;
}

/** Same merge the public page does on the client. */
function toAppData(raw: Partial<AppData>, updateTime?: string): AppData {
  const base = emptyData();
  return {
    ...base,
    ...raw,
    profile: { ...base.profile, ...raw.profile },
    settings: { ...base.settings, ...raw.settings },
    links: Array.isArray(raw.links) ? raw.links : base.links,
    sections: Array.isArray(raw.sections) ? raw.sections : base.sections,
    socials: raw.socials ?? base.socials,
    updatedAt: raw.updatedAt || updateTime || base.updatedAt,
  };
}

let sitesPromise: Promise<AppData[]> | null = null;

/** Every site document, read once per build worker. On any error the build goes on
 *  without user pages (they still work through the 404 fallback, just not indexed). */
function loadAllSites(): Promise<AppData[]> {
  sitesPromise ??= (async () => {
    // Trim + strip any accidental UTF-8 BOM from pasted CI secrets.
    const projectId = (process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "")
      .replace(/[\uFEFF\u200B-\u200D]/g, "")
      .trim();
    if (!projectId) {
      console.warn("[public-sites] NEXT_PUBLIC_FIREBASE_PROJECT_ID is not set: no user sites pre-rendered.");
      return [];
    }
    const sites: AppData[] = [];
    let pageToken = "";
    try {
      do {
        const url = new URL(
          `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users`
        );
        url.searchParams.set("pageSize", "100");
        if (pageToken) url.searchParams.set("pageToken", pageToken);
        // No API key: the collection is public read, and a browser key may be
        // restricted to the site's referrer.
        const res = await fetch(url);
        if (!res.ok) {
          const detail = (await res.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 300);
          throw new Error(`HTTP ${res.status} (project "${projectId}", ${projectId.length} chars): ${detail}`);
        }
        const body = (await res.json()) as { documents?: FsDoc[]; nextPageToken?: string };
        for (const doc of body.documents ?? []) {
          sites.push(toAppData(decodeFields(doc.fields) as Partial<AppData>, doc.updateTime));
        }
        pageToken = body.nextPageToken ?? "";
      } while (pageToken);
    } catch (err) {
      console.warn("[public-sites] Could not read sites from Firestore: no user sites pre-rendered.", err);
      return [];
    }
    // Local testing only: PUBLIC_SITES_FIXTURE=<path to a JSON array of site documents>
    // adds sample sites to the build. Never set in CI.
    const fixture = process.env.PUBLIC_SITES_FIXTURE;
    if (fixture) {
      const { readFileSync } = await import("node:fs");
      const extra = JSON.parse(readFileSync(fixture, "utf8")) as Partial<AppData>[];
      sites.push(...extra.map((raw) => toAppData(raw)));
    }
    return sites;
  })();
  return sitesPromise;
}

let indexablePromise: Promise<PublicSite[]> | null = null;

/** Sites that pass the indexing rule, one per username (first document wins,
 *  the same one the client query returns). */
export function getIndexableSites(): Promise<PublicSite[]> {
  indexablePromise ??= loadAllSites().then((all) => {
    const seen = new Set<string>();
    const out: PublicSite[] = [];
    for (const data of all) {
      const username = data.profile.username;
      if (!username || seen.has(username)) continue;
      seen.add(username);
      if (!isIndexable(data)) continue;
      out.push({
        username,
        data,
        url: `${SITE_URL}${canonicalPath(username)}`,
        lastModified: (data.updatedAt || "").slice(0, 10) || new Date().toISOString().slice(0, 10),
      });
    }
    console.log(`[public-sites] ${all.length} site(s) read, ${out.length} indexable.`);
    return out;
  });
  return indexablePromise;
}

export async function getIndexableSite(username: string): Promise<PublicSite | undefined> {
  const name = decodeURIComponent(username).toLowerCase();
  return (await getIndexableSites()).find((s) => s.username === name);
}

/* ------------------------------------------------------------------ JSON-LD */

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_ALIASES: Record<string, number> = {
  mon: 0, monday: 0, tue: 1, tues: 1, tuesday: 1, wed: 2, weds: 2, wednesday: 2, thu: 3, thur: 3,
  thurs: 3, thursday: 3, fri: 4, friday: 4, sat: 5, saturday: 5, sun: 6, sunday: 6,
};
const RANGE_SPLIT = /\s*(?:–|—|-|\bto\b)\s*/;

function parseDays(text: string): number[] | null {
  const t = text.toLowerCase().replace(/\./g, "").trim();
  if (/^(every ?day|daily|all days|all week|7 days)$/.test(t)) return [0, 1, 2, 3, 4, 5, 6];
  const days = new Set<number>();
  for (const part of t.split(/\s*(?:,|&|\/|\band\b)\s*/).filter(Boolean)) {
    const ends = part.split(RANGE_SPLIT).filter(Boolean);
    const a = DAY_ALIASES[ends[0]];
    const b = DAY_ALIASES[ends[ends.length - 1]];
    if (ends.length > 2 || a === undefined || b === undefined) return null;
    for (let i = a; ; i = (i + 1) % 7) {
      days.add(i);
      if (i === b) break;
    }
  }
  return days.size ? [...days].sort((x, y) => x - y) : null;
}

function parseTime(text: string): string | null {
  const m = text.toLowerCase().replace(/\./g, "").trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  if (min > 59) return null;
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    if (m[3] === "am") h = h === 12 ? 0 : h;
    else h = h === 12 ? 12 : h + 12;
  } else if (!m[2] || h > 23) {
    return null; // a bare "7" could be am or pm
  }
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/** Opening hours rows that can be read exactly ("Mon – Sat" + "9:00 am – 8:00 pm").
 *  Rows that can't ("Closed", "Tests only", two shifts) are left out, never guessed. */
function openingHours(section: MiniSiteSection) {
  const specs: { "@type": string; dayOfWeek: string[]; opens: string; closes: string }[] = [];
  for (const row of section.items ?? []) {
    const days = parseDays(row.title ?? "");
    const times = (row.value ?? "").split(RANGE_SPLIT);
    if (!days || times.length !== 2) continue;
    const opens = parseTime(times[0]);
    const closes = parseTime(times[1]);
    if (!opens || !closes) continue;
    specs.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days.map((d) => DAY_NAMES[d]), opens, closes });
  }
  return specs;
}

function ownPhone(value: string | undefined): string | undefined {
  if (!isOwnValue(value)) return undefined;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 6 || /9876543210|0000000000/.test(digits)) return undefined;
  return value.trim();
}

/** A public image for previews: only real web links (not sample pictures, uploads
 *  stored in Firestore, or data URLs). */
export function siteImage(data: AppData): string | undefined {
  const hero = (data.sections ?? []).find((s) => s.enabled && s.type === "hero_banner");
  return [data.profile.avatar, hero?.bannerImage].find((src) => src && /^https:\/\//i.test(src));
}

/**
 * LocalBusiness structured data, only when the site has a real address, phone or
 * opening hours, and only with fields the owner filled in.
 */
export function localBusinessJsonLd(site: PublicSite): Record<string, unknown> | null {
  const { data, url } = site;
  const sections = (data.sections ?? []).filter((s) => s.enabled);
  const location = sections.find((s) => s.type === "location" && (isOwnValue(s.address) || ownPhone(s.phone)));
  const enquiry = sections.find((s) => s.type === "enquiry" && ownPhone(s.phone));
  const telephone = ownPhone(location?.phone) ?? ownPhone(enquiry?.phone);
  const rawAddress = location?.address;
  const address = isOwnValue(rawAddress)
    ? rawAddress.split("\n").map((l) => l.trim()).filter(Boolean).join(", ")
    : undefined;
  const hours = location ? openingHours(location) : [];
  if (!telephone && !address && !hours.length) return null;

  const email = [location?.contactEmail, enquiry?.contactEmail].find((e) => isOwnValue(e) && e.includes("@"));
  const description = (data.settings.seoDescription?.trim() || data.profile.bio?.trim()) ? siteDescription(data) : undefined;
  const sameAs = Object.entries(data.socials ?? {})
    .filter(([platform, link]) => platform !== "whatsapp" && platform !== "telegram" && link)
    .map(([, link]) => link as string)
    .filter((link) => {
      try {
        const u = new URL(link);
        return u.protocol === "https:" && u.pathname.length > 1;
      } catch {
        return false;
      }
    });

  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${url}#business`,
    name: siteName(data),
    url,
  };
  if (description) ld.description = description;
  const image = siteImage(data);
  if (image) ld.image = image;
  if (telephone) ld.telephone = telephone;
  if (email) ld.email = email;
  if (address) ld.address = { "@type": "PostalAddress", streetAddress: address };
  if (hours.length) ld.openingHoursSpecification = hours;
  if (sameAs.length) ld.sameAs = sameAs;
  return ld;
}
