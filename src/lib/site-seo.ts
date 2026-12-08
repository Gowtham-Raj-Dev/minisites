import type { AppData } from "./types";

/** Title and description of a user's public site. Shared by the server (build-time
 *  metadata) and the client page, so both always say the same thing. */

export function siteName(data: AppData): string {
  return data.profile.displayName?.trim() || data.profile.username;
}

export function siteTitle(data: AppData): string {
  return data.settings.seoTitle?.trim() || `${siteName(data)} (@${data.profile.username}) | MiniSites`;
}

function clip(text: string, max = 160): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

export function siteDescription(data: AppData): string {
  const own = data.settings.seoDescription?.trim() || data.profile.bio?.trim();
  if (own) return clip(own);
  // Next best: the first intro text on the page (hero / about).
  const intro = (data.sections ?? []).find(
    (s) => s.enabled && ["hero_banner", "words", "image_text"].includes(s.type) && (s.body || s.subtitle)?.trim()
  );
  const text = intro?.body?.trim() || intro?.subtitle?.trim();
  return text ? clip(text) : "Explore links, products, photos and stories.";
}
