/**
 * Shared photo library in public/designs/img (free CC0 photos, WebP, ~1200 px wide).
 * Used by the designer templates, the section template samples, the builder's
 * starter pages and the marketing pages. Applied designs load them from
 * https://minisites.codelove.in/designs/img/..., so a new photo shows only after a push.
 */
export const photo = (name: string) => `/designs/img/${name}.webp`;

/** Desktop + phone screenshot of a CodeLove site (public/founder). */
export const founderShot = (id: string, phone = false) => `/founder/${id}${phone ? "-phone" : ""}.webp`;
