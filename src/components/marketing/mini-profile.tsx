import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  MapPin,
  MessageCircle,
  Play,
  ShoppingBag,
  Star,
} from "lucide-react";
import { BrandIcon } from "@/components/brand/brand-icon";
import { getTheme } from "@/lib/themes";
import type { SocialPlatform } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface MiniProfileData {
  name: string;
  handle: string;
  bio: string;
  initials: string;
  avatar: string;
  socials: SocialPlatform[];
  links: string[];
  productName?: string;
  productPrice?: string;
}

export const SAMPLE_PROFILES = {
  business: {
    name: "Meera's Bake House",
    handle: "meerabakes",
    bio: "Home bakery · Fresh cakes & truffle hampers",
    initials: "MB",
    avatar: "#ea580c",
    socials: ["instagram", "whatsapp", "facebook"],
    links: ["Order on WhatsApp", "Menu & Price List", "Customer Reviews"],
    productName: "Truffle Box",
    productPrice: "₹640",
  },
  developer: {
    name: "Arjun Menon",
    handle: "arjunbuilds",
    bio: "Product Engineer · React & AI apps",
    initials: "AM",
    avatar: "#4f46e5",
    socials: ["github", "linkedin", "x"],
    links: ["Case Studies", "Book Intro Call", "Download Résumé"],
    productName: "MVP Sprint",
    productPrice: "₹45K",
  },
  creator: {
    name: "Zara Khan",
    handle: "zaratravels",
    bio: "Filmmaker & LUT designer · Weekly reels",
    initials: "ZK",
    avatar: "#7c3aed",
    socials: ["instagram", "youtube", "telegram"],
    links: ["Watch Latest Film", "Travel Gear List", "Brand Collabs"],
    productName: "Cinema LUTs",
    productPrice: "₹799",
  },
} satisfies Record<string, MiniProfileData>;

export type CarouselLayoutKind =
  | "hero-store"
  | "bento-grid"
  | "editorial"
  | "gallery-feed"
  | "saas-metrics"
  | "menu-catalog"
  | "split-banner"
  | "creator-media"
  | "booking-pro"
  | "brutal-stack";

