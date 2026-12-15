import { BRAND } from "./constants";
import { filesOf, hasCode, liveMode, makeLive, saveFiles } from "./custom-code";
import type { TemplateCategory } from "./themes";
import type { AppData, ProfileData } from "./types";

/**
 * Designer templates: complete one-file websites in public/designs/<id>.html, built from real photos in
 * public/designs/img (no drawn SVG artwork) with seven or more sections each.
 * Applying one copies its HTML into the user's Single File mode, so every word and colour can be edited.
 *
 * To add one: write public/designs/<id>.html (same placeholders as below), run
 * `node scripts/shoot-designs.mjs <id>` for its desktop and phone pictures, then list it here.
 */
export interface SiteDesign {
  id: string;
  name: string;
  category: TemplateCategory;
  /** Who it suits, e.g. "Filter coffee shop". */
  kind: string;
  description: string;
  features: string[];
  colors: string[];
  fonts: string;
  /** Sample names inside the page that are swapped for the user's own. */
  names: { sample: string; label: string }[];
}

const business = (sample: string) => [{ sample, label: "Business name" }];

export const DESIGNS: SiteDesign[] = [
  {
    id: "filter-coffee",
    name: "Degree Coffee",
    category: "food",
    kind: "Coffee shop or café",
    description: "A Kumbakonam filter coffee and tiffin house with a menu that changes through the day, a coffee story in photos and powder packs to order on WhatsApp.",
    features: ["Morning, noon and evening menu tabs", "Decoction steps in photos", "Coffee powder packs with prices", "Hours, map and WhatsApp order"],
    colors: ["#0f4a37", "#e2ad3b", "#ffffff"],
    fonts: "Rozha One",
    names: business("Degree Coffee House"),
  },
  {
    id: "kurinji-house",
    name: "Kurinji House",
    category: "local",
    kind: "Homestay or small hotel",
    description: "A three-room hill homestay near Kodaikanal with room prices, a month-by-month weather chart with season photos, and dates sent on WhatsApp.",
    features: ["Rooms with nightly prices", "Month-by-month weather chart", "Nearby places in photos", "Check dates on WhatsApp"],
    colors: ["#241b5c", "#8775c9", "#ffd9b8"],
    fonts: "Young Serif",
    names: business("Kurinji House"),
  },
  {
    id: "pattu-silks",
    name: "Pattu Silks",
    category: "shop",
    kind: "Saree or clothing shop",
    description: "A Kanchipuram silk saree shop with a photo shelf you can filter by type and colour, bridal packages, and a bag that sends the order on WhatsApp.",
    features: ["Saree shelf with type and colour filter", "Shopping bag with ₹ total", "Order sent as a WhatsApp message", "Bridal packages and shop gallery"],
    colors: ["#d3082f", "#d8a63c", "#3a1238"],
    fonts: "Laila",
    names: business("Pattu Silks"),
  },
  {
    id: "thoranam",
    name: "Thoranam",
    category: "events",
    kind: "Wedding invitation",
    description: "A Tamil wedding invitation with a live countdown over the mandap, the couple's story, ceremony timings with photos, directions and an RSVP on WhatsApp.",
    features: ["Live countdown to the muhurtham", "Ceremony timings with photos", "Venue directions and map link", "RSVP on WhatsApp"],
    colors: ["#a80f2d", "#f6b51e", "#1f7a3d"],
    fonts: "Tiro Tamil",
    names: [
      { sample: "Meera", label: "First name" },
      { sample: "Karthik", label: "Second name" },
    ],
  },
  {
    id: "kadal-kitchen",
    name: "Kadal Kitchen",
    category: "food",
    kind: "Restaurant or seafood",
    description: "A Rameswaram seafood kitchen with a live catch board, where guests choose fish and a cooking style and book a table on WhatsApp.",
    features: ["Today's catch with portions left", "Keep a fish with your cooking style", "Table booking on WhatsApp", "Signature dishes with photos"],
    colors: ["#9fe0ee", "#0b5c86", "#ff5c3e"],
    fonts: "Lilita One",
    names: business("Kadal Kitchen"),
  },
  {
    id: "rose-comb",
    name: "Rose and Comb",
    category: "beauty",
    kind: "Salon or beauty studio",
    description: "A calm hair salon where guests tap photo categories, tick services to see the total time and price, pick a day next week and book on WhatsApp.",
    features: ["Service picker with total time and price", "Day and time picker for next week", "Team intro with photos", "Booking request on WhatsApp"],
    colors: ["#e3a9b6", "#4d0f2a", "#c22f5d"],
    fonts: "Gilda Display",
    names: business("Rose and Comb"),
  },
  {
    id: "iron-yard",
    name: "Iron Yard",
    category: "beauty",
    kind: "Gym or fitness coach",
    description: "Loud orange-and-black gym site with giant type, photo programme cards, a plate calculator and a day-by-day class timetable that books on WhatsApp.",
    features: ["Plate calculator", "Day-by-day timetable with WhatsApp booking", "Membership price cards", "Free week button"],
    colors: ["#ff4a12", "#141210", "#f4f2ee"],
    fonts: "Anton",
    names: business("Iron Yard"),
  },
  {
    id: "pearl-dental",
    name: "Pearl Street",
    category: "local",
    kind: "Dental or medical clinic",
    description: "A friendly dental clinic where patients pick what is bothering them from photo cards to see the likely treatment, time and price, then request a slot on WhatsApp.",
    features: ["Photo picker: what is bothering you?", "Full price list, no hidden charges", "Appointment times for six days", "Request on WhatsApp"],
    colors: ["#c9f2ea", "#00667a", "#ff6f59"],
    fonts: "Red Hat Display",
    names: business("Pearl Street Dental"),
  },
  {
    id: "studio-mutram",
    name: "Studio Mutram",
    category: "business",
    kind: "Architect or interior studio",
    description: "Architecture studio site with a filterable photo gallery of houses, interiors and kitchens, and a photo timeline from first sketch to keys.",
    features: ["Project gallery with filters", "Photo lightbox", "Build timeline in photos", "Fees and FAQ"],
    colors: ["#8c3a20", "#f1efeb", "#56683d"],
    fonts: "Albert Sans",
    names: business("Studio Mutram"),
  },
  {
    id: "little-banyan",
    name: "Little Banyan",
    category: "education",
    kind: "Play school or classes",
    description: "A warm play school site for ages 2 to 6 with photo age groups, a tap-through school day, clear fees and visits planned on WhatsApp.",
    features: ["Four age groups with photos", "Tap-through school day", "Fees card with prices", "Plan a visit on WhatsApp"],
    colors: ["#8ad8f7", "#2f8a3a", "#ffd23f"],
    fonts: "Baloo 2",
    names: business("Little Banyan"),
  },
  {
    id: "nila-frames",
    name: "Nila Frames",
    category: "creative",
    kind: "Photographer",
    description: "A photographer's site with a film-strip contact sheet of real photos, a viewer that tells the story behind each shot, packages and a WhatsApp date check.",
    features: ["Film-strip gallery with filters", "Photo viewer with stories", "Packages and prices", "Check a date on WhatsApp"],
    colors: ["#ffffff", "#0d0d0d", "#f3a33a"],
    fonts: "Familjen Grotesk",
    names: business("Nila Frames"),
  },
  {
    id: "veranda-tapes",
    name: "Veranda Tapes",
    category: "creative",
    kind: "Band or musician",
    description: "A band site with a working music player made from real album-art photos, a show list with WhatsApp tickets, a photo wall and booking prices.",
    features: ["Music player with album art", "Shows with WhatsApp tickets", "Band members and photo wall", "Booking sets with prices"],
    colors: ["#ff9fb2", "#0c8f8f", "#ffe14d"],
    fonts: "Dela Gothic One",
    names: [{ sample: "The Veranda Tapes", label: "Band or artist name" }],
  },
  {
    id: "metro-resume",
    name: "Metro Résumé",
    category: "personal",
    kind: "Résumé or CV",
    description: "A résumé site with a portrait hero, a clickable career line where each stop opens photos and details, skills, projects with photos, and a clean print version.",
    features: ["Clickable career line", "Projects with photos", "Testimonials and awards", "Print-friendly résumé"],
    colors: ["#ffffff", "#0a4fd6", "#e6332a"],
    fonts: "Overpass",
    names: [{ sample: "Priya Raman", label: "Your name" }],
  },
];

