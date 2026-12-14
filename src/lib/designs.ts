import { BRAND } from "./constants";
import { filesOf, hasCode, liveMode, makeLive, saveFiles } from "./custom-code";
import type { TemplateCategory } from "./themes";
import type { AppData, ProfileData } from "./types";

/**
 * Designer templates: complete one-file websites in public/designs/<id>.html.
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
    description: "A brass tumbler pours coffee across a deep green first screen. The menu changes with the time of day.",
    features: ["Menu for morning, noon and evening", "Pouring coffee artwork", "WhatsApp order button", "Opening hours and address"],
    colors: ["#0f4a37", "#e2ad3b", "#ffffff"],
    fonts: "Rozha One",
    names: business("Degree Coffee House"),
  },
  {
    id: "kurinji-house",
    name: "Kurinji House",
    category: "local",
    kind: "Homestay or small hotel",
    description: "Violet hills at dawn with kurinji flowers in front. Guests pick a month to see the weather before they book.",
    features: ["Rooms with photos and prices", "Month by month weather chart", "Route in four steps", "Ask for dates on WhatsApp"],
    colors: ["#241b5c", "#8775c9", "#ffd9b8"],
    fonts: "Young Serif",
    names: business("Kurinji House"),
  },
  {
    id: "pattu-silks",
    name: "Pattu Silks",
    category: "shop",
    kind: "Saree or clothing shop",
    description: "A red first screen that melts into the photo, and a shelf of woven sarees drawn in code. Orders arrive on WhatsApp.",
    features: ["Product shelf with colour filter", "Shopping bag with total", "Order sent as a WhatsApp message", "Woven patterns, no product photos needed"],
    colors: ["#d3082f", "#d8a63c", "#3a1238"],
    fonts: "Laila",
    names: business("Pattu Silks"),
  },
  {
    id: "marigold",
    name: "Marigold",
    category: "creative",
    kind: "Freelancer or web designer",
    description: "A marigold yellow portfolio with a browser window that flips through your projects, and prices written up front.",
    features: ["Project viewer with a dock", "Three clear price cards", "Services with real screenshots", "WhatsApp and email buttons"],
    colors: ["#ffc22e", "#17130a", "#ffffff"],
    fonts: "Anek Latin",
    names: [{ sample: "Arun Selvam", label: "Your name" }],
  },
  {
    id: "thoranam",
    name: "Thoranam",
    category: "events",
    kind: "Wedding invitation",
    description: "Mango leaves and marigolds hang over a crimson invitation with a live countdown to the muhurtham.",
    features: ["Live countdown", "Ceremony timings", "Directions to the hall", "Reply on WhatsApp"],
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
    description: "A big drawn fish swims under the headline, and today's catch comes with prices and dishes.",
    features: ["Today's catch with prices", "Dishes with photos", "Hand drawn sea artwork", "Table booking on WhatsApp"],
    colors: ["#9fe0ee", "#0b5c86", "#ff5c3e"],
    fonts: "Lilita One",
    names: business("Kadal Kitchen"),
  },
  {
    id: "rose-comb",
    name: "Rose and Comb",
    category: "beauty",
    kind: "Salon or beauty studio",
    description: "Soft rose tones and one full photo. Clients tick services, see the total time and price, then pick a day.",
    features: ["Service picker with total", "Day picker for the next week", "Team introduction", "Booking sent on WhatsApp"],
    colors: ["#e3a9b6", "#4d0f2a", "#c22f5d"],
    fonts: "Gilda Display",
    names: business("Rose and Comb"),
  },
  {
    id: "iron-yard",
    name: "Iron Yard",
    category: "beauty",
    kind: "Gym or fitness coach",
    description: "Loud orange and black with giant letters. Visitors slide to a weight and the bar loads itself.",
    features: ["Plate calculator", "Class timetable by day", "Membership prices", "Free week button"],
    colors: ["#ff4a12", "#141210", "#f4f2ee"],
    fonts: "Anton",
    names: business("Iron Yard"),
  },
  {
    id: "pearl-dental",
    name: "Pearl Street",
    category: "local",
    kind: "Dental or medical clinic",
    description: "A big smile fills the first screen. Patients tap the tooth that hurts and read the likely fix and price.",
    features: ["Tap a tooth guide", "Full price list", "Appointment times for six days", "Request sent on WhatsApp"],
    colors: ["#c9f2ea", "#00667a", "#ff6f59"],
    fonts: "Red Hat Display",
    names: business("Pearl Street Dental"),
  },
  {
    id: "studio-mutram",
    name: "Studio Mutram",
    category: "business",
    kind: "Architect or interior studio",
    description: "Full width house photos, a drawn floor plan and an honest timeline from first sketch to the keys.",
    features: ["Project gallery", "Floor plan you can explore", "Timeline of the build", "Enquiry button"],
    colors: ["#8c3a20", "#f1efeb", "#56683d"],
    fonts: "Albert Sans",
    names: business("Studio Mutram"),
  },
  {
    id: "little-banyan",
    name: "Little Banyan",
    category: "education",
    kind: "Play school or classes",
    description: "A banyan tree with a swing and a goat. Parents follow the whole school day on a colourful clock.",
    features: ["Age groups", "School day on a clock", "Fees without hiding", "Plan a visit on WhatsApp"],
    colors: ["#8ad8f7", "#2f8a3a", "#ffd23f"],
    fonts: "Baloo 2",
    names: business("Little Banyan"),
  },
  {
    id: "nila-frames",
    name: "Nila Frames",
    category: "creative",
    kind: "Photographer",
    description: "A roll of film runs across the page. Pick a frame and it opens large, with the story behind it.",
    features: ["Film strip gallery", "Large photo viewer", "Packages and prices", "Check a date on WhatsApp"],
    colors: ["#ffffff", "#0d0d0d", "#f3a33a"],
    fonts: "Familjen Grotesk",
    names: business("Nila Frames"),
  },
  {
    id: "veranda-tapes",
    name: "Veranda Tapes",
    category: "creative",
    kind: "Band or musician",
    description: "A cassette that really plays. Press a song and the reels turn while a small tune runs in the browser.",
    features: ["Playable cassette", "Track list for both sides", "Show dates and tickets", "Booking contact"],
    colors: ["#ff9fb2", "#0c8f8f", "#ffe14d"],
    fonts: "Dela Gothic One",
    names: [{ sample: "The Veranda Tapes", label: "Band or artist name" }],
  },
  {
    id: "metro-resume",
    name: "Metro Résumé",
    category: "personal",
    kind: "Résumé or CV",
    description: "A career drawn as a metro map. Every job is a station, and each skill is a line that runs through it.",
    features: ["Career as a metro map", "Stations open job details", "Skills as coloured lines", "Print friendly"],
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