export interface ShowcaseSlide {
  id: string;
  layout: CarouselLayoutKind;
  layoutName: string;
  tag: string;
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  dark: boolean;
  brand: string;
  handle: string;
  role: string;
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: "s1",
    layout: "hero-store",
    layoutName: "Storefront Cover",
    tag: "Shop Layout",
    bg: "#ffffff",
    surface: "#f4f4f5",
    border: "#e4e4e7",
    text: "#09090b",
    muted: "#71717a",
    accent: "#4f46e5",
    dark: false,
    brand: "Meera's Bakehouse",
    handle: "/meerabakes",
    role: "Small-batch artisan cakes & hampers",
  },
  {
    id: "s2",
    layout: "bento-grid",
    layoutName: "Bento Studio",
    tag: "Pure Black",
    bg: "#000000",
    surface: "#0d0d10",
    border: "#27272a",
    text: "#fafafa",
    muted: "#a1a1aa",
    accent: "#6366f1",
    dark: true,
    brand: "Arjun Menon",
    handle: "/arjunbuilds",
    role: "Full-stack Product Engineer",
  },
  {
    id: "s3",
    layout: "editorial",
    layoutName: "Editorial Story",
    tag: "Minimal Light",
    bg: "#faf9f6",
    surface: "#ffffff",
    border: "#e5e2dc",
    text: "#18181b",
    muted: "#71717a",
    accent: "#18181b",
    dark: false,
    brand: "Kiran Atelier",
    handle: "/kiranwrites",
    role: "Author, Essayist & Brand Strategist",
  },
  {
    id: "s4",
    layout: "gallery-feed",
    layoutName: "Photo Gallery Grid",
    tag: "Pure Black",
    bg: "#000000",
    surface: "#111113",
    border: "#27272a",
    text: "#ffffff",
    muted: "#a1a1aa",
    accent: "#ec4899",
    dark: true,
    brand: "Zara Lens",
    handle: "/zaralens",
    role: "Editorial Portraits & Travel Stills",
  },
  {
    id: "s5",
    layout: "saas-metrics",
    layoutName: "Metrics & KPIs",
    tag: "Pure Black",
    bg: "#000000",
    surface: "#0f0f12",
    border: "#27272a",
    text: "#fafafa",
    muted: "#a1a1aa",
    accent: "#10b981",
    dark: true,
    brand: "Rohan Verma Fit",
    handle: "/rohanfit",
    role: "1:1 Strength Coaching & Habit Plans",
  },
  {
    id: "s6",
    layout: "menu-catalog",
    layoutName: "Menu & Price List",
    tag: "Clean Paper",
    bg: "#ffffff",
    surface: "#f8fafc",
    border: "#e2e8f0",
    text: "#0f172a",
    muted: "#64748b",
    accent: "#ea580c",
    dark: false,
    brand: "Roast & Crumb",
    handle: "/roastcrumb",
    role: "Specialty Coffee & Sourdough Bar",
  },
  {
    id: "s7",
    layout: "split-banner",
    layoutName: "Split Card Sheet",
    tag: "Pure Black",
    bg: "#000000",
    surface: "#111114",
    border: "#26262a",
    text: "#f8fafc",
    muted: "#a1a1aa",
    accent: "#0ea5e9",
    dark: true,
    brand: "Neha Dental Care",
    handle: "/nehadental",
    role: "Cosmetic Dentistry · Booking Open",
  },
  {
    id: "s8",
    layout: "creator-media",
    layoutName: "Creator Video Deck",
    tag: "Pure Black",
    bg: "#000000",
    surface: "#101014",
    border: "#27272a",
    text: "#fafafa",
    muted: "#a1a1aa",
    accent: "#ef4444",
    dark: true,
    brand: "Devika Beats",
    handle: "/devikabeats",
    role: "Producer · Sample Packs & Reels",
  },
  {
    id: "s9",
    layout: "booking-pro",
    layoutName: "Reviews & FAQ Site",
    tag: "Light Studio",
    bg: "#ffffff",
    surface: "#f4f4f5",
    border: "#e4e4e7",
    text: "#09090b",
    muted: "#71717a",
    accent: "#2563eb",
    dark: false,
    brand: "Siddharth Legal",
    handle: "/siddharthlaw",
    role: "Startup IP & Contract Advisory",
  },
  {
    id: "s10",
    layout: "brutal-stack",
    layoutName: "Brutalist Catalog",
    tag: "Solid Poster",
    bg: "#fef08a",
    surface: "#ffffff",
    border: "#09090b",
    text: "#09090b",
    muted: "#3f3f46",
    accent: "#09090b",
    dark: false,
    brand: "Pixel Craft Co",
    handle: "/pixelcraft",
    role: "Custom Merch, Stickers & Prints",
  },
];