export const getDesign = (id: string | null | undefined) => DESIGNS.find((d) => d.id === id);

export const designPage = (id: string) => `/designs/${id}.html`;
export const designShot = (id: string, device: "desktop" | "phone") => `/designs/shots/${id}-${device}.webp`;

/* ------------------------------------------------------------ use a design */

export interface DesignDetails {
  /** Same order as `design.names`. */
  names: string[];
  whatsapp: string;
  email: string;
}

const SAMPLE_PHONE = "+91 98765 43210";
const SAMPLE_DIGITS = "919876543210";
const SAMPLE_EMAIL = "hello@example.com";

/** Digits with country code; a plain 10 digit number is taken as Indian. */
export function whatsappDigits(input: string): string {
  const digits = input.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

function prettyPhone(digits: string): string {
  return digits.length === 12 && digits.startsWith("91") ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}` : `+${digits}`;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const MARKER = /<meta name="minisites-design" content="([\w-]+)">/;

/** The design's HTML with the user's details in it. Empty details keep the sample text. */
export function fillDesign(design: SiteDesign, html: string, details: DesignDetails): string {
  const digits = whatsappDigits(details.whatsapp);
  let out = html
    .replace('<meta name="robots" content="noindex">', `<meta name="minisites-design" content="${design.id}">`)
    // The page runs in a sandboxed frame without an address of its own, so pictures need full links.
    .replaceAll("/designs/", `${BRAND.url}/designs/`);
  // Two steps, so a new name that contains another sample name is not replaced again.
  design.names.forEach((n, i) => {
    if (details.names[i]?.trim()) out = out.replaceAll(n.sample, `\u0000${i}\u0000`);
  });
  design.names.forEach((_, i) => {
    out = out.replaceAll(`\u0000${i}\u0000`, () => escapeHtml(details.names[i].trim()));
  });
  if (digits) out = out.replaceAll(SAMPLE_PHONE, prettyPhone(digits)).replaceAll(SAMPLE_DIGITS, digits);
  if (details.email.trim()) out = out.replaceAll(SAMPLE_EMAIL, () => escapeHtml(details.email.trim()));
  return out;
}

export async function loadDesign(design: SiteDesign): Promise<string> {
  const res = await fetch(designPage(design.id));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** Put the HTML in Single File mode and show it to visitors. Other modes and the section website stay saved. */
export function applyDesignHtml(profile: ProfileData, html: string): ProfileData {
  const saved = saveFiles(profile, "single", { html, css: "", js: "" });
  return { ...makeLive(saved, "single"), buildMode: "custom", customEditing: "single" };
}

/** The design visitors see now, if the site runs on one. */
export function activeDesign(profile: ProfileData): SiteDesign | undefined {
  if (profile.buildMode !== "custom" || liveMode(profile) !== "single") return undefined;
  return getDesign(MARKER.exec(filesOf(profile, "single").html)?.[1]);
}

/** Using a design would overwrite code the user already has in Single File mode. */
export function replacesOwnCode(profile: ProfileData): boolean {
  return hasCode(filesOf(profile, "single"));
}

/** Contact details already on the user's site, without sample values. */
export function knownDetails(data: AppData): { whatsapp: string; email: string } {
  const sections = data.sections ?? [];
  const phones = [data.socials?.whatsapp, ...sections.flatMap((s) => [s.contactWhatsapp, s.phone])].map((v) =>
    whatsappDigits((v ?? "").replace(/\?.*$/, "")),
  );
  const digits = phones.find((d) => d.length >= 10 && d.length <= 15 && !/9876543210|0000000000/.test(d));
  const email = sections.map((s) => s.contactEmail?.trim()).find((e) => e && e.includes("@") && !/example\.|yourname|@email\./i.test(e));
  return { whatsapp: digits ? prettyPhone(digits) : "", email: email ?? "" };
}

/** Marker of the design a page started from, for build-time checks. */
export function designMarker(html: string): string | undefined {
  return MARKER.exec(html)?.[1];
}
