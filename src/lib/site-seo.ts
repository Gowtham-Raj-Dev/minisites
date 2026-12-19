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

/** The code from a pasted verification tag, or the code itself: letters, digits, - and _ only. */
export function verificationCode(value: string | undefined): string {
  const v = (value ?? "").trim();
  const fromTag = v.match(/content\s*=\s*["']([^"']+)["']/i)?.[1] ?? v;
  const code = fromTag.trim();
  return /^[A-Za-z0-9_-]{6,100}$/.test(code) ? code : "";
}

/** A GA4 measurement ID ("G-ABC123XYZ"), or "". */
export function gaMeasurementId(value: string | undefined): string {
  const v = (value ?? "").trim().toUpperCase();
  return /^G-[A-Z0-9]{4,20}$/.test(v) ? v : "";
}

/** The owner's tab icon when it is a safe small image, or "". */
export function siteFavicon(data: AppData): string {
  const f = data.settings.favicon ?? "";
  return /^data:image\/(png|webp|jpeg|svg\+xml|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$/.test(f) && f.length <= 40000 ? f : "";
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