/** Renders a distinct website layout inside a uniform sleek mobile phone frame. */
export function MobileLayoutCard({ slide }: { slide: ShowcaseSlide }) {
  const s = slide;
  return (
    <div
      role="img"
      aria-label={`${s.layoutName} website layout`}
      className="rounded-[2.1rem] border-[5px] border-zinc-900 bg-zinc-900 p-0.5 shadow-2xl shadow-black/50 ring-1 ring-white/10"
    >
      <div
        className="relative flex h-[20.5rem] w-full flex-col overflow-hidden rounded-[1.75rem] text-left"
        style={{ background: s.bg, color: s.text }}
      >
        {/* Top notch */}
        <span className="pointer-events-none absolute left-1/2 top-2 z-20 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black" />

        {s.layout === "hero-store" && (
          <>
            <div className="px-3.5 pb-3 pt-7 text-white" style={{ background: s.accent }}>
              <p className="text-[9px] font-semibold opacity-80">{s.handle}</p>
              <p className="font-display text-xs font-bold leading-tight">{s.brand}</p>
              <p className="mt-0.5 truncate text-[9px] opacity-85">{s.role}</p>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { n: "Truffle Box", p: "₹640" },
                  { n: "Gift Hamper", p: "₹990" },
                ].map((it) => (
                  <div
                    key={it.n}
                    className="rounded-xl border p-2"
                    style={{ background: s.surface, borderColor: s.border }}
                  >
                    <div
                      className="mb-1.5 flex h-9 items-center justify-center rounded-lg"
                      style={{ background: `${s.accent}18` }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" style={{ color: s.accent }} />
                    </div>
                    <p className="truncate text-[9px] font-semibold">{it.n}</p>
                    <p className="text-[9px] font-bold" style={{ color: s.accent }}>
                      {it.p}
                    </p>
                  </div>
                ))}
              </div>
              <div
                className="rounded-xl border p-2"
                style={{ background: s.surface, borderColor: s.border }}
              >
                <p className="text-[9px] font-semibold">Freshly baked daily</p>
                <p className="text-[8px]" style={{ color: s.muted }}>
                  Chennai · Same-day dispatch
                </p>
              </div>
              <div
                className="mt-auto flex items-center justify-center gap-1 rounded-xl py-2 text-[9px] font-bold text-white"
                style={{ background: s.accent }}
              >
                <MessageCircle className="h-3 w-3" /> Order on WhatsApp
              </div>
            </div>
          </>
        )}

        {s.layout === "bento-grid" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <div className="flex items-center gap-2">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[10px] font-bold text-white"
                style={{ background: s.accent }}
              >
                AM
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{s.brand}</p>
                <p className="truncate text-[9px]" style={{ color: s.muted }}>
                  {s.role}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div
                className="rounded-xl border p-2.5"
                style={{ background: s.surface, borderColor: s.border }}
              >
                <p className="font-display text-sm font-bold" style={{ color: s.accent }}>
                  24+
                </p>
                <p className="text-[8px]" style={{ color: s.muted }}>
                  Shipped Apps
                </p>
              </div>
              <div
                className="rounded-xl border p-2.5"
                style={{ background: s.surface, borderColor: s.border }}
              >
                <p className="font-display text-sm font-bold">Open</p>
                <p className="text-[8px]" style={{ color: s.muted }}>
                  Q2 Sprint
                </p>
              </div>
              <div
                className="col-span-2 rounded-xl border p-2.5"
                style={{ background: s.surface, borderColor: s.border }}
              >
                <p className="text-[9px] font-bold" style={{ color: s.accent }}>
                  STORY &amp; STACK
                </p>
                <p className="mt-0.5 line-clamp-2 text-[9px]" style={{ color: s.muted }}>
                  Next.js, Firebase &amp; high-conversion UI architecture.
                </p>
              </div>
            </div>
            <div
              className="mt-auto flex items-center justify-between rounded-xl px-3 py-2 text-[9px] font-semibold text-white"
              style={{ background: s.accent }}
            >
              <span>Book Intro Call</span>
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </div>
        )}

        {s.layout === "editorial" && (
          <div className="flex flex-1 flex-col p-3.5 pt-7 font-serif">
            <p className="text-center font-mono text-[8px] uppercase tracking-widest" style={{ color: s.muted }}>
              {s.handle}
            </p>
            <p className="mt-1 text-center text-sm font-bold tracking-tight">{s.brand}</p>
            <div className="mx-auto my-2 h-px w-10" style={{ background: s.border }} />
            <div
              className="rounded-lg border p-2.5 font-sans"
              style={{ background: s.surface, borderColor: s.border }}
            >
              <p className="text-[9px] font-semibold">Featured Essay</p>
              <p className="mt-1 text-[8px] leading-relaxed" style={{ color: s.muted }}>
                Notes on slow web craft, writing clearly, and building tiny useful products.
              </p>
            </div>
            <div className="mt-2.5 space-y-1.5 font-sans">
              {["Read Newsletter", "Published Books", "Consulting"].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between border-b py-1.5 text-[9px] font-medium"
                  style={{ borderColor: s.border }}
                >
                  <span>{item}</span>
                  <ChevronRight className="h-3 w-3 opacity-50" />
                </div>
              ))}
            </div>
          </div>
        )}

        {s.layout === "gallery-feed" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold">{s.brand}</p>
              <span
                className="rounded-full px-2 py-0.5 text-[8px] font-semibold text-white"
                style={{ background: s.accent }}
              >
                Portfolio
              </span>
            </div>
            <div
              className="h-20 w-full rounded-xl border p-2"
              style={{ background: `${s.accent}28`, borderColor: s.border }}
            >
              <span className="rounded bg-black/70 px-1.5 py-0.5 text-[8px] text-white">
                Ladakh Series
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[0.25, 0.45, 0.7].map((op, i) => (
                <div
                  key={i}
                  className="h-12 rounded-lg border"
                  style={{ background: s.accent, opacity: op, borderColor: s.border }}
                />
              ))}
            </div>
            <div
              className="mt-auto flex items-center justify-between rounded-xl border px-3 py-2 text-[9px] font-semibold"
              style={{ background: s.surface, borderColor: s.border }}
            >
              <span>Book Shoot</span>
              <ArrowUpRight className="h-3 w-3" style={{ color: s.accent }} />
            </div>
          </div>
        )}

        {s.layout === "saas-metrics" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <span
              className="w-fit rounded-full px-2 py-0.5 text-[8px] font-bold uppercase"
              style={{ background: `${s.accent}22`, color: s.accent }}
            >
              Results Proven
            </span>
            <p className="font-display text-xs font-bold">{s.brand}</p>
            <div className="grid grid-cols-3 gap-1">
              {[
                { v: "140+", l: "Clients" },
                { v: "4x", l: "Weekly" },
                { v: "4.9★", l: "Rating" },
              ].map((m) => (
                <div
                  key={m.l}
                  className="rounded-lg border p-1.5 text-center"
                  style={{ background: s.surface, borderColor: s.border }}
                >
                  <p className="text-[10px] font-bold" style={{ color: s.accent }}>
                    {m.v}
                  </p>
                  <p className="text-[7px]" style={{ color: s.muted }}>
                    {m.l}
                  </p>
                </div>
              ))}
            </div>
            <div
              className="rounded-xl border p-2"
              style={{ background: s.surface, borderColor: s.border }}
            >
              <div className="flex justify-between text-[9px] font-bold">
                <span>12-Week Program</span>
                <span style={{ color: s.accent }}>₹4,999</span>
              </div>
              <p className="mt-0.5 text-[8px]" style={{ color: s.muted }}>
                Custom meal + workout coaching
              </p>
            </div>
            <div
              className="mt-auto rounded-xl py-2 text-center text-[9px] font-bold text-white"
              style={{ background: s.accent }}
            >
              Apply Now
            </div>
          </div>
        )}

        {s.layout === "menu-catalog" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: s.border }}>
              <div>
                <p className="font-display text-xs font-bold">{s.brand}</p>
                <p className="text-[8px]" style={{ color: s.muted }}>
                  {s.role}
                </p>
              </div>
              <MapPin className="h-3.5 w-3.5" style={{ color: s.accent }} />
            </div>
            <p className="text-[8px] font-bold uppercase tracking-wider" style={{ color: s.accent }}>
              Today&apos;s Menu
            </p>
            {[
              { name: "Cold Brew Tonic", price: "₹210" },
              { name: "Garlic Sourdough Loaf", price: "₹340" },
              { name: "Cinnamon Brioche", price: "₹180" },
            ].map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between rounded-lg border px-2.5 py-2"
                style={{ background: s.surface, borderColor: s.border }}
              >
                <span className="text-[9px] font-semibold">{row.name}</span>
                <span className="text-[9px] font-bold" style={{ color: s.accent }}>
                  {row.price}
                </span>
              </div>
            ))}
            <div
              className="mt-auto rounded-lg py-1.5 text-center text-[9px] font-bold text-white"
              style={{ background: s.accent }}
            >
              Reserve Table
            </div>
          </div>
        )}

        {s.layout === "split-banner" && (
          <>
            <div className="px-3.5 pb-6 pt-7 text-white" style={{ background: s.accent }}>
              <p className="font-display text-xs font-bold">{s.brand}</p>
              <p className="text-[8px] opacity-90">{s.role}</p>
            </div>
            <div
              className="-mt-4 mx-2.5 flex flex-1 flex-col gap-2 rounded-t-2xl border p-3"
              style={{ background: s.surface, borderColor: s.border }}
            >
              <div className="flex items-center gap-1.5 text-[9px] font-semibold">
                <Calendar className="h-3 w-3" style={{ color: s.accent }} />
                Mon–Sat · 9am to 7pm
              </div>
              <div className="rounded-lg border p-2 text-[8px]" style={{ borderColor: s.border }}>
                <p className="font-semibold">Walk-ins &amp; appointments</p>
                <p style={{ color: s.muted }}>Instant WhatsApp slot confirmation</p>
              </div>
              <div className="rounded-lg border p-2 text-[8px]" style={{ borderColor: s.border }}>
                <p className="font-semibold">Google Maps Directions</p>
                <p style={{ color: s.muted }}>Indiranagar, Bengaluru</p>
              </div>
              <div
                className="mt-auto rounded-lg py-1.5 text-center text-[9px] font-bold text-white"
                style={{ background: s.accent }}
              >
                Book Visit
              </div>
            </div>
          </>
        )}

        {s.layout === "creator-media" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <div
              className="relative flex h-20 items-center justify-center rounded-xl border"
              style={{ background: s.surface, borderColor: s.border }}
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                style={{ background: s.accent }}
              >
                <Play className="h-3.5 w-3.5 fill-current" />
              </span>
              <span className="absolute bottom-1.5 left-2 text-[8px] font-semibold">
                New Ep · Studio Session
              </span>
            </div>
            <div>
              <p className="text-xs font-bold">{s.brand}</p>
              <p className="text-[8px]" style={{ color: s.muted }}>
                {s.role}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded-lg border p-2 text-[8px] font-semibold" style={{ background: s.surface, borderColor: s.border }}>
                Drum Kit Vol.3
              </div>
              <div className="rounded-lg border p-2 text-[8px] font-semibold" style={{ background: s.surface, borderColor: s.border }}>
                Tour Tickets
              </div>
            </div>
            <div className="mt-auto flex items-center justify-between border-t pt-2" style={{ borderColor: s.border }}>
              <span className="text-[8px]" style={{ color: s.muted }}>
                Social channels
              </span>
              <div className="flex gap-1">
                {(["youtube", "instagram", "whatsapp"] as SocialPlatform[]).map((sp) => (
                  <span
                    key={sp}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-white"
                    style={{ background: s.surface, border: `1px solid ${s.border}` }}
                  >
                    <BrandIcon name={sp} className="h-2.5 w-2.5" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {s.layout === "booking-pro" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <div className="flex items-center justify-between">
              <p className="font-display text-xs font-bold">{s.brand}</p>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <div
              className="rounded-xl border p-2"
              style={{ background: s.surface, borderColor: s.border }}
            >
              <div className="flex gap-0.5 text-amber-500">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-2.5 w-2.5 fill-current" />
                ))}
              </div>
              <p className="mt-1 text-[8px] leading-snug">
                &ldquo;Clear trademark filing in 48 hours without hidden retainers.&rdquo;
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between rounded-lg border px-2 py-1.5 text-[8px] font-medium" style={{ borderColor: s.border }}>
                <span>FAQ: Turnaround time?</span>
                <span>+</span>
              </div>
              <div className="flex justify-between rounded-lg border px-2 py-1.5 text-[8px] font-medium" style={{ borderColor: s.border }}>
                <span>FAQ: Fixed fee plans?</span>
                <span>+</span>
              </div>
            </div>
            <div
              className="mt-auto rounded-xl py-2 text-center text-[9px] font-bold text-white"
              style={{ background: s.accent }}
            >
              Schedule Consultation
            </div>
          </div>
        )}

        {s.layout === "brutal-stack" && (
          <div className="flex flex-1 flex-col gap-2 p-3 pt-7">
            <div
              className="border-2 border-zinc-950 bg-white p-2"
              style={{ boxShadow: "3px 3px 0 #09090b" }}
            >
              <p className="font-display text-xs font-black uppercase">{s.brand}</p>
              <p className="text-[8px] font-medium text-zinc-700">{s.role}</p>
            </div>
            {[
              "Holographic Sticker Set · ₹299",
              "Desk Mat Print · ₹899",
              "Custom Team Swag",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between border-2 border-zinc-950 bg-white px-2.5 py-1.5 text-[9px] font-bold"
                style={{ boxShadow: "2px 2px 0 #09090b" }}
              >
                <span className="truncate">{item}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" />
              </div>
            ))}
            <div
              className="mt-auto border-2 border-zinc-950 bg-zinc-950 py-1.5 text-center text-[9px] font-black uppercase text-white"
              style={{ boxShadow: "2px 2px 0 #09090b" }}
            >
              Shop Drop →
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface MiniProfileProps {
  profile: MiniProfileData;
  themeId: string;
  label: string;
  compact?: boolean;
  frame?: boolean;
  className?: string;
}

/** Static preview of a small website using a real built-in theme in a mobile frame. */
export function MiniProfile({
  profile,
  themeId,
  label,
  compact = false,
  frame = true,
  className,
}: MiniProfileProps) {
  const theme = getTheme(themeId);
  const radius =
    theme.shape === "pill" ? "9999px" : theme.shape === "rounded" ? (compact ? "8px" : "12px") : "4px";
  const shadow = theme.buttonShadow?.includes("4px 4px 0")
    ? `${compact ? 2 : 3}px ${compact ? 2 : 3}px 0 #111111`
    : theme.buttonShadow;
  const blur = theme.glass ? "blur(8px)" : undefined;
  const isCover = theme.layout === "cover";
  const isCard = theme.layout === "card";

  const content = (
    <>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-full font-bold text-white",
          compact ? "h-11 w-11 text-xs" : "h-16 w-16 text-lg",
          isCover && (compact ? "-mt-6" : "-mt-9")
        )}
        style={{ background: profile.avatar, boxShadow: theme.avatarRing }}
      >
        {profile.initials}
      </span>
      <span
        className={cn("mt-2.5 font-bold leading-tight", compact ? "text-xs" : "text-[15px]")}
        style={{ fontFamily: theme.headingFont || theme.font }}
      >
        {profile.name}
      </span>
      <span className={compact ? "text-[9px]" : "mt-0.5 text-[11px]"} style={{ color: theme.muted }}>
        /{profile.handle}
      </span>
      {!compact && <span className="mt-2 text-[11px] leading-snug opacity-85">{profile.bio}</span>}
      <span className={cn("flex gap-1.5", compact ? "mt-2" : "mt-3")}>
        {profile.socials.map((social) => (
          <span
            key={social}
            className={cn("flex items-center justify-center rounded-full", compact ? "h-5 w-5" : "h-7 w-7")}
            style={{ background: theme.buttonBg, color: theme.buttonText, border: theme.buttonBorder }}
          >
            <BrandIcon name={social} className={compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
          </span>
        ))}
      </span>
      <span className={cn("flex w-full flex-col", compact ? "mt-3 gap-1.5" : "mt-4 gap-2")}>
        {profile.links.map((link) => (
          <span
            key={link}
            className={cn(
              "flex items-center gap-1 truncate text-left font-semibold",
              compact ? "px-2 py-1.5 text-[9px]" : "px-3 py-2.5 text-[11px]"
            )}
            style={{
              background: theme.buttonBg,
              color: theme.buttonText,
              border: theme.buttonBorder.replace("2px", compact ? "1.5px" : "2px"),
              borderRadius: radius,
              boxShadow: shadow,
              backdropFilter: blur,
            }}
          >
            <span className="min-w-0 flex-1 truncate">{link}</span>
            <ArrowUpRight className={cn("shrink-0 opacity-50", compact ? "h-2.5 w-2.5" : "h-3 w-3")} />
          </span>
        ))}
      </span>
    </>
  );

  const page = (
    <div
      className={cn(
        "relative flex h-full flex-col items-center overflow-hidden text-center",
        frame ? "rounded-[1.8rem]" : "rounded-none",
        isCover ? "pb-5" : compact ? "px-3 pb-4 pt-8" : "px-4 pb-5 pt-10"
      )}
      style={{ background: theme.background, color: theme.text, fontFamily: theme.font }}
    >
      {theme.pattern && (
        <span
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: theme.pattern, backgroundSize: compact ? "10px 10px" : "14px 14px" }}
        />
      )}
      {frame && <span className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />}
      {isCover && (
        <span
          className={cn("relative block w-full shrink-0", compact ? "h-16" : "h-24")}
          style={{ background: theme.cover }}
        />
      )}
      {isCard ? (
        <span
          className={cn("relative flex w-full flex-col items-center", compact ? "px-2 pb-3 pt-3" : "px-3 pb-4 pt-5")}
          style={{
            background: theme.card,
            border: theme.cardBorder,
            borderRadius: compact ? "14px" : "20px",
            backdropFilter: "blur(10px)",
          }}
        >
          {content}
        </span>
      ) : (
        <span className={cn("relative flex w-full flex-col items-center", isCover && (compact ? "px-3" : "px-4"))}>
          {content}
        </span>
      )}
    </div>
  );

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        frame && "rounded-[2.25rem] border-[6px] border-zinc-900 bg-zinc-900 shadow-2xl shadow-black/40 ring-1 ring-white/10",
        className
      )}
    >
      {page}
    </div>
  );
}
