"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Phone,
  Play,
  Quote,
  Send,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { BrandIcon } from "@/components/brand/brand-icon";
import { SOCIAL_PLATFORMS } from "@/lib/constants";
import { withProtocol } from "@/lib/utils";
import { photosLoading, useResolvedImages } from "@/lib/site-images";
import { CodeFrame, CustomCodePage, type CodeTheme } from "@/components/site/code-frame";
import { FolderSiteView } from "@/components/site/folder-site-view";
import { Select } from "@/components/ui/select";
import { SavedForm, type FormPalette } from "@/components/forms/form-view";
import { editingMode, filesOf, hasCode, liveMode } from "@/lib/custom-code";
import {
  categoryOf,
  fontKeyByFamily,
  fontStack,
  fontsUrl,
  getTheme,
  type DecoKind,
  type FontKey,
  type TemplateColors,
} from "@/lib/themes";
import type { AppData, BlockItem, LinkItem, MiniSiteSection, SectionTone, SectionType, SocialPlatform } from "@/lib/types";

/* ---------------------------------------------------------------- helpers */

const TYPE_LABEL: Record<SectionType, string> = {
  words: "About",
  products: "Services",
  gallery: "Gallery",
  hero_banner: "Offer",
  stats: "Highlights",
  testimonials: "Reviews",
  faq: "FAQ",
  cta_contact: "Contact",
  links: "Links",
  features: "Features",
  image_text: "About",
  pricing: "Pricing",
  team: "Team",
  steps: "How it works",
  logos: "Clients",
  location: "Visit us",
  video: "Video",
  cta_banner: "Get started",
  columns: "Details",
  quote: "Quote",
  enquiry: "Enquiry",
  form: "Contact",
  code: "Custom",
};

function mapEmbed(q: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
}

export function embedFor(url: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    if (u.hostname.includes("youtu.be")) return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (u.hostname.includes("spotify.com")) return `https://open.spotify.com/embed${u.pathname}`;
  } catch {
    // not a URL
  }
  return null;
}

function hostOf(url: string): string {
  try {
    return new URL(withProtocol(url)).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function hexLuma(color: string): number | null {
  const m = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function contrastOn(color: string): string {
  const l = hexLuma(color);
  return l !== null && l > 0.6 ? "#111111" : "#ffffff";
}

function urlFromCss(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const m = value.match(/url\(\s*['"]?(.*?)['"]?\s*\)/);
  return m?.[1] || undefined;
}

function whatsappHref(value: string): string {
  const v = value.trim();
  if (/^\+?\d[\d\s-]{6,}$/.test(v)) return `https://wa.me/${v.replace(/\D/g, "")}`;
  return withProtocol(v);
}

function headWeight(k: FontKey): number {
  if (k === "bebas" || k === "archivo" || k === "instrument" || k === "dmserif") return 400;
  if (k === "cormorant") return 600;
  return 700;
}

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E\")";

const FADE = "radial-gradient(85% 75% at 50% 35%, #000 35%, transparent 100%)";

function mix(color: string, pct: number) {
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`;
}

/** A border on all four sides, written per side. Elements switch between boxed and
 *  single-side borders when the template or layout changes, and React must never see
 *  the `border` shorthand mixed with `borderTop`/`borderLeft` on the same element. */
function edges(value: string): CSSProperties {
  return { borderTop: value, borderRight: value, borderBottom: value, borderLeft: value };
}

/** Background marks for a decoration kind, drawn with the given ink colour. */
function decoStyle(kind: DecoKind, ink: string): CSSProperties {
  switch (kind) {
    case "blobs":
      return {
        backgroundImage: `radial-gradient(38% 45% at 10% 15%, ${mix(ink, 30)}, transparent 70%), radial-gradient(34% 42% at 90% 25%, ${mix(ink, 22)}, transparent 70%), radial-gradient(42% 40% at 60% 105%, ${mix(ink, 18)}, transparent 70%)`,
      };
    case "grain":
      return { backgroundImage: NOISE, opacity: 0.1 };
    case "grid":
      return {
        backgroundImage: `linear-gradient(${mix(ink, 9)} 1px, transparent 1px), linear-gradient(90deg, ${mix(ink, 9)} 1px, transparent 1px)`,
        backgroundSize: "44px 44px",
        maskImage: FADE,
        WebkitMaskImage: FADE,
      };
    case "dots":
      return {
        backgroundImage: `radial-gradient(${mix(ink, 18)} 1.2px, transparent 1.7px)`,
        backgroundSize: "18px 18px",
        maskImage: FADE,
        WebkitMaskImage: FADE,
      };
    case "stripes":
      return { backgroundImage: `repeating-linear-gradient(-45deg, ${mix(ink, 7)} 0 14px, transparent 14px 28px)` };
    case "rings":
      return {
        backgroundImage: `repeating-radial-gradient(circle at 85% 30%, transparent 0 34px, ${mix(ink, 18)} 34px 35px)`,
        maskImage: FADE,
        WebkitMaskImage: FADE,
      };
    case "sun":
      return {
        backgroundImage: `radial-gradient(circle at 50% 112%, ${mix(ink, 34)} 0 24%, ${mix(ink, 14)} 24% 33%, ${mix(ink, 6)} 33% 42%, transparent 42%)`,
      };
    default:
      return {};
  }
}

/* -------------------------------------------------------------- component */

export interface SiteViewProps {
  data: AppData;
  /** Render with this template instead of data.themeId (template gallery). */
  templateId?: string;
  /** Inside a dashboard preview: no fixed/viewport sizing, media as placeholders. */
  preview?: boolean;
  /** Tiny gallery thumbnail: only the navigation and hero. */
  thumb?: boolean;
  /** Directory card: own code runs without dialogs or popups. */
  quiet?: boolean;
  /** Skip the per-template font stylesheet (the page already loads all fonts). */
  skipFonts?: boolean;
  onTrack?: (id: string) => void;
}

interface Cta {
  label: string;
  href: string;
  trackId?: string;
}

export function SiteView({ data: rawData, templateId, preview = false, thumb = false, quiet = false, skipFonts = false, onTrack }: SiteViewProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  /** Photos are stored as `fsimg://` references; swap them for the real images. */
  const data = useResolvedImages(rawData);
  const t = getTheme(templateId ?? data.themeId);
  const { profile, socials, settings } = data;
  const links = data.links ?? [];
  const cat = categoryOf(t);
  const dark = t.tag === "Dark";

  /* ---- colours, fonts, shapes */
  const customAccent = profile.accentColor?.trim();
  const c: TemplateColors = {
    ...t.colors,
    accent: customAccent || t.colors.accent,
    accentText: customAccent ? contrastOn(customAccent) : t.colors.accentText,
  };
  const heroInk = c.heroText ?? c.text;
  const fontOverride = fontKeyByFamily(profile.fontFamily);
  const bodyKey = fontOverride ?? t.font;
  const headKey = fontOverride ?? t.headingFont;
  const body = fontStack(bodyKey);
  const head = fontStack(headKey);
  const R = `${t.radius}px`;
  const BR = t.button === "pill" ? "999px" : t.button === "rounded" ? `${Math.max(8, Math.min(t.radius, 14))}px` : t.radius <= 2 ? "0px" : "4px";
  const brutal = t.surface === "brutal";
  const padded = t.surface === "card" || t.surface === "glass" || t.surface === "brutal" || t.surface === "band";

  const headStyle: CSSProperties = {
    fontFamily: head,
    fontWeight: headWeight(headKey),
    textTransform: t.upper ? "uppercase" : undefined,
    letterSpacing: headKey === "bebas" ? "0.01em" : t.upper ? "-0.01em" : "-0.02em",
  };

  const surface: CSSProperties = (() => {
    switch (t.surface) {
      case "card":
        return {
          background: c.surface,
          ...edges(`1px solid ${c.border}`),
          borderRadius: R,
          boxShadow: dark ? undefined : "0 1px 2px rgba(0,0,0,0.04), 0 14px 34px -24px rgba(0,0,0,0.25)",
        };
      case "glass":
        return {
          background: c.surface,
          ...edges(`1px solid ${c.border}`),
          borderRadius: R,
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        };
      case "brutal":
        return { background: c.surface, ...edges(`2px solid ${c.border}`), borderRadius: R, boxShadow: `5px 5px 0 ${c.border}` };
      case "band":
        return { background: c.surface, ...edges(`1px solid ${c.border}`), borderRadius: R };
      case "line":
        return { borderTop: `1px solid ${c.border}` };
      default:
        return {};
    }
  })();

  /** A framed box even for templates whose sections are unframed. */
  const boxed: CSSProperties = padded ? surface : { background: c.surface, ...edges(`1px solid ${c.border}`), borderRadius: R };

  const primaryBtn: CSSProperties = {
    background: c.accent,
    color: c.accentText,
    borderRadius: BR,
    border: brutal ? `2px solid ${c.border}` : `1px solid ${c.accent}`,
    boxShadow: brutal ? `3px 3px 0 ${c.border}` : undefined,
  };
  const ghostBtn = (ink: string): CSSProperties => ({
    color: ink,
    borderRadius: BR,
    border: brutal ? `2px solid ${ink}` : `1.5px solid ${mix(ink, 40)}`,
    background: "transparent",
  });
  const BTN_BODY = "items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5";
  const BTN = `inline-flex ${BTN_BODY}`;

  /* ---- content */
  const sections = (data.sections ?? []).filter((s) => s.enabled !== false);
  const heroSec = sections.find((s) => s.type === "hero_banner");
  const bodySections = sections.filter((s) => s !== heroSec);
  const contactSec = bodySections.find((s) => s.type === "cta_contact");
  const embeds = links.filter((l) => l.type !== "header" && embedFor(l.url));
  const listLinks = links.filter((l) => l.type === "header" || !embedFor(l.url));
  const realLinks = listLinks.filter((l) => l.type !== "header");
  const activeSocials = settings.showSocialIcons === false ? [] : SOCIAL_PLATFORMS.filter((s) => socials[s.key as SocialPlatform]);

  const brand = profile.displayName || profile.username || "Your Brand";
  const headline = heroSec?.heading || brand;
  const sub = heroSec?.body || profile.bio || "";
  const badge = heroSec?.badge || profile.location || cat.label;
  const heroImage = heroSec?.bannerImage || urlFromCss(profile.customBg);
  const initials =
    brand
      .split(/\s+/)
      .filter((w) => /^[\p{L}\p{N}]/u.test(w))
      .map((w) => w.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "M";

  const cta1: Cta | null = heroSec?.ctaUrl
    ? { label: heroSec.ctaLabel || "Learn more", href: heroSec.ctaUrl, trackId: heroSec.id }
    : realLinks[0]
      ? { label: realLinks[0].title, href: realLinks[0].url, trackId: realLinks[0].id }
      : null;
  const cta2: Cta | null = contactSec
    ? { label: contactSec.title || "Contact", href: `#sec-${contactSec.id}` }
    : realLinks.length > 1
      ? { label: cat.linksTitle, href: "#links" }
      : null;

  const shortLabel = (s: MiniSiteSection) => {
    const label = s.title?.trim() || TYPE_LABEL[s.type];
    return label.length > 18 ? TYPE_LABEL[s.type] : label;
  };
  /** A "links" block in the section list places the links there; otherwise they follow sectionsOrder. */
  const linksBlock = bodySections.find((s) => s.type === "links");
  const NAV_SKIP = new Set<SectionType>(["cta_contact", "cta_banner", "logos", "quote", "code"]);
  const navItems: Cta[] = linksBlock
    ? bodySections
        .filter((s) => !NAV_SKIP.has(s.type) && (s.type !== "links" || realLinks.length > 0))
        .slice(0, 5)
        .map((s) => (s.type === "links" ? { label: "Links", href: "#links" } : { label: shortLabel(s), href: `#sec-${s.id}` }))
    : [
        ...(realLinks.length ? [{ label: "Links", href: "#links" }] : []),
        ...bodySections
          .filter((s) => !NAV_SKIP.has(s.type))
          .slice(0, 4)
          .map((s) => ({ label: shortLabel(s), href: `#sec-${s.id}` })),
      ];
  if (!linksBlock && profile.sectionsOrder === "before_links" && navItems[0]?.href === "#links") navItems.push(navItems.shift()!);
  const navCta: Cta | null = contactSec ? { label: "Contact", href: `#sec-${contactSec.id}` } : cta1;

  /* ---- links & ids */
  const sid = (id: string) => (thumb ? undefined : id);
  /** Friendly anchors (#contact, #pricing…) point at the first section of a matching type. */
  const ANCHOR_TYPES: Record<string, SectionType[]> = {
    contact: ["form", "enquiry", "cta_contact", "location"],
    rsvp: ["form", "enquiry", "cta_contact"],
    book: ["form", "enquiry", "cta_contact"],
    pricing: ["pricing", "products"],
    plans: ["pricing"],
    shop: ["products"],
    products: ["products"],
    menu: ["products"],
    services: ["features", "products"],
    features: ["features"],
    work: ["gallery"],
    gallery: ["gallery"],
    about: ["image_text", "words"],
    reviews: ["testimonials"],
    faq: ["faq"],
    team: ["team"],
    location: ["location"],
    video: ["video"],
  };
  const resolveAnchor = (name: string): string => {
    const types = ANCHOR_TYPES[name.toLowerCase()];
    if (!types) return name;
    for (const ty of types) {
      const hit = bodySections.find((s) => s.type === ty);
      if (hit) return `sec-${hit.id}`;
    }
    return name;
  };
  const go = (href: string, trackId?: string) => {
    if (href.startsWith("#")) {
      return {
        href,
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          setMenuOpen(false);
          if (typeof document !== "undefined") {
            const name = href.slice(1);
            const el = document.getElementById(name) ?? document.getElementById(resolveAnchor(name));
            el?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        },
      };
    }
    return {
      href: withProtocol(href),
      target: settings.openLinksInNewTab ? "_blank" : undefined,
      rel: "noopener noreferrer",
      onClick: () => {
        if (trackId) onTrack?.(trackId);
      },
    };
  };

  /* ================================================================ parts */

  const wrap = t.hero === "resume" ? "mx-auto w-full max-w-4xl px-5 @3xl:px-10" : "mx-auto w-full max-w-6xl px-5 @3xl:px-10";

  const logo = (size = "h-9 w-9") =>
    profile.avatar ? (
      <img
        src={profile.avatar}
        alt=""
        className={`${size} shrink-0 object-cover`}
        style={{ borderRadius: t.radius <= 2 ? 2 : 999 }}
      />
    ) : (
      <span
        className={`${size} flex shrink-0 items-center justify-center text-sm font-bold`}
        style={{ background: c.accent, color: c.accentText, borderRadius: t.radius <= 2 ? 2 : 999, fontFamily: head }}
        aria-hidden
      >
        {initials.charAt(0)}
      </span>
    );

  const brandMark = (ink = c.text, big = false) => (
    <span className="flex min-w-0 items-center gap-2.5">
      {logo(big ? "h-11 w-11" : "h-9 w-9")}
      <span className={`truncate ${big ? "text-xl" : "text-base"}`} style={{ ...headStyle, color: ink }}>
        {brand}
      </span>
    </span>
  );

  const socialRow = (ink: string, cls = "") =>
    activeSocials.length ? (
      <div className={`flex flex-wrap items-center gap-2 ${cls}`}>
        {activeSocials.map((s) => (
          <a
            key={s.key}
            {...go(socials[s.key as SocialPlatform] as string, `social-${s.key}`)}
            aria-label={s.label}
            className="flex h-9 w-9 items-center justify-center transition-transform hover:-translate-y-0.5"
            style={{ border: `1px solid ${mix(ink, 28)}`, borderRadius: BR === "0px" ? 0 : 999, color: ink }}
          >
            <BrandIcon name={s.key as SocialPlatform} className="h-4 w-4" />
          </a>
        ))}
      </div>
    ) : null;

  const ctaButtons = (ink: string, center = false) =>
    cta1 || cta2 ? (
      <div className={`flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
        {cta1 && (
          <a {...go(cta1.href, cta1.trackId)} className={BTN} style={primaryBtn}>
            {cta1.label}
            <ArrowRight className="h-4 w-4" />
          </a>
        )}
        {cta2 && (
          <a {...go(cta2.href)} className={BTN} style={ghostBtn(ink)}>
            {cta2.label}
          </a>
        )}
      </div>
    ) : null;

  const chip = (text: string, ink: string, solid = false) => (
    <span
      className="inline-flex max-w-full items-center gap-1.5 truncate px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
      style={
        solid
          ? { background: c.accent, color: c.accentText, borderRadius: BR, border: brutal ? `2px solid ${c.border}` : undefined }
          : { border: `1px solid ${mix(ink, 30)}`, color: ink, borderRadius: BR }
      }
    >
      {text}
    </span>
  );

  /** Decorative picture used when no hero image was given. */
  const art = (cls: string, style?: CSSProperties) => (
    <div
      className={`@container relative overflow-hidden ${cls}`}
      style={{
        borderRadius: R,
        background: `linear-gradient(140deg, ${c.accent} 0%, color-mix(in srgb, ${c.accent} 45%, ${c.bg}) 100%)`,
        border: brutal ? `2px solid ${c.border}` : undefined,
        boxShadow: brutal ? `6px 6px 0 ${c.border}` : undefined,
        ...style,
      }}
    >
      <div className="absolute inset-0" style={decoStyle(t.deco === "none" || t.deco === "grain" ? "rings" : t.deco, c.accentText)} />
      <div className="absolute inset-0 flex items-center justify-center p-6">
        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt={brand}
            className="aspect-square w-[46%] max-w-[260px] rounded-full object-cover"
            style={{ boxShadow: `0 0 0 6px ${mix(c.accentText, 35)}` }}
          />
        ) : (
          <span style={{ ...headStyle, color: c.accentText, fontSize: "clamp(2.5rem, 26cqw, 9rem)", lineHeight: 1 }}>
            {initials}
          </span>
        )}
      </div>
      <div
        className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 px-3 py-2 text-xs font-semibold backdrop-blur-md"
        style={{ background: mix(c.accentText, 16), color: c.accentText, borderRadius: Math.min(t.radius, 14) }}
      >
        <span className="truncate">{brand}</span>
        {profile.location && (
          <span className="inline-flex shrink-0 items-center gap-1 opacity-90">
            <MapPin className="h-3 w-3" />
            {profile.location}
          </span>
        )}
      </div>
    </div>
  );

  const picture = (cls: string, style?: CSSProperties) =>
    heroImage ? (
      <div
        className={`relative overflow-hidden ${cls}`}
        style={{
          borderRadius: R,
          border: brutal ? `2px solid ${c.border}` : undefined,
          boxShadow: brutal ? `6px 6px 0 ${c.border}` : undefined,
          ...style,
        }}
      >
        <img src={heroImage} alt={brand} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    ) : (
      art(cls, style)
    );

  /** Background pattern of the hero. Next to a real photo, only the quiet textures (grain, grid, dots) stay. */
  const decoLayer = (ink: string) =>
    t.deco !== "none" && !(heroImage && ["blobs", "rings", "sun", "stripes"].includes(t.deco)) ? (
      <div className="pointer-events-none absolute inset-0" style={decoStyle(t.deco, ink)} aria-hidden />
    ) : null;

  const hazard =
    t.deco === "stripes" ? (
      <div
        className="h-3 w-full"
        style={{ backgroundImage: `repeating-linear-gradient(-45deg, ${c.accent} 0 14px, ${c.text} 14px 28px)` }}
        aria-hidden
      />
    ) : null;

  const h1Size = "text-[2.5rem] leading-[1.04] @3xl:text-6xl @5xl:text-7xl";

  /* ------------------------------------------------------------ nav */

  const mobileMenu = (ink: string, panelBg: string) =>
    menuOpen && !thumb ? (
      <div className="absolute inset-x-3 top-full z-40 mt-2 p-2 shadow-xl @3xl:hidden" style={{ background: panelBg, border: `1px solid ${c.border}`, borderRadius: Math.min(t.radius + 4, 20) }}>
        {navItems.map((n) => (
          <a key={n.href} {...go(n.href)} className="block px-4 py-3 text-sm font-semibold" style={{ color: ink }}>
            {n.label}
          </a>
        ))}
        {navCta && (
          <a {...go(navCta.href, navCta.trackId)} className={`${BTN} mt-1 w-full`} style={primaryBtn}>
            {navCta.label}
          </a>
        )}
      </div>
    ) : null;

  const menuButton = (ink: string) =>
    navItems.length ? (
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        className="flex h-10 w-10 cursor-pointer items-center justify-center @3xl:hidden"
        style={{ color: ink, border: `1px solid ${mix(ink, 25)}`, borderRadius: BR === "0px" ? 0 : 12 }}
      >
        {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
    ) : null;

  const navLinks = (ink: string, cls = "gap-7") => (
    <nav className={`hidden items-center text-sm font-medium @3xl:flex ${cls}`}>
      {navItems.map((n) => (
        <a key={n.href} {...go(n.href)} className="opacity-80 transition-opacity hover:opacity-100" style={{ color: ink }}>
          {n.label}
        </a>
      ))}
    </nav>
  );

  const navCtaBtn = (cls = "") =>
    navCta ? (
      <a {...go(navCta.href, navCta.trackId)} className={`${BTN_BODY} hidden px-4 py-2.5 @3xl:inline-flex ${cls}`} style={primaryBtn}>
        {navCta.label}
        <ArrowUpRight className="h-4 w-4" />
      </a>
    ) : null;

  const tickerItems = [badge, profile.website, ...realLinks.slice(0, 4).map((l) => l.title), brand].filter(Boolean) as string[];

  const marquee = (items: string[], style: CSSProperties, cls = "py-3 text-sm") => (
    <div className={`overflow-hidden whitespace-nowrap ${cls}`} style={style} aria-hidden>
      <div className={`inline-flex ${thumb ? "" : "site-marquee"}`}>
        {[0, 1].map((k) => (
          <span key={k} className="inline-flex items-center">
            {[...items, ...items].map((it, i) => (
              <span key={`${k}-${i}`} className="inline-flex items-center gap-6 px-3">
                <span>{it}</span>
                <span aria-hidden>✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );

  const renderNav = (overlay = false) => {
    const ink = overlay ? heroInk : c.text;
    const sticky = thumb || overlay ? "" : "sticky top-0";
    const barBg = overlay ? "transparent" : `color-mix(in srgb, ${c.bg} 88%, transparent)`;

    if (t.nav === "pill") {
      return (
        <div className={`${overlay ? "absolute inset-x-0 top-0" : sticky} z-30 px-3 pt-3`}>
          <div
            className="relative mx-auto flex max-w-5xl items-center justify-between gap-4 py-2 pl-3 pr-2"
            style={{
              background: overlay ? mix("#000000", 25) : c.surface,
              border: `1px solid ${overlay ? mix("#ffffff", 20) : c.border}`,
              borderRadius: 999,
              boxShadow: overlay ? undefined : "0 10px 30px -18px rgba(0,0,0,0.35)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            {brandMark(ink)}
            {navLinks(ink, "gap-6")}
            <div className="flex items-center gap-2">
              {navCtaBtn("rounded-full")}
              {menuButton(ink)}
            </div>
            {mobileMenu(c.text, c.bg)}
          </div>
        </div>
      );
    }

    if (t.nav === "center") {
      return (
        <header
          className={`${overlay ? "absolute inset-x-0 top-0" : sticky} z-30`}
          style={{ background: barBg, borderBottom: overlay ? undefined : `1px solid ${c.border}`, backdropFilter: overlay ? undefined : "blur(12px)" }}
        >
          <div className={`${wrap} relative flex items-center justify-between gap-4 py-4 @3xl:flex-col @3xl:gap-3 @3xl:py-5`}>
            <span className="@3xl:hidden">{brandMark(ink)}</span>
            <span className="hidden text-2xl @3xl:block" style={{ ...headStyle, color: ink }}>
              {brand}
            </span>
            {navLinks(ink, "gap-8 text-[13px] uppercase tracking-[0.16em]")}
            {menuButton(ink)}
            {mobileMenu(c.text, c.bg)}
          </div>
        </header>
      );
    }

    if (t.nav === "minimal") {
      return (
        <header className={`${overlay ? "absolute inset-x-0 top-0" : ""} z-30`}>
          <div className={`${wrap} relative flex items-center justify-between gap-4 py-6`}>
            <span className="truncate text-lg" style={{ ...headStyle, color: ink }}>
              {brand}
            </span>
            <div className="flex items-center gap-6">
              {navLinks(ink, "gap-6 text-[13px]")}
              {navCta && (
                <a {...go(navCta.href, navCta.trackId)} className="hidden items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline @3xl:inline-flex" style={{ color: ink }}>
                  {navCta.label} <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {menuButton(ink)}
            </div>
            {mobileMenu(c.text, c.bg)}
          </div>
        </header>
      );
    }

    // bar + ticker
    return (
      <div className={`${overlay ? "absolute inset-x-0 top-0" : sticky} z-30`}>
        {t.nav === "ticker" && marquee(tickerItems, { background: c.accent, color: c.accentText }, "py-2 text-xs font-semibold uppercase tracking-[0.18em]")}
        <header style={{ background: barBg, borderBottom: overlay ? undefined : `1px solid ${c.border}`, backdropFilter: overlay ? undefined : "blur(12px)", WebkitBackdropFilter: overlay ? undefined : "blur(12px)" }}>
          <div className={`${wrap} relative flex items-center justify-between gap-4 py-3.5`}>
            {brandMark(ink)}
            {navLinks(ink)}
            <div className="flex items-center gap-2">
              {navCtaBtn()}
              {menuButton(ink)}
            </div>
            {mobileMenu(c.text, c.bg)}
          </div>
        </header>
      </div>
    );
  };

  /* ------------------------------------------------------------ heroes */

  const heroBg: CSSProperties = { background: c.hero ?? c.bg, color: heroInk };

  const renderHero = (): ReactNode => {
    switch (t.hero) {
      case "split":
        return (
          <section className="relative overflow-hidden" style={heroBg}>
            {decoLayer(t.deco === "blobs" || t.deco === "rings" ? c.accent : heroInk)}
            <div className={`${wrap} relative grid grid-cols-1 items-center gap-10 py-14 @3xl:grid-cols-[1.1fr_1fr] @3xl:gap-14 @3xl:py-24`}>
              <div>
                {chip(badge, heroInk)}
                <h1 className={`mt-5 ${h1Size}`} style={{ ...headStyle, color: heroInk }}>
                  {headline}
                </h1>
                {sub && (
                  <p className="mt-5 max-w-xl text-base leading-relaxed opacity-80 @3xl:text-lg" style={{ color: heroInk }}>
                    {sub}
                  </p>
                )}
                <div className="mt-8">{ctaButtons(heroInk)}</div>
                {socialRow(heroInk, "mt-8")}
              </div>
              {picture("aspect-[4/3.6] w-full @3xl:aspect-[4/4.4]")}
            </div>
            {hazard}
          </section>
        );

      case "fullbleed": {
        const bottomLeft = t.heading === "numbered";
        return (
          <section className="relative flex min-h-[560px] overflow-hidden @3xl:min-h-[680px]" style={{ background: c.hero ?? c.bg, color: heroInk }}>
            {heroImage ? (
              <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0" style={decoStyle("blobs", c.accent)} />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: heroImage
                  ? "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.72) 100%)"
                  : "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.25) 100%)",
              }}
            />
            {renderNav(true)}
            <div className={`${wrap} relative flex w-full flex-col pb-14 pt-32 @3xl:pb-20 ${bottomLeft ? "items-start justify-end" : "items-center justify-center text-center"}`}>
              {chip(badge, heroInk)}
              <h1
                className={`mt-5 max-w-4xl text-[2.8rem] leading-[1.02] @3xl:text-7xl @5xl:text-[5.5rem] ${bottomLeft ? "" : "mx-auto"}`}
                style={{ ...headStyle, color: heroInk }}
              >
                {headline}
              </h1>
              {sub && (
                <p className={`mt-5 max-w-2xl text-base leading-relaxed opacity-85 @3xl:text-lg ${bottomLeft ? "" : "mx-auto"}`} style={{ color: heroInk }}>
                  {sub}
                </p>
              )}
              <div className="mt-8">{ctaButtons(heroInk, !bottomLeft)}</div>
            </div>
          </section>
        );
      }

      case "bigtype":
        return (
          <section className="relative overflow-hidden" style={heroBg}>
            {decoLayer(heroInk)}
            <div className={`${wrap} relative pb-12 pt-12 @3xl:pb-16 @3xl:pt-20`}>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] opacity-80">
                <span>{badge}</span>
                {profile.website && (
                  <>
                    <span aria-hidden>/</span>
                    <span className="normal-case tracking-normal">{profile.website}</span>
                  </>
                )}
              </div>
              <h1
                className="mt-6 break-words text-[2.5rem] leading-[0.95] @md:text-[3.1rem] @3xl:text-[7rem] @5xl:text-[8.5rem]"
                style={{ ...headStyle, color: heroInk }}
              >
                {headline}
              </h1>
              <div className="mt-10 grid grid-cols-1 gap-8 @3xl:grid-cols-[1fr_auto] @3xl:items-end">
                {sub ? (
                  <p className="max-w-xl text-base leading-relaxed opacity-80 @3xl:text-lg" style={{ color: heroInk }}>
                    {sub}
                  </p>
                ) : (
                  <span />
                )}
                {ctaButtons(heroInk)}
              </div>
              {heroImage && picture("mt-12 aspect-[16/9] w-full @3xl:aspect-[21/8]")}
            </div>
            {marquee(tickerItems, { background: c.accent, color: c.accentText, fontFamily: head, textTransform: t.upper ? "uppercase" : undefined }, "py-4 text-lg @3xl:text-2xl")}
          </section>
        );

      case "centered": {
        const showPicture = heroImage || (t.surface !== "plain" && t.surface !== "line");
        return (
          <section className="relative overflow-hidden" style={heroBg}>
            {decoLayer(t.deco === "grid" || t.deco === "dots" ? heroInk : c.accent)}
            <div className={`${wrap} relative pb-14 pt-14 text-center @3xl:pb-20 @3xl:pt-24`}>
              {!showPicture && profile.avatar && (
                <img src={profile.avatar} alt={brand} className="mx-auto mb-6 h-20 w-20 rounded-full object-cover" />
              )}
              {chip(badge, heroInk, t.surface === "card" || t.surface === "glass")}
              <h1 className={`mx-auto mt-6 max-w-4xl ${h1Size}`} style={{ ...headStyle, color: heroInk }}>
                {headline}
              </h1>
              {sub && (
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed opacity-80 @3xl:text-lg" style={{ color: heroInk }}>
                  {sub}
                </p>
              )}
              <div className="mt-8">{ctaButtons(heroInk, true)}</div>
              {showPicture && picture("mx-auto mt-14 aspect-[16/10] w-full max-w-5xl @3xl:aspect-[21/9]")}
            </div>
            {hazard}
          </section>
        );
      }

      case "magazine":
        return (
          <section className="relative" style={heroBg}>
            {decoLayer(heroInk)}
            <div className={`${wrap} relative pb-14 pt-6 @3xl:pb-20`}>
              <div
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ borderTop: `1px solid ${heroInk}`, borderBottom: `1px solid ${mix(heroInk, 35)}`, color: c.muted }}
              >
                <span>{profile.location || cat.label}</span>
                <span className="hidden @3xl:inline">{cat.label}</span>
                <span className="normal-case tracking-normal">{profile.website || (profile.username ? `/${profile.username}` : "")}</span>
              </div>
              <h1
                className="py-6 text-center text-[3.2rem] leading-[0.95] @3xl:py-8 @3xl:text-[6.5rem] @5xl:text-[8rem]"
                style={{ ...headStyle, color: heroInk, borderBottom: `4px double ${heroInk}` }}
              >
                {brand}
              </h1>
              <div className="mt-10 grid grid-cols-1 gap-10 @3xl:grid-cols-[1.15fr_1fr] @3xl:gap-14">
                <div>
                  {headline !== brand && (
                    <h2 className="text-3xl italic leading-tight @3xl:text-4xl" style={{ ...headStyle, color: heroInk }}>
                      {headline}
                    </h2>
                  )}
                  {sub && (
                    <p
                      className="mt-5 text-lg leading-relaxed first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.85]"
                      style={{ color: heroInk }}
                    >
                      {sub}
                    </p>
                  )}
                  <div className="mt-8">{ctaButtons(heroInk)}</div>
                  {socialRow(heroInk, "mt-8")}
                </div>
                <figure>
                  {picture("aspect-[4/4.6] w-full")}
                  <figcaption className="mt-3 text-xs italic" style={{ color: c.muted }}>
                    {brand}
                    {profile.location ? ` — ${profile.location}` : ""}
                  </figcaption>
                </figure>
              </div>
            </div>
          </section>
        );

      case "poster":
        return (
          <section className="px-3 pt-3 @3xl:px-6 @3xl:pt-6">
            <div
              className="relative overflow-hidden"
              style={{
                background: c.hero ?? c.surface,
                borderRadius: Math.min(t.radius * 1.6, 40),
                border: brutal ? `2px solid ${c.border}` : undefined,
                boxShadow: brutal ? `6px 6px 0 ${c.border}` : undefined,
              }}
            >
              {decoLayer(c.text)}
              <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-14 @3xl:grid-cols-[1.2fr_1fr] @3xl:px-12 @3xl:py-20">
                <div>
                  <span
                    className="inline-block -rotate-2 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em]"
                    style={{ background: c.accent, color: c.accentText, borderRadius: BR, border: brutal ? `2px solid ${c.border}` : undefined }}
                  >
                    {badge}
                  </span>
                  <h1 className={`mt-6 ${h1Size}`} style={{ ...headStyle, color: c.text }}>
                    <span style={{ background: `linear-gradient(transparent 62%, ${mix(c.accent, 45)} 62%)` }}>{headline}</span>
                  </h1>
                  {sub && (
                    <p className="mt-5 max-w-xl text-base font-medium leading-relaxed opacity-85 @3xl:text-lg" style={{ color: c.text }}>
                      {sub}
                    </p>
                  )}
                  <div className="mt-8">{ctaButtons(c.text)}</div>
                </div>
                <div className="relative mx-auto w-full max-w-[380px]">
                  {heroImage || profile.avatar ? (
                    <img
                      src={heroImage || profile.avatar}
                      alt={brand}
                      className="aspect-square w-full rounded-full object-cover"
                      style={{ border: `3px solid ${c.text}`, boxShadow: brutal ? `8px 8px 0 ${c.border}` : undefined }}
                    />
                  ) : (
                    <div
                      className="flex aspect-square w-full items-center justify-center rounded-full"
                      style={{ background: c.accent, border: `3px solid ${c.text}`, boxShadow: brutal ? `8px 8px 0 ${c.border}` : undefined }}
                    >
                      <span style={{ ...headStyle, color: c.accentText, fontSize: "clamp(3rem, 12cqw, 8rem)" }}>{initials}</span>
                    </div>
                  )}
                  {profile.location && (
                    <span
                      className="absolute -left-2 top-6 rotate-[-8deg] px-3 py-1.5 text-xs font-bold"
                      style={{ background: c.surface, color: c.text, border: `2px solid ${c.text}`, borderRadius: BR }}
                    >
                      📍 {profile.location}
                    </span>
                  )}
                  <span
                    className="absolute -right-1 bottom-8 rotate-[6deg] px-3 py-1.5 text-xs font-bold"
                    style={{ background: c.text, color: c.bg, borderRadius: BR }}
                  >
                    {cat.label}
                  </span>
                </div>
              </div>
            </div>
          </section>
        );

      case "bento": {
        const tile: CSSProperties = { ...surface, borderRadius: R };
        return (
          <section className="relative overflow-hidden" style={{ background: c.hero ?? c.bg }}>
            {decoLayer(c.accent)}
            <div className={`${wrap} relative grid grid-cols-2 gap-3 py-8 @3xl:grid-cols-4 @3xl:gap-4 @3xl:py-12`}>
              <div className="col-span-2 flex flex-col justify-between p-6 @3xl:row-span-2 @3xl:p-10" style={tile}>
                <div>
                  {chip(badge, c.text)}
                  <h1 className="mt-5 text-[2.3rem] leading-[1.04] @3xl:text-6xl" style={{ ...headStyle, color: c.text }}>
                    {headline}
                  </h1>
                  {sub && (
                    <p className="mt-4 max-w-lg text-base leading-relaxed" style={{ color: c.muted }}>
                      {sub}
                    </p>
                  )}
                </div>
                <div className="mt-8">{ctaButtons(c.text)}</div>
              </div>
              {picture("col-span-2 aspect-[16/10] @3xl:col-span-1 @3xl:row-span-2 @3xl:aspect-auto @3xl:min-h-[360px]")}
              <div className="flex flex-col justify-between p-5" style={{ ...tile, background: c.accent, color: c.accentText, ...(brutal ? {} : edges("none")) }}>
                <MapPin className="h-5 w-5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-80">Based in</p>
                  <p className="mt-1 text-lg leading-tight" style={headStyle}>
                    {profile.location || "Online"}
                  </p>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-4 p-5" style={tile}>
                <Globe className="h-5 w-5" style={{ color: c.accent }} />
                {activeSocials.length ? (
                  socialRow(c.text)
                ) : (
                  <p className="truncate text-sm font-semibold" style={{ color: c.text }}>
                    {profile.website || cat.label}
                  </p>
                )}
              </div>
            </div>
          </section>
        );
      }

      case "resume":
        return (
          <section style={heroBg}>
            <div className={`${wrap} pb-10 pt-12 @3xl:pt-16`}>
              <div className="flex flex-col gap-6 @3xl:flex-row @3xl:items-center">
                {profile.avatar && <img src={profile.avatar} alt={brand} className="h-24 w-24 shrink-0 rounded-full object-cover" />}
                <div className="min-w-0">
                  <h1 className="text-4xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: heroInk }}>
                    {brand}
                  </h1>
                  {(heroSec?.heading || badge) && (
                    <p className="mt-1 text-lg font-medium" style={{ color: c.accent }}>
                      {heroSec?.heading || badge}
                    </p>
                  )}
                </div>
              </div>
              {sub && (
                <p className="mt-6 max-w-2xl text-base leading-relaxed" style={{ color: c.muted }}>
                  {sub}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm" style={{ color: c.muted }}>
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> {profile.location}
                  </span>
                )}
                {profile.website && (
                  <a {...go(profile.website, "website")} className="inline-flex items-center gap-1.5 hover:underline">
                    <Globe className="h-4 w-4" /> {profile.website}
                  </a>
                )}
                {contactSec?.contactEmail && (
                  <a href={`mailto:${contactSec.contactEmail}`} className="inline-flex items-center gap-1.5 hover:underline">
                    <Mail className="h-4 w-4" /> {contactSec.contactEmail}
                  </a>
                )}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                {ctaButtons(heroInk)}
                {socialRow(heroInk)}
              </div>
            </div>
          </section>
        );

      case "ornament": {
        const orn = (
          <div className="mx-auto flex max-w-xs items-center gap-3" style={{ color: c.accent }} aria-hidden>
            <span className="h-px flex-1" style={{ background: mix(c.accent, 60) }} />
            <span className="text-sm">✦</span>
            <span className="h-px flex-1" style={{ background: mix(c.accent, 60) }} />
          </div>
        );
        return (
          <section className="relative overflow-hidden" style={heroBg}>
            {decoLayer(c.accent)}
            <div className={`${wrap} relative py-16 text-center @3xl:py-24`}>
              {heroImage ? (
                <div className="mx-auto mb-10 h-72 w-56 overflow-hidden @3xl:h-96 @3xl:w-72" style={{ borderRadius: "999px 999px 0 0", border: `1px solid ${mix(c.accent, 60)}`, padding: 8 }}>
                  <img src={heroImage} alt={brand} className="h-full w-full object-cover" style={{ borderRadius: "999px 999px 0 0" }} />
                </div>
              ) : profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={brand}
                  className="mx-auto mb-8 h-28 w-28 rounded-full object-cover"
                  style={{ boxShadow: `0 0 0 4px ${c.bg}, 0 0 0 5px ${c.accent}` }}
                />
              ) : null}
              <p className="text-xs font-semibold uppercase tracking-[0.35em]" style={{ color: c.accent }}>
                {badge}
              </p>
              <div className="mt-6">{orn}</div>
              <h1 className="mx-auto mt-6 max-w-4xl text-5xl italic leading-[1.02] @3xl:text-[5.5rem]" style={{ ...headStyle, color: heroInk }}>
                {headline}
              </h1>
              {sub && (
                <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed @3xl:text-lg" style={{ color: c.muted }}>
                  {sub}
                </p>
              )}
              <div className="mt-8">{orn}</div>
              <div className="mt-8">{ctaButtons(heroInk, true)}</div>
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  /* ------------------------------------------------------------ section heads */

  /** Running number of sections, for "(01)" labels and alternating bands. */
  const seq = { n: 0 };
  const sideHeads = t.hero === "resume";

  const sectionHead = (title: string, subtitle: string | undefined, eyebrowFallback: string) => {
    const n = String(seq.n).padStart(2, "0");
    if (sideHeads) return null;
    switch (t.heading) {
      case "numbered":
        return (
          <div className="mb-10 grid grid-cols-1 gap-3 pt-5 @3xl:grid-cols-[120px_1fr] @3xl:items-baseline" style={{ borderTop: `1px solid ${c.text}` }}>
            <span className="text-sm font-semibold tabular-nums" style={{ color: c.accent === c.text ? c.muted : c.accent }}>
              ({n})
            </span>
            <div>
              <h2 className="text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
                {title}
              </h2>
              {subtitle && (
                <p className="mt-3 max-w-2xl text-base" style={{ color: c.muted }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        );
      case "bar":
        return (
          <div className="mb-10">
            <span className="block h-1.5 w-14" style={{ background: c.accent, borderRadius: BR === "999px" ? 999 : 0 }} />
            <h2 className="mt-4 text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
              {title}
            </h2>
            {subtitle && (
              <p className="mt-3 max-w-2xl text-base" style={{ color: c.muted }}>
                {subtitle}
              </p>
            )}
          </div>
        );
      case "center":
        return (
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: c.accent }}>
              {subtitle && title !== eyebrowFallback ? eyebrowFallback : "✦"}
            </p>
            <h2 className="mx-auto mt-3 max-w-3xl text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
              {title}
            </h2>
            {subtitle && (
              <p className="mx-auto mt-3 max-w-2xl text-base" style={{ color: c.muted }}>
                {subtitle}
              </p>
            )}
          </div>
        );
      default: {
        const eyebrow = title.toLowerCase() === eyebrowFallback.toLowerCase() ? null : eyebrowFallback;
        return (
          <div className="mb-10">
            {eyebrow && (
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: c.accent }}>
                {eyebrow}
              </p>
            )}
            <h2 className="mt-2 text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
              {title}
            </h2>
            {subtitle && (
              <p className="mt-3 max-w-2xl text-base" style={{ color: c.muted }}>
                {subtitle}
              </p>
            )}
          </div>
        );
      }
    }
  };

  /** Background for one section: the user's choice, else the template's alternating band. */
  const toneBg = (tone: SectionTone | undefined): string | undefined => {
    if (tone === "soft") return c.band ?? `color-mix(in srgb, ${c.text} 4%, ${c.bg})`;
    if (tone === "tint") return `color-mix(in srgb, ${c.accent} ${dark ? 14 : 9}%, ${c.bg})`;
    return undefined;
  };

  const shell = (
    id: string,
    title: string,
    subtitle: string | undefined,
    eyebrow: string,
    children: ReactNode,
    opts?: { bare?: boolean; tone?: SectionTone },
  ) => {
    seq.n += 1;
    const chosen = toneBg(opts?.tone);
    const band = !chosen && t.surface === "band" && seq.n % 2 === 0;
    const bg = chosen ?? (band ? c.band : undefined);
    return (
      <section key={id} id={sid(id)} className="scroll-mt-20 py-14 @3xl:py-24" style={bg ? { background: bg } : undefined}>
        <div className={wrap}>
          {sideHeads ? (
            <div className="grid grid-cols-1 gap-4 pt-6 @3xl:grid-cols-[170px_1fr] @3xl:gap-10" style={{ borderTop: `1px solid ${c.border}` }}>
              <h2 className="text-sm font-bold uppercase tracking-[0.16em]" style={{ color: c.accent }}>
                {title}
              </h2>
              <div>
                {subtitle && (
                  <p className="mb-5 text-sm" style={{ color: c.muted }}>
                    {subtitle}
                  </p>
                )}
                {children}
              </div>
            </div>
          ) : (
            <>
              {!opts?.bare && sectionHead(title, subtitle, eyebrow)}
              {children}
            </>
          )}
        </div>
      </section>
    );
  };

  /* ------------------------------------------------------------ links */

  const linkIcon = (l: LinkItem, size = "h-10 w-10") => (
    <span
      className={`${size} flex shrink-0 items-center justify-center`}
      style={{ background: mix(c.accent, dark ? 22 : 12), color: c.accent, borderRadius: Math.min(t.radius, 12) }}
    >
      <Icon name={l.icon} className="h-[18px] w-[18px]" />
    </span>
  );

  const groupLabel = (l: LinkItem, cls = "") => (
    <p key={l.id} className={`col-span-full text-xs font-bold uppercase tracking-[0.2em] ${cls}`} style={{ color: c.muted }}>
      {l.title}
    </p>
  );

  /** Layout picked for a section in the builder, or null to let the template decide. */
  const pick = (s: MiniSiteSection | undefined, allowed: readonly string[]): string | null =>
    s?.layout && s.layout !== "auto" && allowed.includes(s.layout) ? s.layout : null;

  const renderLinks = (s?: MiniSiteSection) => {
    if (!realLinks.length) return null;
    let n = 0;
    let content: ReactNode;
    switch (pick(s, ["tiles", "rows", "chips", "buttons", "menu"]) ?? t.links) {
      case "rows":
        content = (
          <div style={{ borderBottom: `1px solid ${c.border}` }}>
            {listLinks.map((l) => {
              if (l.type === "header") return groupLabel(l, "pb-2 pt-8");
              n += 1;
              return (
                <a
                  key={l.id}
                  {...go(l.url, l.id)}
                  className="group flex items-center gap-5 py-5 @3xl:py-6"
                  style={{ borderTop: `1px solid ${c.border}`, color: c.text }}
                >
                  <span className="w-8 shrink-0 text-sm tabular-nums" style={{ color: c.muted }}>
                    {String(n).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xl transition-transform duration-300 group-hover:translate-x-1 @3xl:text-3xl" style={headStyle}>
                      {l.title}
                    </span>
                    <span className="mt-1 block truncate text-sm" style={{ color: c.muted }}>
                      {hostOf(l.url)}
                    </span>
                  </span>
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center transition-colors"
                    style={{ border: `1px solid ${c.border}`, borderRadius: BR === "0px" ? 0 : 999 }}
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </a>
              );
            })}
          </div>
        );
        break;
      case "chips":
        content = (
          <div className={`flex flex-wrap gap-3 ${t.heading === "center" ? "justify-center" : ""}`}>
            {listLinks.map((l) =>
              l.type === "header" ? (
                <p key={l.id} className="w-full pt-3 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: c.muted }}>
                  {l.title}
                </p>
              ) : (
                <a
                  key={l.id}
                  {...go(l.url, l.id)}
                  className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
                  style={{ ...boxed, borderRadius: BR, color: c.text }}
                >
                  <Icon name={l.icon} className="h-4 w-4" style={{ color: c.accent }} />
                  {l.title}
                </a>
              ),
            )}
          </div>
        );
        break;
      case "buttons":
        content = (
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
            {listLinks.map((l) => {
              if (l.type === "header") return groupLabel(l, "pt-4");
              n += 1;
              const first = n === 1;
              return (
                <a
                  key={l.id}
                  {...go(l.url, l.id)}
                  className="flex items-center justify-between gap-4 px-6 py-5 text-base font-semibold transition-transform hover:-translate-y-0.5"
                  style={
                    first
                      ? { ...primaryBtn, borderRadius: BR === "999px" ? 999 : BR }
                      : { ...boxed, borderRadius: BR === "999px" ? 999 : BR, color: c.text }
                  }
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon name={l.icon} className="h-5 w-5 shrink-0" />
                    <span className="truncate" style={t.upper ? { ...headStyle, fontSize: "1.25rem" } : undefined}>
                      {l.title}
                    </span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </a>
              );
            })}
          </div>
        );
        break;
      case "menu":
        content = (
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-x-14 @3xl:grid-cols-2">
            {listLinks.map((l) =>
              l.type === "header" ? (
                groupLabel(l, "pb-1 pt-6 text-center")
              ) : (
                <a key={l.id} {...go(l.url, l.id)} className="group flex items-baseline gap-3 py-4" style={{ color: c.text }}>
                  <Icon name={l.icon} className="h-4 w-4 shrink-0 translate-y-0.5" style={{ color: c.accent }} />
                  <span className="text-lg" style={{ fontFamily: head, fontWeight: headWeight(headKey) }}>
                    {l.title}
                  </span>
                  <span className="mb-1 flex-1 border-b border-dotted" style={{ borderColor: mix(c.text, 35) }} />
                  <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5" style={{ color: c.accent }} />
                </a>
              ),
            )}
          </div>
        );
        break;
      default:
        content = (
          <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
            {listLinks.map((l) =>
              l.type === "header" ? (
                groupLabel(l, "pt-4")
              ) : (
                <a key={l.id} {...go(l.url, l.id)} className="group relative flex flex-col gap-4 p-6 transition-transform hover:-translate-y-1" style={{ ...surface, color: c.text }}>
                  {linkIcon(l)}
                  <span>
                    <span className="block text-lg font-semibold leading-snug" style={{ fontFamily: head }}>
                      {l.title}
                    </span>
                    <span className="mt-1 block truncate text-sm" style={{ color: c.muted }}>
                      {hostOf(l.url)}
                    </span>
                  </span>
                  <ArrowUpRight className="absolute right-5 top-5 h-5 w-5 opacity-50 transition-opacity group-hover:opacity-100" />
                </a>
              ),
            )}
          </div>
        );
    }
    return shell("links", s?.title || cat.linksTitle, s?.subtitle, "Links", content, { tone: s?.tone });
  };

  /* ------------------------------------------------------------ sections */

  const priceTag = (price: string) => (
    <span className="shrink-0 text-base font-bold" style={{ color: c.accent === c.text ? c.text : c.accent, fontFamily: head }}>
      {price}
    </span>
  );

  const productImage = (src: string | undefined, name: string, cls: string) =>
    src ? (
      <div className={`relative overflow-hidden ${cls}`} style={{ background: mix(c.text, 6) }}>
        <img src={src} alt={name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
    ) : (
      <div className={`relative flex items-center justify-center overflow-hidden ${cls}`} style={{ background: mix(c.accent, dark ? 20 : 12) }}>
        <div className="absolute inset-0" style={decoStyle("dots", c.accent)} />
        <ShoppingBag className="relative h-8 w-8" style={{ color: c.accent }} />
      </div>
    );

  const productCta = (p: NonNullable<MiniSiteSection["products"]>[number], full = true) =>
    p.url ? (
      <a {...go(p.url, p.id)} className={`${BTN} ${full ? "mt-5 w-full" : ""} py-2.5`} style={primaryBtn}>
        {p.ctaLabel || "View"} <ArrowUpRight className="h-4 w-4" />
      </a>
    ) : null;

  const renderProducts = (s: MiniSiteSection) => {
    const items = s.products ?? [];
    if (!items.length) return null;
    let content: ReactNode;
    const mode = pick(s, ["cards", "menu", "list", "showcase"]) ?? t.products;
    if (mode === "menu") {
      content = (
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-14 gap-y-7 @3xl:grid-cols-2">
          {items.map((p) => (
            <div key={p.id} className="group">
              <div className="flex items-baseline gap-3">
                <h3 className="text-xl" style={{ ...headStyle, textTransform: undefined, color: c.text }}>
                  {p.name}
                </h3>
                {p.badge && (
                  <span className="shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: c.accent, color: c.accentText, borderRadius: BR }}>
                    {p.badge}
                  </span>
                )}
                <span className="mb-1 flex-1 border-b border-dotted" style={{ borderColor: mix(c.text, 35) }} />
                {p.price && priceTag(p.price)}
              </div>
              {p.description && (
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: c.muted }}>
                  {p.description}
                </p>
              )}
              {p.url && (
                <a {...go(p.url, p.id)} className="mt-2 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.14em]" style={{ color: c.accent }}>
                  {p.ctaLabel || "Order"} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      );
    } else if (mode === "list") {
      content = (
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <div key={p.id} className="group flex items-center gap-4 p-3 @3xl:gap-6 @3xl:p-4" style={padded ? surface : { borderBottom: `1px solid ${c.border}` }}>
              {productImage(p.image, p.name, "h-20 w-20 shrink-0 @3xl:h-24 @3xl:w-24")}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold leading-snug" style={{ color: c.text, fontFamily: head }}>
                    {p.name}
                  </h3>
                  {p.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: mix(c.accent, 16), color: c.accent === c.text ? c.text : c.accent, borderRadius: BR }}>
                      {p.badge}
                    </span>
                  )}
                </div>
                {p.description && (
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed" style={{ color: c.muted }}>
                    {p.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                {p.price && priceTag(p.price)}
                {p.url && (
                  <a {...go(p.url, p.id)} aria-label={p.ctaLabel || `Open ${p.name}`} className="flex h-10 w-10 items-center justify-center" style={{ ...primaryBtn, borderRadius: BR === "0px" ? 0 : 999 }}>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      );
    } else {
      const card = (p: (typeof items)[number], key: string) => (
        <div key={key} className="group flex flex-col overflow-hidden" style={padded ? surface : undefined}>
          {productImage(p.image, p.name, "aspect-[4/3] w-full")}
          <div className={`flex flex-1 flex-col ${padded ? "p-5" : "pt-4"}`}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold leading-snug" style={{ color: c.text, fontFamily: head }}>
                {p.name}
              </h3>
              {p.price && priceTag(p.price)}
            </div>
            {p.badge && (
              <span className="mt-2 w-fit px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: mix(c.accent, 16), color: c.accent === c.text ? c.text : c.accent, borderRadius: BR }}>
                {p.badge}
              </span>
            )}
            {p.description && (
              <p className="mt-2 text-sm leading-relaxed" style={{ color: c.muted }}>
                {p.description}
              </p>
            )}
            <div className="mt-auto">{productCta(p)}</div>
          </div>
        </div>
      );
      const cols = s.productCols === 1 ? "" : s.productCols === 2 ? "@lg:grid-cols-2" : "@lg:grid-cols-2 @4xl:grid-cols-3";
      if (mode === "showcase" && items.length > 0) {
        const [first, ...rest] = items;
        content = (
          <div className="flex flex-col gap-5">
            <div className="group grid grid-cols-1 overflow-hidden @3xl:grid-cols-[1.3fr_1fr]" style={padded ? surface : undefined}>
              {productImage(first.image, first.name, "aspect-[4/3] w-full @3xl:aspect-auto @3xl:min-h-[380px]")}
              <div className={`flex flex-col justify-center ${padded ? "p-7 @3xl:p-10" : "py-6 @3xl:pl-10"}`}>
                {first.badge && <div>{chip(first.badge, c.text, true)}</div>}
                <h3 className="mt-4 text-3xl leading-tight @3xl:text-4xl" style={{ ...headStyle, color: c.text }}>
                  {first.name}
                </h3>
                {first.description && (
                  <p className="mt-3 text-base leading-relaxed" style={{ color: c.muted }}>
                    {first.description}
                  </p>
                )}
                {first.price && <p className="mt-5 text-2xl font-bold" style={{ color: c.text, fontFamily: head }}>{first.price}</p>}
                {first.url && (
                  <div className="mt-6">
                    <a {...go(first.url, first.id)} className={BTN} style={primaryBtn}>
                      {first.ctaLabel || "View details"} <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                )}
              </div>
            </div>
            {rest.length > 0 && <div className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @4xl:grid-cols-3">{rest.map((p) => card(p, p.id))}</div>}
          </div>
        );
      } else {
        content = <div className={`grid grid-cols-1 gap-5 ${cols}`}>{items.map((p) => card(p, p.id))}</div>;
      }
    }
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.products, s.subtitle, TYPE_LABEL.products, content, { tone: s.tone });
  };

  const renderGallery = (s: MiniSiteSection) => {
    const imgs = s.images ?? [];
    if (!imgs.length) return null;
    const aspect = s.galleryAspect === "portrait" ? "aspect-[3/4]" : s.galleryAspect === "landscape" ? "aspect-video" : "aspect-square";
    const rad = { borderRadius: R };
    const caption = (txt?: string) =>
      txt ? (
        <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-3 pb-2.5 pt-8 text-xs font-medium text-white">
          {txt}
        </span>
      ) : null;
    let content: ReactNode;
    switch (pick(s, ["grid", "masonry", "strip", "mosaic"]) ?? t.gallery) {
      case "masonry":
        content = (
          <div className="columns-2 gap-3 @3xl:columns-3 @3xl:gap-4">
            {imgs.map((im) => (
              <figure key={im.id} className="relative mb-3 break-inside-avoid overflow-hidden @3xl:mb-4" style={rad}>
                <img src={im.url} alt={im.caption || s.title || "Gallery image"} className="block h-auto w-full" />
                {caption(im.caption)}
              </figure>
            ))}
          </div>
        );
        break;
      case "strip":
        content = (
          <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 @3xl:-mx-10 @3xl:px-10">
            {imgs.map((im) => (
              <figure key={im.id} className={`relative w-[72%] shrink-0 snap-start overflow-hidden @3xl:w-[38%] ${aspect}`} style={rad}>
                <img src={im.url} alt={im.caption || s.title || "Gallery image"} className="absolute inset-0 h-full w-full object-cover" />
                {caption(im.caption)}
              </figure>
            ))}
          </div>
        );
        break;
      case "mosaic":
        content = (
          <div className="grid auto-rows-[130px] grid-cols-2 gap-3 @3xl:auto-rows-[210px] @3xl:grid-cols-4 @3xl:gap-4">
            {imgs.map((im, i) => (
              <figure
                key={im.id}
                className={`relative overflow-hidden ${i === 0 ? "col-span-2 row-span-2" : imgs.length === 3 || (imgs.length === 4 && i === 3) ? "@3xl:col-span-2" : ""} ${imgs.length === 4 && i === 3 ? "col-span-2" : ""}`}
                style={rad}
              >
                <img src={im.url} alt={im.caption || s.title || "Gallery image"} className="absolute inset-0 h-full w-full object-cover" />
                {caption(im.caption)}
              </figure>
            ))}
          </div>
        );
        break;
      default:
        content = (
          <div className={`grid grid-cols-2 gap-3 @3xl:gap-4 ${imgs.length === 4 ? "@3xl:grid-cols-4" : "@3xl:grid-cols-3"}`}>
            {imgs.map((im) => (
              <figure key={im.id} className={`group relative overflow-hidden ${aspect}`} style={{ ...rad, border: brutal ? `2px solid ${c.border}` : undefined }}>
                <img src={im.url} alt={im.caption || s.title || "Gallery image"} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {caption(im.caption)}
              </figure>
            ))}
          </div>
        );
    }
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.gallery, s.subtitle, TYPE_LABEL.gallery, content, { tone: s.tone });
  };

  const renderWords = (s: MiniSiteSection) => {
    const title = s.heading || s.title || TYPE_LABEL.words;
    const lay = pick(s, ["split", "centered", "boxed"]);
    const center = lay === "centered" || (lay !== "split" && s.align === "center");
    const framed = lay === "boxed" ? true : lay ? false : padded;
    const bodyEl = (
      <>
        {s.body && (
          <p className={`whitespace-pre-line text-base leading-relaxed @3xl:text-lg ${center ? "mx-auto max-w-2xl" : ""}`} style={{ color: c.text, opacity: 0.88 }}>
            {s.body}
          </p>
        )}
        {s.quote && (
          <blockquote
            className={`mt-6 py-1 pl-5 text-lg italic leading-relaxed @3xl:text-xl ${center ? "mx-auto max-w-xl text-left" : ""}`}
            style={{ borderLeft: `3px solid ${c.accent}`, color: c.muted, fontFamily: head }}
          >
            {s.quote}
          </blockquote>
        )}
      </>
    );
    let content: ReactNode;
    if (sideHeads) {
      content = bodyEl;
    } else if (!framed && !center) {
      content = (
        <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[1fr_1.35fr] @3xl:gap-16">
          <div>
            {s.badge && <div className="mb-4">{chip(s.badge, c.text)}</div>}
            <h2 className="text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
              {title}
            </h2>
          </div>
          <div>{bodyEl}</div>
        </div>
      );
    } else {
      content = (
        <div className={`${framed ? "p-7 @3xl:p-12" : ""} ${center ? "text-center" : ""}`} style={framed ? boxed : undefined}>
          {s.badge && <div className="mb-4">{chip(s.badge, c.text, true)}</div>}
          <h2 className={`text-3xl leading-tight @3xl:text-5xl ${center ? "mx-auto max-w-3xl" : "max-w-3xl"}`} style={{ ...headStyle, color: c.text }}>
            {title}
          </h2>
          <div className="mt-5">{bodyEl}</div>
        </div>
      );
    }
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.words, undefined, TYPE_LABEL.words, content, { bare: true, tone: s.tone });
  };

  const renderStats = (s: MiniSiteSection) => {
    const stats = s.stats ?? [];
    if (!stats.length) return null;
    const cols = stats.length >= 4 ? "grid-cols-2 @3xl:grid-cols-4" : stats.length === 3 ? "grid-cols-1 @md:grid-cols-3" : stats.length === 2 ? "grid-cols-2" : "grid-cols-1";
    const lay = pick(s, ["boxes", "line"]);
    const content = (lay ? lay === "boxes" : padded) ? (
      <div className={`grid gap-4 ${cols}`}>
        {stats.map((st) => (
          <div key={st.id} className="p-6 @3xl:p-8" style={boxed}>
            <p className="text-4xl leading-none @3xl:text-6xl" style={{ ...headStyle, color: c.accent === c.text ? c.text : c.accent }}>
              {st.value}
            </p>
            <p className="mt-3 text-sm font-medium" style={{ color: c.muted }}>
              {st.label}
            </p>
          </div>
        ))}
      </div>
    ) : (
      <div className={`grid ${cols}`} style={{ borderTop: `1px solid ${c.border}`, borderBottom: `1px solid ${c.border}` }}>
        {stats.map((st, i) => (
          <div key={st.id} className="px-2 py-8 @3xl:px-8" style={{ borderLeft: i ? `1px solid ${c.border}` : undefined }}>
            <p className="text-5xl leading-none @3xl:text-7xl" style={{ ...headStyle, color: c.text }}>
              {st.value}
            </p>
            <p className="mt-3 text-sm uppercase tracking-[0.14em]" style={{ color: c.muted }}>
              {st.label}
            </p>
          </div>
        ))}
      </div>
    );
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.stats, s.subtitle, TYPE_LABEL.stats, content, { tone: s.tone });
  };

  const renderTestimonials = (s: MiniSiteSection) => {
    const items = s.testimonials ?? [];
    if (!items.length) return null;
    const lay = pick(s, ["cards", "big"]);
    const content = (lay ? lay === "cards" : padded) ? (
      <div className={`grid grid-cols-1 gap-4 @3xl:grid-cols-2 ${items.length >= 3 ? "@5xl:grid-cols-3" : ""}`}>
        {items.map((q) => (
          <figure key={q.id} className="flex flex-col p-7" style={boxed}>
            <Quote className="h-6 w-6" style={{ color: c.accent }} />
            <blockquote className="mt-4 flex-1 text-base leading-relaxed" style={{ color: c.text }}>
              &ldquo;{q.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-5 text-sm font-semibold" style={{ color: c.text }}>
              {q.author}
              {q.role && <span style={{ color: c.muted }}> · {q.role}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    ) : (
      <div className="flex flex-col gap-12">
        {items.map((q, i) => (
          <figure key={q.id} className={i === 0 ? "" : "@3xl:pl-24"}>
            <blockquote className={`${i === 0 ? "text-2xl @3xl:text-4xl" : "text-xl @3xl:text-2xl"} leading-snug`} style={{ fontFamily: head, color: c.text, fontStyle: "italic" }}>
              &ldquo;{q.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-sm font-semibold uppercase tracking-[0.14em]" style={{ color: c.muted }}>
              — {q.author}
              {q.role && `, ${q.role}`}
            </figcaption>
          </figure>
        ))}
      </div>
    );
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.testimonials, s.subtitle, TYPE_LABEL.testimonials, content, { tone: s.tone });
  };

  const renderFaq = (s: MiniSiteSection) => {
    const items = s.faqs ?? [];
    if (!items.length) return null;
    const lay = pick(s, ["boxed", "lines"]);
    const box = lay ? lay === "boxed" : padded;
    const content = (
      <div className={`flex flex-col ${box ? "gap-3" : ""} ${t.heading === "center" ? "mx-auto max-w-3xl" : "max-w-4xl"}`}>
        {items.map((f) => (
          <details key={f.id} className="group" style={box ? { ...boxed, padding: "1.1rem 1.4rem" } : { borderBottom: `1px solid ${c.border}`, padding: "1.25rem 0" }}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold @3xl:text-lg" style={{ color: c.text }}>
              {f.question}
              <ChevronDown className="h-5 w-5 shrink-0 opacity-60 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed @3xl:text-base" style={{ color: c.muted }}>
              {f.answer}
            </p>
          </details>
        ))}
      </div>
    );
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.faq, s.subtitle, TYPE_LABEL.faq, content, { tone: s.tone });
  };

  const renderContact = (s: MiniSiteSection) => {
    seq.n += 1;
    const id = `sec-${s.id}`;
    const onAccent = t.surface !== "line" && t.surface !== "plain";
    const bg = onAccent ? c.accent : c.band ?? c.surface;
    const ink = onAccent ? c.accentText : c.text;
    const inverted: CSSProperties = onAccent
      ? { background: c.accentText, color: c.accent, borderRadius: BR, border: brutal ? `2px solid ${c.border}` : undefined }
      : primaryBtn;
    return (
      <section key={id} id={sid(id)} className="scroll-mt-20 py-14 @3xl:py-20">
        <div className={wrap}>
          <div
            className="relative overflow-hidden px-6 py-12 text-center @3xl:px-16 @3xl:py-20"
            style={{
              background: bg,
              color: ink,
              borderRadius: Math.min(t.radius * 1.5, 36),
              border: brutal ? `2px solid ${c.border}` : !onAccent ? `1px solid ${c.border}` : undefined,
              boxShadow: brutal ? `6px 6px 0 ${c.border}` : undefined,
            }}
          >
            <div className="pointer-events-none absolute inset-0" style={decoStyle(t.deco === "none" || t.deco === "grain" ? "rings" : t.deco, ink)} aria-hidden />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.24em] opacity-80">{s.title || TYPE_LABEL.cta_contact}</p>
              <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-tight @3xl:text-6xl" style={{ ...headStyle, color: ink }}>
                {s.heading || s.title || "Let's work together"}
              </h2>
              {s.body && <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed opacity-85">{s.body}</p>}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {s.contactWhatsapp && (
                  <a {...go(whatsappHref(s.contactWhatsapp), `${s.id}-wa`)} className={BTN} style={inverted}>
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                )}
                {s.contactEmail && (
                  <a href={`mailto:${s.contactEmail}`} onClick={() => onTrack?.(`${s.id}-mail`)} className={BTN} style={ghostBtn(ink)}>
                    <Mail className="h-4 w-4" /> {s.contactEmail}
                  </a>
                )}
                {s.contactButtonUrl && (
                  <a {...go(s.contactButtonUrl, `${s.id}-btn`)} className={BTN} style={ghostBtn(ink)}>
                    {s.contactButtonLabel || "Open link"} <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderPromo = (s: MiniSiteSection) => {
    if (pick(s, ["overlay"])) return renderImageText({ ...s, layout: "overlay" });
    const content = (
      <div className="grid grid-cols-1 overflow-hidden @3xl:grid-cols-2" style={padded ? surface : { ...edges(`1px solid ${c.border}`), borderRadius: R }}>
        {s.bannerImage ? (
          <div className="relative aspect-[16/10] @3xl:aspect-auto @3xl:min-h-[300px]">
            <img src={s.bannerImage} alt={s.heading || s.title || "Banner"} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        ) : (
          art("aspect-[16/10] @3xl:aspect-auto @3xl:min-h-[300px]", { borderRadius: 0, border: "none", boxShadow: "none" })
        )}
        <div className="flex flex-col justify-center p-7 @3xl:p-12">
          {s.badge && <div>{chip(s.badge, c.text, true)}</div>}
          <h3 className="mt-4 text-3xl leading-tight @3xl:text-4xl" style={{ ...headStyle, color: c.text }}>
            {s.heading || s.title}
          </h3>
          {s.body && (
            <p className="mt-3 text-base leading-relaxed" style={{ color: c.muted }}>
              {s.body}
            </p>
          )}
          {s.ctaUrl && (
            <div className="mt-6">
              <a {...go(s.ctaUrl, s.id)} className={BTN} style={primaryBtn}>
                {s.ctaLabel || "Learn more"} <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    );
    return shell(`sec-${s.id}`, s.title || TYPE_LABEL.hero_banner, undefined, TYPE_LABEL.hero_banner, content, { bare: true, tone: s.tone });
  };

  /* ------------------------------------------------------------ builder blocks */

  const accentInk = c.accent === c.text ? c.text : c.accent;
  const softBox: CSSProperties = boxed;
  const iconTile = (name: string | undefined, size = "h-11 w-11") => (
    <span
      className={`${size} flex shrink-0 items-center justify-center`}
      style={{ background: mix(c.accent, dark ? 22 : 12), color: accentInk, borderRadius: Math.min(t.radius, 14) }}
      aria-hidden
    >
      <Icon name={name || "Sparkles"} className="h-5 w-5" />
    </span>
  );
  const itemsOf = (s: MiniSiteSection) => (s.items ?? []).filter((it) => it.title?.trim() || it.image || it.value);
  const h3 = (text: string, cls = "text-lg") => (
    <h3 className={`${cls} font-semibold leading-snug`} style={{ color: c.text, fontFamily: head }}>
      {text}
    </h3>
  );
  const para = (text: string | undefined, cls = "mt-2 text-sm") =>
    text ? (
      <p className={`${cls} whitespace-pre-line leading-relaxed`} style={{ color: c.muted }}>
        {text}
      </p>
    ) : null;
  const ctaLink = (label: string | undefined, url: string | undefined, trackId: string, ghost = false) =>
    url ? (
      <a {...go(url, trackId)} className={BTN} style={ghost ? ghostBtn(c.text) : primaryBtn}>
        {label || "Learn more"} <ArrowRight className="h-4 w-4" />
      </a>
    ) : null;
  const blockHeading = (s: MiniSiteSection, cls = "") => (
    <div className={cls}>
      {s.badge && <div className="mb-4">{chip(s.badge, c.text, true)}</div>}
      <h2 className="text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
        {s.heading || s.title}
      </h2>
      {para(s.body, "mt-4 text-base @3xl:text-lg")}
    </div>
  );
  const photo = (src: string | undefined, alt: string, cls: string) =>
    src ? (
      <div className={`relative overflow-hidden ${cls}`} style={{ borderRadius: R, border: brutal ? `2px solid ${c.border}` : undefined, boxShadow: brutal ? `6px 6px 0 ${c.border}` : undefined }}>
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    ) : (
      art(cls)
    );
  const sec = (s: MiniSiteSection, content: ReactNode, bare = false) =>
    shell(`sec-${s.id}`, s.title || TYPE_LABEL[s.type], s.type === "quote" ? undefined : s.subtitle, TYPE_LABEL[s.type], content, { bare, tone: s.tone });

  const renderFeatures = (s: MiniSiteSection) => {
    const items = itemsOf(s);
    if (!items.length) return null;
    const lay = pick(s, ["grid", "list", "split", "numbered"]) ?? "grid";
    if (lay === "split") {
      return sec(
        s,
        <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-[0.85fr_1.15fr] @3xl:gap-16">
          <div className="@3xl:sticky @3xl:top-24 @3xl:self-start">
            {s.badge && <div className="mb-4">{chip(s.badge, c.text, true)}</div>}
            <h2 className="text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
              {s.title}
            </h2>
            {para(s.subtitle, "mt-4 text-base")}
            {s.ctaUrl && <div className="mt-7">{ctaLink(s.ctaLabel, s.ctaUrl, s.id)}</div>}
          </div>
          <div className="flex flex-col">
            {items.map((it, i) => (
              <div key={it.id} className="flex gap-5 py-6" style={{ borderTop: i ? `1px solid ${c.border}` : undefined }}>
                {iconTile(it.icon)}
                <div className="min-w-0">
                  {h3(it.title)}
                  {para(it.text)}
                </div>
              </div>
            ))}
          </div>
        </div>,
        true,
      );
    }
    let content: ReactNode;
    if (lay === "list") {
      content = (
        <div className="grid grid-cols-1 gap-x-12 gap-y-9 @3xl:grid-cols-2">
          {items.map((it) => (
            <div key={it.id} className="flex gap-5">
              {iconTile(it.icon)}
              <div className="min-w-0">
                {h3(it.title)}
                {para(it.text)}
              </div>
            </div>
          ))}
        </div>
      );
    } else if (lay === "numbered") {
      content = (
        <div className={`grid grid-cols-1 gap-x-8 gap-y-10 @lg:grid-cols-2 ${items.length >= 4 ? "@4xl:grid-cols-4" : "@4xl:grid-cols-3"}`}>
          {items.map((it, i) => (
            <div key={it.id} className="pt-5" style={{ borderTop: `2px solid ${c.accent}` }}>
              <span className="text-sm font-bold tabular-nums" style={{ color: accentInk }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="mt-3">{h3(it.title, "text-xl")}</div>
              {para(it.text)}
            </div>
          ))}
        </div>
      );
    } else {
      content = (
        <div className={`grid grid-cols-1 gap-4 @lg:grid-cols-2 ${items.length === 4 ? "@5xl:grid-cols-4" : "@4xl:grid-cols-3"}`}>
          {items.map((it) => (
            <div key={it.id} className="flex flex-col p-6 @3xl:p-7" style={softBox}>
              {iconTile(it.icon)}
              <div className="mt-5">{h3(it.title)}</div>
              {para(it.text)}
            </div>
          ))}
        </div>
      );
    }
    return sec(s, content);
  };

  const renderImageText = (s: MiniSiteSection) => {
    const lay = pick(s, ["image-left", "image-right", "overlay", "stacked"]) ?? "image-left";
    const img = s.bannerImage;
    const alt = s.heading || s.title || brand;
    if (lay === "overlay") {
      return sec(
        s,
        <div className="relative isolate flex min-h-[420px] items-end overflow-hidden @3xl:min-h-[520px]" style={{ borderRadius: R, background: c.accent }}>
          {img ? (
            <img src={img} alt={alt} className="absolute inset-0 -z-10 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 -z-10" style={decoStyle(t.deco === "none" || t.deco === "grain" ? "rings" : t.deco, c.accentText)} />
          )}
          <div className="absolute inset-0 -z-10" style={{ background: img ? "linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.15) 70%)" : undefined }} />
          <div className="max-w-2xl p-7 @3xl:p-14" style={{ color: img ? "#fff" : c.accentText }}>
            {s.badge && (
              <span className="inline-flex px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ border: "1px solid currentColor", borderRadius: BR }}>
                {s.badge}
              </span>
            )}
            <h2 className="mt-4 text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: "inherit" }}>
              {s.heading || s.title}
            </h2>
            {s.body && <p className="mt-4 whitespace-pre-line text-base leading-relaxed opacity-90 @3xl:text-lg">{s.body}</p>}
            {s.ctaUrl && (
              <a {...go(s.ctaUrl, s.id)} className={`${BTN} mt-7`} style={{ background: "#fff", color: "#111", borderRadius: BR }}>
                {s.ctaLabel || "Learn more"} <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>,
        true,
      );
    }
    const text = (
      <div>
        {blockHeading(s)}
        {s.quote && (
          <blockquote className="mt-6 py-1 pl-5 text-lg italic leading-relaxed" style={{ borderLeft: `3px solid ${c.accent}`, color: c.muted, fontFamily: head }}>
            {s.quote}
          </blockquote>
        )}
        {(s.ctaUrl || s.contactButtonUrl) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {ctaLink(s.ctaLabel, s.ctaUrl, s.id)}
            {ctaLink(s.contactButtonLabel, s.contactButtonUrl, `${s.id}-2`, true)}
          </div>
        )}
      </div>
    );
    if (lay === "stacked") {
      return sec(
        s,
        <div>
          {photo(img, alt, "aspect-[4/3] w-full @3xl:aspect-[21/9]")}
          <div className="mt-10">{text}</div>
        </div>,
        true,
      );
    }
    return sec(
      s,
      <div className="grid grid-cols-1 items-center gap-10 @3xl:grid-cols-2 @3xl:gap-16">
        <div className={lay === "image-right" ? "@3xl:order-2" : ""}>{photo(img, alt, "aspect-[4/3] w-full")}</div>
        {text}
      </div>,
      true,
    );
  };

  const renderPricing = (s: MiniSiteSection) => {
    const items = itemsOf(s);
    if (!items.length) return null;
    const lay = pick(s, ["cards", "rows"]) ?? "cards";
    const feats = (txt?: string) =>
      (txt ?? "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
    if (lay === "rows") {
      return sec(
        s,
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <div key={p.id} className="flex flex-col gap-4 p-5 @3xl:flex-row @3xl:items-center @3xl:gap-8 @3xl:p-6" style={p.highlight ? { ...softBox, ...edges(`2px solid ${c.accent}`) } : softBox}>
              <div className="min-w-0 @3xl:w-56 @3xl:shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  {h3(p.title, "text-xl")}
                  {p.highlight && chip("Popular", c.text, true)}
                </div>
                <p className="mt-1 text-2xl font-bold" style={{ color: c.text, fontFamily: head }}>
                  {p.value}
                  {p.meta && <span className="ml-1 text-sm font-medium" style={{ color: c.muted }}>{p.meta}</span>}
                </p>
              </div>
              <ul className="flex flex-1 flex-wrap gap-x-5 gap-y-1.5 text-sm" style={{ color: c.muted }}>
                {feats(p.text).map((f, fi) => (
                  <li key={fi} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 shrink-0" style={{ color: accentInk }} /> {f}
                  </li>
                ))}
              </ul>
              {p.url && (
                <a {...go(p.url, p.id)} className={`${BTN} shrink-0`} style={p.highlight ? primaryBtn : ghostBtn(c.text)}>
                  {p.cta || "Choose"} <ArrowRight className="h-4 w-4" />
                </a>
              )}
            </div>
          ))}
        </div>,
      );
    }
    const cols = items.length === 1 ? "mx-auto max-w-md" : items.length === 2 ? "mx-auto max-w-4xl @2xl:grid-cols-2" : `@2xl:grid-cols-2 ${items.length === 4 ? "@5xl:grid-cols-4" : "@4xl:grid-cols-3"}`;
    return sec(
      s,
      <div className={`grid grid-cols-1 items-stretch gap-5 ${cols}`}>
        {items.map((p) => (
          <div
            key={p.id}
            className="relative flex flex-col p-7"
            style={p.highlight ? { ...softBox, ...edges(`2px solid ${c.accent}`), background: `color-mix(in srgb, ${c.accent} ${dark ? 12 : 6}%, ${c.surface})` } : softBox}
          >
            {p.highlight && <div className="absolute -top-3 left-7">{chip("Most popular", c.text, true)}</div>}
            {h3(p.title, "text-xl")}
            <p className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl leading-none @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
                {p.value}
              </span>
              {p.meta && <span className="text-sm" style={{ color: c.muted }}>{p.meta}</span>}
            </p>
            <ul className="mt-6 flex flex-1 flex-col gap-2.5 text-sm" style={{ color: c.text }}>
              {feats(p.text).map((f, fi) => (
                <li key={fi} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accentInk }} /> <span className="opacity-85">{f}</span>
                </li>
              ))}
            </ul>
            {p.url && (
              <a {...go(p.url, p.id)} className={`${BTN} mt-7 w-full`} style={p.highlight ? primaryBtn : ghostBtn(c.text)}>
                {p.cta || "Choose plan"}
              </a>
            )}
          </div>
        ))}
      </div>,
    );
  };

  const personInitials = (name: string) =>
    name
      .split(/\s+/)
      .filter((w) => /^[\p{L}\p{N}]/u.test(w))
      .map((w) => w.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const avatarOf = (it: BlockItem, cls: string, round = false) =>
    it.image ? (
      <div className={`relative overflow-hidden ${cls}`} style={{ borderRadius: round ? 999 : R, background: mix(c.text, 6) }}>
        <img src={it.image} alt={it.title} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    ) : (
      <div className={`@container flex items-center justify-center ${cls}`} style={{ borderRadius: round ? 999 : R, background: mix(c.accent, dark ? 22 : 14), color: accentInk }}>
        <span style={{ ...headStyle, fontSize: "clamp(1rem, 30cqw, 3.5rem)" }}>{personInitials(it.title) || "•"}</span>
      </div>
    );

  const renderTeam = (s: MiniSiteSection) => {
    const items = itemsOf(s);
    if (!items.length) return null;
    const lay = pick(s, ["cards", "round", "list"]) ?? "cards";
    let content: ReactNode;
    if (lay === "list") {
      content = (
        <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
          {items.map((it) => (
            <div key={it.id} className="flex items-start gap-4 p-5" style={softBox}>
              {avatarOf(it, "h-16 w-16 shrink-0", true)}
              <div className="min-w-0">
                {h3(it.title)}
                {it.meta && <p className="text-sm font-medium" style={{ color: accentInk }}>{it.meta}</p>}
                {para(it.text)}
              </div>
            </div>
          ))}
        </div>
      );
    } else if (lay === "round") {
      content = (
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-10 @3xl:gap-x-8">
          {items.map((it) => (
            <div key={it.id} className="flex w-[calc(50%-0.5rem)] flex-col items-center text-center @3xl:w-52">
              {avatarOf(it, "aspect-square w-[72%] max-w-[160px]", true)}
              <div className="mt-4">{h3(it.title, "text-base @3xl:text-lg")}</div>
              {it.meta && <p className="mt-0.5 text-sm" style={{ color: c.muted }}>{it.meta}</p>}
            </div>
          ))}
        </div>
      );
    } else {
      content = (
        <div className={`grid grid-cols-2 gap-4 @3xl:gap-6 ${items.length === 4 ? "@3xl:grid-cols-4" : items.length >= 5 ? "@3xl:grid-cols-3 @5xl:grid-cols-4" : "@3xl:grid-cols-3"}`}>
          {items.map((it) => (
            <div key={it.id} className="min-w-0">
              {avatarOf(it, "aspect-[4/5] w-full")}
              <div className="mt-4">{h3(it.title, "text-base @3xl:text-lg")}</div>
              {it.meta && <p className="text-sm" style={{ color: c.muted }}>{it.meta}</p>}
              {para(it.text, "mt-2 hidden text-sm @3xl:block")}
            </div>
          ))}
        </div>
      );
    }
    return sec(s, content);
  };

  const renderSteps = (s: MiniSiteSection) => {
    const items = itemsOf(s);
    if (!items.length) return null;
    const lay = pick(s, ["row", "timeline"]) ?? "row";
    const dot = (i: number, size = "h-11 w-11 text-base") => (
      <span className={`${size} flex shrink-0 items-center justify-center font-bold`} style={{ background: c.accent, color: c.accentText, borderRadius: BR === "0px" ? 0 : 999, fontFamily: head }}>
        {i + 1}
      </span>
    );
    const content =
      lay === "timeline" ? (
        <ol className="relative mx-auto flex max-w-3xl flex-col gap-10">
          <span className="absolute bottom-2 left-[21px] top-2 w-px" style={{ background: c.border }} aria-hidden />
          {items.map((it, i) => (
            <li key={it.id} className="relative flex gap-6">
              {dot(i)}
              <div className="min-w-0 pt-1.5">
                {it.meta && <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentInk }}>{it.meta}</p>}
                {h3(it.title, "text-xl")}
                {para(it.text)}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <ol className={`grid grid-cols-1 gap-8 @2xl:grid-cols-2 ${items.length >= 4 ? "@5xl:grid-cols-4" : "@4xl:grid-cols-3"}`}>
          {items.map((it, i) => (
            <li key={it.id} className="flex flex-col">
              <div className="flex items-center gap-3">
                {dot(i)}
                <span className="h-px flex-1" style={{ background: c.border }} aria-hidden />
              </div>
              <div className="mt-5">{h3(it.title, "text-xl")}</div>
              {para(it.text)}
            </li>
          ))}
        </ol>
      );
    return sec(s, content);
  };

  const renderLogos = (s: MiniSiteSection) => {
    const items = itemsOf(s);
    if (!items.length) return null;
    const lay = pick(s, ["row", "marquee"]) ?? "row";
    const logoEl = (it: BlockItem, k: string) =>
      it.image ? (
        <img key={k} src={it.image} alt={it.title} className="h-9 w-auto max-w-[140px] object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 @3xl:h-11" />
      ) : (
        <span key={k} className="whitespace-nowrap text-xl opacity-70 @3xl:text-2xl" style={{ ...headStyle, color: c.text }}>
          {it.title}
        </span>
      );
    const content =
      lay === "marquee" ? (
        <div className="overflow-hidden" style={{ maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)" }}>
          <div className="site-marquee inline-flex items-center gap-14 whitespace-nowrap py-2">
            {[...items, ...items, ...items, ...items].map((it, i) => logoEl(it, `${it.id}-${i}`))}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-7">{items.map((it) => logoEl(it, it.id))}</div>
      );
    return (
      <section key={`sec-${s.id}`} id={sid(`sec-${s.id}`)} className="scroll-mt-20 py-12 @3xl:py-16" style={toneBg(s.tone) ? { background: toneBg(s.tone) } : undefined}>
        <div className={wrap}>
          {s.title && (
            <p className="mb-8 text-center text-xs font-bold uppercase tracking-[0.24em]" style={{ color: c.muted }}>
              {s.title}
            </p>
          )}
          {content}
        </div>
      </section>
    );
  };

  const renderLocation = (s: MiniSiteSection) => {
    const q = s.mapQuery?.trim() || s.address?.trim() || profile.location;
    const hours = itemsOf(s);
    const lay = pick(s, ["split", "wide"]) ?? "split";
    const map = (cls: string) =>
      q ? (
        preview || thumb ? (
          <div className={`relative flex items-center justify-center overflow-hidden ${cls}`} style={{ borderRadius: R, background: mix(c.accent, dark ? 18 : 10), border: `1px solid ${c.border}` }}>
            <div className="absolute inset-0" style={decoStyle("grid", c.accent)} />
            <span className="relative flex flex-col items-center gap-2 px-6 text-center text-sm font-semibold" style={{ color: c.text }}>
              <MapPin className="h-8 w-8" style={{ color: accentInk }} />
              {q}
            </span>
          </div>
        ) : (
          <iframe
            title={`Map: ${q}`}
            src={mapEmbed(q)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className={`w-full ${cls}`}
            style={{ borderRadius: R, border: `1px solid ${c.border}`, background: mix(c.accent, 10) }}
          />
        )
      ) : null;
    const line = (icon: ReactNode, body: ReactNode) => (
      <div className="flex items-start gap-3 text-sm @3xl:text-base" style={{ color: c.text }}>
        <span className="mt-0.5 shrink-0" style={{ color: accentInk }}>
          {icon}
        </span>
        <div className="min-w-0 break-words">{body}</div>
      </div>
    );
    const contactLines = (
      <div className="flex flex-col gap-4">
        {s.address && line(<MapPin className="h-5 w-5" />, <address className="whitespace-pre-line not-italic">{s.address}</address>)}
        {s.phone && line(<Phone className="h-5 w-5" />, <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">{s.phone}</a>)}
        {s.contactEmail && line(<Mail className="h-5 w-5" />, <a href={`mailto:${s.contactEmail}`} className="hover:underline">{s.contactEmail}</a>)}
        {q && (
          <div className="pt-2">
            <a {...go(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`, `${s.id}-dir`)} className={BTN} style={primaryBtn}>
              <Navigation className="h-4 w-4" /> Get directions
            </a>
          </div>
        )}
      </div>
    );
    const hoursTable = hours.length ? (
      <div>
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]" style={{ color: c.muted }}>
          <Clock className="h-4 w-4" /> Opening hours
        </p>
        <dl className="flex flex-col text-sm">
          {hours.map((h) => (
            <div key={h.id} className="flex justify-between gap-4 py-2" style={{ borderBottom: `1px dashed ${c.border}` }}>
              <dt style={{ color: c.text }}>{h.title}</dt>
              <dd className="text-right font-semibold" style={{ color: c.text }}>{h.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    ) : null;
    if (lay === "wide") {
      return sec(
        s,
        <div className="flex flex-col gap-8">
          {map("h-[300px] @3xl:h-[420px]")}
          <div className="grid grid-cols-1 gap-8 @3xl:grid-cols-2">
            {contactLines}
            {hoursTable}
          </div>
        </div>,
      );
    }
    return sec(
      s,
      <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col gap-8 p-6 @3xl:p-8" style={softBox}>
          {contactLines}
          {hoursTable}
        </div>
        {map("min-h-[300px] h-full")}
      </div>,
    );
  };

  const renderVideo = (s: MiniSiteSection) => {
    const src = s.videoUrl ? embedFor(s.videoUrl) : null;
    if (!s.videoUrl) return null;
    const lay = pick(s, ["wide", "split"]) ?? "wide";
    const player = (
      <div className="overflow-hidden" style={{ borderRadius: R, background: "#000", border: brutal ? `2px solid ${c.border}` : undefined, boxShadow: brutal ? `6px 6px 0 ${c.border}` : undefined }}>
        {src && !preview && !thumb ? (
          <iframe
            src={src}
            title={s.heading || s.title || "Video"}
            loading="lazy"
            className={`w-full ${src.includes("spotify") ? "h-[152px]" : "aspect-video"}`}
            style={{ border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <a {...go(s.videoUrl, s.id)} className="relative flex aspect-video flex-col items-center justify-center gap-3" style={{ background: s.bannerImage ? undefined : mix(c.accent, dark ? 20 : 12) }}>
            {s.bannerImage && <img src={s.bannerImage} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full shadow-lg" style={{ background: c.accent, color: c.accentText }}>
              <Play className="h-7 w-7 translate-x-0.5" />
            </span>
          </a>
        )}
      </div>
    );
    if (lay === "split") {
      return sec(
        s,
        <div className="grid grid-cols-1 items-center gap-10 @3xl:grid-cols-[1fr_1.25fr] @3xl:gap-14">
          <div>
            {blockHeading(s)}
            {s.ctaUrl && <div className="mt-7">{ctaLink(s.ctaLabel, s.ctaUrl, `${s.id}-cta`)}</div>}
          </div>
          {player}
        </div>,
        true,
      );
    }
    return sec(s, <div className="mx-auto max-w-5xl">{player}{para(s.body, "mt-5 text-center text-base")}</div>);
  };

  const renderCtaBanner = (s: MiniSiteSection) => {
    const lay = pick(s, ["band", "box", "split"]) ?? "band";
    seq.n += 1;
    const id = `sec-${s.id}`;
    const buttons = (onAccent: boolean, center = false) => (
      <div className={`flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
        {s.ctaUrl && (
          <a {...go(s.ctaUrl, s.id)} className={BTN} style={onAccent ? { background: c.accentText, color: c.accent, borderRadius: BR } : primaryBtn}>
            {s.ctaLabel || "Get started"} <ArrowRight className="h-4 w-4" />
          </a>
        )}
        {s.contactButtonUrl && (
          <a {...go(s.contactButtonUrl, `${s.id}-2`)} className={BTN} style={ghostBtn(onAccent ? c.accentText : c.text)}>
            {s.contactButtonLabel || "Contact us"}
          </a>
        )}
      </div>
    );
    if (lay === "band") {
      return (
        <section key={id} id={sid(id)} className="relative scroll-mt-20 overflow-hidden" style={{ background: c.accent, color: c.accentText }}>
          <div className="pointer-events-none absolute inset-0" style={decoStyle(t.deco === "none" || t.deco === "grain" ? "dots" : t.deco, c.accentText)} aria-hidden />
          <div className={`${wrap} relative flex flex-col gap-7 py-14 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:py-16`}>
            <div className="max-w-2xl">
              <h2 className="text-3xl leading-tight @3xl:text-4xl" style={{ ...headStyle, color: c.accentText }}>
                {s.heading || s.title}
              </h2>
              {s.body && <p className="mt-3 text-base leading-relaxed opacity-85">{s.body}</p>}
            </div>
            {buttons(true)}
          </div>
        </section>
      );
    }
    const inner =
      lay === "box" ? (
        <div className="px-6 py-12 text-center @3xl:px-16 @3xl:py-16" style={{ ...softBox, background: `color-mix(in srgb, ${c.accent} ${dark ? 14 : 8}%, ${c.surface})` }}>
          <h2 className="mx-auto max-w-3xl text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
            {s.heading || s.title}
          </h2>
          {para(s.body, "mx-auto mt-4 max-w-xl text-base")}
          <div className="mt-8">{buttons(false, true)}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-7 pt-10 @3xl:flex-row @3xl:items-end @3xl:justify-between" style={{ borderTop: `2px solid ${c.text}` }}>
          <h2 className="max-w-3xl text-4xl leading-[1.05] @3xl:text-6xl" style={{ ...headStyle, color: c.text }}>
            {s.heading || s.title}
          </h2>
          <div className="flex flex-col gap-4 @3xl:max-w-xs">
            {para(s.body, "text-base")}
            {buttons(false)}
          </div>
        </div>
      );
    return (
      <section key={id} id={sid(id)} className="scroll-mt-20 py-14 @3xl:py-20" style={toneBg(s.tone) ? { background: toneBg(s.tone) } : undefined}>
        <div className={wrap}>{inner}</div>
      </section>
    );
  };

  const renderColumns = (s: MiniSiteSection) => {
    const items = itemsOf(s);
    if (!items.length) return null;
    const box = pick(s, ["plain", "boxed"]) === "boxed";
    return sec(
      s,
      <div className={`grid grid-cols-1 gap-6 @2xl:grid-cols-2 ${items.length >= 3 ? "@4xl:grid-cols-3" : ""} ${box ? "" : "@3xl:gap-12"}`}>
        {items.map((it) => (
          <div key={it.id} className={box ? "p-6 @3xl:p-8" : ""} style={box ? softBox : undefined}>
            {it.icon && <div className="mb-4">{iconTile(it.icon, "h-10 w-10")}</div>}
            {h3(it.title, "text-xl")}
            {para(it.text, "mt-3 text-sm @3xl:text-base")}
            {it.url && (
              <a {...go(it.url, it.id)} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold" style={{ color: accentInk }}>
                {it.cta || "Read more"} <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        ))}
      </div>,
    );
  };

  const renderQuote = (s: MiniSiteSection) => {
    if (!s.quote?.trim()) return null;
    const lay = pick(s, ["big", "side"]) ?? "big";
    const who = (
      <figcaption className="mt-7 text-sm" style={{ color: c.muted }}>
        {s.heading && <span className="font-semibold" style={{ color: c.text }}>{s.heading}</span>}
        {s.subtitle && <span> · {s.subtitle}</span>}
      </figcaption>
    );
    if (lay === "side") {
      return sec(
        s,
        <figure className="grid grid-cols-1 items-center gap-10 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:gap-16">
          {photo(s.bannerImage, s.heading || "Portrait", "aspect-[4/5] w-full max-w-sm")}
          <div>
            <Quote className="h-10 w-10" style={{ color: accentInk }} />
            <blockquote className="mt-5 text-2xl leading-snug @3xl:text-4xl" style={{ fontFamily: head, color: c.text }}>
              {s.quote}
            </blockquote>
            {who}
          </div>
        </figure>,
        true,
      );
    }
    return sec(
      s,
      <figure className="mx-auto max-w-4xl text-center">
        <span className="block text-7xl leading-none @3xl:text-8xl" style={{ ...headStyle, color: accentInk }} aria-hidden>
          &ldquo;
        </span>
        <blockquote className="-mt-4 text-2xl leading-snug @3xl:text-5xl" style={{ ...headStyle, textTransform: undefined, color: c.text }}>
          {s.quote}
        </blockquote>
        {who}
      </figure>,
      true,
    );
  };

  const fieldStyle: CSSProperties = {
    background: c.bg,
    color: c.text,
    border: `1px solid ${c.border}`,
    borderRadius: Math.min(t.radius, 12),
  };

  const renderEnquiry = (s: MiniSiteSection) => {
    const lay = pick(s, ["split", "centered"]) ?? "split";
    const options = itemsOf(s);
    const submit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (preview || thumb) return;
      const f = new FormData(e.currentTarget);
      const lines = [
        `Hi ${brand}, I have an enquiry.`,
        `Name: ${f.get("name") || "-"}`,
        `Phone: ${f.get("phone") || "-"}`,
        options.length ? `Interested in: ${f.get("topic") || "-"}` : "",
        `Message: ${f.get("message") || "-"}`,
      ].filter(Boolean);
      const msg = lines.join("\n");
      onTrack?.(`${s.id}-send`);
      if (s.contactWhatsapp) {
        const base = whatsappHref(s.contactWhatsapp).split("?")[0];
        const url = base.includes("wa.me/") ? `${base}?text=${encodeURIComponent(msg)}` : base;
        window.open(url, "_blank", "noopener");
      } else if (s.contactEmail) {
        window.location.href = `mailto:${s.contactEmail}?subject=${encodeURIComponent(`Enquiry for ${brand}`)}&body=${encodeURIComponent(msg)}`;
      }
    };
    const field = "w-full px-4 py-3 text-sm outline-none transition focus:ring-2";
    const form = (
      <form onSubmit={submit} className="flex flex-col gap-3 p-6 @3xl:p-8" style={softBox}>
        <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: c.muted }}>
            Your name
            <input name="name" required autoComplete="name" className={field} style={fieldStyle} />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: c.muted }}>
            Phone
            <input name="phone" type="tel" autoComplete="tel" className={field} style={fieldStyle} />
          </label>
        </div>
        {options.length > 0 && (
          <div className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: c.muted }}>
            Interested in
            <Select
              name="topic"
              aria-label="Interested in"
              className={`${field} font-normal`}
              style={fieldStyle}
              menuStyle={{ ...fieldStyle, background: c.surface.startsWith("#") ? c.surface : c.bg, fontFamily: body }}
              activeStyle={{ background: c.accent, color: c.accentText }}
              defaultValue={options[0].title}
              options={options.map((o) => ({ value: o.title, label: o.title }))}
            />
          </div>
        )}
        <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: c.muted }}>
          Message
          <textarea name="message" rows={4} className={`${field} resize-y`} style={fieldStyle} />
        </label>
        <button type="submit" className={`${BTN} mt-2 w-full cursor-pointer`} style={primaryBtn}>
          {s.contactWhatsapp ? <MessageCircle className="h-4 w-4" /> : <Send className="h-4 w-4" />}
          {s.ctaLabel || (s.contactWhatsapp ? "Send on WhatsApp" : "Send enquiry")}
        </button>
        <p className="text-center text-[11px]" style={{ color: c.muted }}>
          {s.contactWhatsapp ? "Opens WhatsApp with your message ready to send." : "Opens your email app with your message ready to send."}
        </p>
      </form>
    );
    if (lay === "centered") {
      return sec(
        s,
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <h2 className="text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
              {s.heading || s.title}
            </h2>
            {para(s.body, "mx-auto mt-4 max-w-xl text-base")}
          </div>
          {form}
        </div>,
        true,
      );
    }
    return sec(
      s,
      <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-[0.9fr_1.1fr] @3xl:gap-16">
        <div>
          {blockHeading(s)}
          <div className="mt-8 flex flex-col gap-3 text-sm" style={{ color: c.text }}>
            {s.contactWhatsapp && (
              <a {...go(whatsappHref(s.contactWhatsapp), `${s.id}-wa`)} className="inline-flex items-center gap-3 hover:underline">
                <MessageCircle className="h-5 w-5" style={{ color: accentInk }} /> Chat on WhatsApp
              </a>
            )}
            {s.contactEmail && (
              <a href={`mailto:${s.contactEmail}`} className="inline-flex items-center gap-3 break-all hover:underline">
                <Mail className="h-5 w-5 shrink-0" style={{ color: accentInk }} /> {s.contactEmail}
              </a>
            )}
            {s.phone && (
              <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-3 hover:underline">
                <Phone className="h-5 w-5" style={{ color: accentInk }} /> {s.phone}
              </a>
            )}
          </div>
        </div>
        {form}
      </div>,
      true,
    );
  };

  const renderForm = (s: MiniSiteSection) => {
    if (!s.formId) {
      // Visitors see nothing until a form is chosen; the owner sees what to do.
      if (!preview) return null;
    }
    const lay = pick(s, ["split", "centered"]) ?? "split";
    const surface = c.surface.startsWith("#") ? c.surface : c.bg;
    const palette: FormPalette = {
      accent: c.accent,
      accentText: c.accentText,
      text: c.text,
      muted: c.muted,
      field: c.bg,
      border: c.border,
      card: surface,
      radius: t.radius,
      font: body,
    };
    const form = <SavedForm formId={s.formId} palette={palette} live={!preview && !thumb} />;
    const hasText = Boolean(s.heading || s.body);
    if (lay === "centered" || !hasText) {
      return sec(
        s,
        <div className="mx-auto max-w-2xl">
          {hasText && (
            <div className="mb-8 text-center">
              <h2 className="text-3xl leading-tight @3xl:text-5xl" style={{ ...headStyle, color: c.text }}>
                {s.heading || s.title}
              </h2>
              {para(s.body, "mx-auto mt-4 max-w-xl text-base")}
            </div>
          )}
          {form}
        </div>,
        true,
      );
    }
    return sec(
      s,
      <div className="grid grid-cols-1 gap-10 @3xl:grid-cols-[0.9fr_1.1fr] @3xl:gap-16">
        <div>
          {blockHeading(s)}
          <div className="mt-8 flex flex-col gap-3 text-sm" style={{ color: c.text }}>
            {s.contactWhatsapp && (
              <a {...go(whatsappHref(s.contactWhatsapp), `${s.id}-wa`)} className="inline-flex items-center gap-3 hover:underline">
                <MessageCircle className="h-5 w-5" style={{ color: accentInk }} /> Chat on WhatsApp
              </a>
            )}
            {s.contactEmail && (
              <a href={`mailto:${s.contactEmail}`} className="inline-flex items-center gap-3 break-all hover:underline">
                <Mail className="h-5 w-5 shrink-0" style={{ color: accentInk }} /> {s.contactEmail}
              </a>
            )}
            {s.phone && (
              <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-3 hover:underline">
                <Phone className="h-5 w-5" style={{ color: accentInk }} /> {s.phone}
              </a>
            )}
          </div>
        </div>
        {form}
      </div>,
      true,
    );
  };

  /** Template values for custom code, as CSS variables inside its sandbox. */
  const codeTheme: CodeTheme = {
    accent: c.accent,
    accentText: c.accentText,
    text: c.text,
    muted: c.muted,
    bg: c.bg,
    surface: c.surface,
    border: c.border,
    radius: t.radius,
    font: body,
    headFont: head,
    fontsHref: fontsUrl([bodyKey, headKey]),
  };

  const renderCode = (s: MiniSiteSection) => {
    if (!s.html?.trim() && !s.js?.trim()) return null;
    const lay = pick(s, ["contained", "narrow", "full"]) ?? "contained";
    const frame = <CodeFrame html={s.html ?? ""} css={s.css ?? ""} js={s.js ?? ""} theme={codeTheme} title={s.heading || s.title || "Custom code"} />;
    if (lay === "full") {
      seq.n += 1;
      const id = `sec-${s.id}`;
      const bg = toneBg(s.tone);
      return (
        <section key={id} id={sid(id)} className="scroll-mt-20" style={bg ? { background: bg } : undefined}>
          {s.heading && <div className={`${wrap} pt-14 @3xl:pt-20`}>{sectionHead(s.heading, s.subtitle, TYPE_LABEL.code)}</div>}
          {frame}
        </section>
      );
    }
    const content = lay === "narrow" ? <div className="mx-auto max-w-2xl">{frame}</div> : frame;
    return shell(`sec-${s.id}`, s.heading || s.title || "Custom code", s.subtitle, TYPE_LABEL.code, content, { bare: !s.heading, tone: s.tone });
  };

  const renderSection = (s: MiniSiteSection) => {
    switch (s.type) {
      case "links":
        return renderLinks(s);
      case "features":
        return renderFeatures(s);
      case "image_text":
        return renderImageText(s);
      case "pricing":
        return renderPricing(s);
      case "team":
        return renderTeam(s);
      case "steps":
        return renderSteps(s);
      case "logos":
        return renderLogos(s);
      case "location":
        return renderLocation(s);
      case "video":
        return renderVideo(s);
      case "cta_banner":
        return renderCtaBanner(s);
      case "columns":
        return renderColumns(s);
      case "quote":
        return renderQuote(s);
      case "enquiry":
        return renderEnquiry(s);
      case "form":
        return renderForm(s);
      case "code":
        return renderCode(s);
      case "words":
        return renderWords(s);
      case "products":
        return renderProducts(s);
      case "gallery":
        return renderGallery(s);
      case "stats":
        return renderStats(s);
      case "testimonials":
        return renderTestimonials(s);
      case "faq":
        return renderFaq(s);
      case "cta_contact":
        return renderContact(s);
      case "hero_banner":
        return renderPromo(s);
      default:
        return null;
    }
  };

  const renderMedia = () => {
    if (!embeds.length) return null;
    const content = (
      <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-2">
        {embeds.map((l) => {
          const src = embedFor(l.url) as string;
          const spotify = src.includes("spotify");
          return (
            <div key={l.id} className="overflow-hidden" style={{ ...surface, borderRadius: R, padding: padded ? 8 : 0 }}>
              {preview ? (
                <div className={`flex ${spotify ? "h-[152px]" : "aspect-video"} flex-col items-center justify-center gap-2`} style={{ background: mix(c.accent, 14), borderRadius: Math.max(t.radius - 6, 0) }}>
                  <Play className="h-8 w-8" style={{ color: c.accent }} />
                  <span className="px-4 text-center text-sm font-semibold" style={{ color: c.text }}>
                    {l.title}
                  </span>
                </div>
              ) : (
                <iframe
                  src={src}
                  title={l.title}
                  loading="lazy"
                  className={`w-full ${spotify ? "h-[152px]" : "aspect-video"}`}
                  style={{ borderRadius: Math.max(t.radius - 6, 0), border: 0 }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          );
        })}
      </div>
    );
    return shell("media", "Watch & listen", undefined, "Media", content);
  };

  /* ------------------------------------------------------------ footer */

  const bigFooter = t.hero === "bigtype" || t.hero === "magazine" || t.hero === "poster" || (t.hero === "fullbleed" && t.heading === "numbered");

  const renderFooter = () => (
    <footer className="mt-auto" style={{ borderTop: `1px solid ${c.border}`, background: t.surface === "band" ? c.band : undefined }}>
      <div className={`${wrap} py-10 @3xl:py-14`}>
        <div className="flex flex-col gap-8 @3xl:flex-row @3xl:items-start @3xl:justify-between">
          <div className="max-w-sm">
            {brandMark(c.text)}
            {profile.bio && (
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed" style={{ color: c.muted }}>
                {profile.bio}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3 text-sm" style={{ color: c.muted }}>
            {profile.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {profile.location}
              </span>
            )}
            {profile.website && (
              <a {...go(profile.website, "website")} className="inline-flex items-center gap-2 hover:underline">
                <Globe className="h-4 w-4" /> {profile.website}
              </a>
            )}
            {socialRow(c.text)}
          </div>
        </div>
        {bigFooter && (
          <p
            className="mt-12 truncate leading-[0.9]"
            style={{ ...headStyle, color: c.text, fontSize: "clamp(2.6rem, 12.5cqw, 11rem)" }}
            aria-hidden
          >
            {brand}
          </p>
        )}
        <div className="mt-10 flex flex-col gap-3 pt-6 text-xs @3xl:flex-row @3xl:items-center @3xl:justify-between" style={{ borderTop: `1px solid ${c.border}`, color: c.muted }}>
          <span className="inline-flex items-center gap-1.5">
            © {brand}
            {settings.showPrivacyBadge && (
              <>
                <span aria-hidden>·</span>
                <ShieldCheck className="h-3.5 w-3.5" /> Verified MiniSite
              </>
            )}
          </span>
        </div>
      </div>
      {/* Platform watermark: always shown on every mini site. */}
      <div className="px-5 py-3 text-center text-xs" style={{ background: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.035)", borderTop: `1px solid ${c.border}`, color: c.muted }}>
        <a href="https://minisites.codelove.in" target="_blank" rel="noopener" className="font-semibold hover:underline" style={{ color: c.text }}>
          Made with minisites.codelove.in
        </a>
        <span className="mx-2" aria-hidden>·</span>
        <a href="https://codelove.in" target="_blank" rel="noopener" className="hover:underline">
          A codelove.in product
        </a>
      </div>
    </footer>
  );

  /* ============================================================ assemble */

  const cssVars = {
    background: c.bg,
    color: c.text,
    fontFamily: body,
  } as CSSProperties;

  /** Platform badge in the corner of every live mini site: it slides up, stays 5 s, leaves, returns (.ms-badge). */
  const watermarkBadge =
    preview || thumb ? null : (
      <a
        href="https://minisites.codelove.in"
        target="_blank"
        rel="noopener"
        className="ms-badge fixed bottom-3 left-3 z-50 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-xs font-medium text-zinc-600 shadow-[0_10px_28px_-8px_rgba(0,0,0,0.45)] ring-1 ring-black/10"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-lg" />
        <span>
          Made with <b className="font-bold text-zinc-900">MiniSites</b>
          {profile.buildMode === "folder" && profile.folderSite?.aiAt ? " using MCP" : ""}
        </span>
      </a>
    );

  const fontLink = skipFonts ? null : <link rel="stylesheet" href={fontsUrl([bodyKey, headKey])} />;
  const rootCls = `@container relative isolate flex w-full flex-col ${preview || thumb ? "min-h-full" : "min-h-screen"}`;

  if (thumb) {
    return (
      <div className={rootCls} style={cssVars}>
        {fontLink}
        {t.hero === "sidebar" ? (
          <div className="flex-1 @3xl:grid @3xl:grid-cols-[320px_1fr]">
            {renderSidebarHero(true)}
            <div className="min-w-0">
              <div className="px-5 pt-8 @3xl:px-10 @3xl:pt-10">{picture("aspect-[16/8] w-full")}</div>
              {renderLinks()}
            </div>
          </div>
        ) : (
          <>
            {t.hero !== "fullbleed" && renderNav()}
            {renderHero()}
          </>
        )}
      </div>
    );
  }

  /* ---- Website uploaded as a folder ---- */
  if (profile.buildMode === "folder" && profile.folderSite) {
    return (
      <FolderSiteView
        site={profile.folderSite}
        username={profile.username}
        theme={codeTheme}
        title={brand}
        titleFixed={Boolean(data.settings.seoTitle?.trim())}
        fill={preview ? "box" : "page"}
        quiet={quiet}
        className={`@container isolate flex w-full flex-col ${preview ? "relative h-full" : "fixed inset-0"}`}
        style={{ color: c.text, fontFamily: body }}
      >
        {watermarkBadge}
      </FolderSiteView>
    );
  }

  /* ---- Own HTML / CSS / JS full-page mode ---- */
  if (profile.buildMode === "custom") {
    // The dashboard preview follows the mode open in the code studio; visitors get the live one.
    const mode = preview ? editingMode(profile) : liveMode(profile);
    const files = filesOf(profile, mode);

    if (hasCode(files)) {
      return (
        <CustomCodePage key={mode} files={files} loading={photosLoading(Object.values(filesOf(rawData.profile, mode)))} format={mode} theme={codeTheme} title={brand} fill={preview ? "box" : "page"} quiet={quiet} className={`@container isolate flex w-full flex-col ${preview ? "relative h-full" : "fixed inset-0"}`} style={{ color: c.text, fontFamily: body }}>
          {fontLink}
          {watermarkBadge}
        </CustomCodePage>
      );
    }
    return (
      <div className={rootCls} style={{ background: "#0b0d12", fontFamily: body }}>
        {watermarkBadge}
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-sm font-semibold text-zinc-200">{preview ? "This mode is empty" : "This website is being built"}</p>
          <p className="mt-1 max-w-xs text-xs text-zinc-400">
            {preview ? "Write code or pick a starter on the left and it shows here." : "Please check back soon."}
          </p>
        </div>
      </div>
    );
  }
  /* ---- Template mode with all sections removed -> empty canvas on preview/live ---- */
  if (sections.length === 0) {
    return (
      <div className={rootCls} style={{ background: c.bg, color: c.text, fontFamily: body }}>
        {fontLink}
        {watermarkBadge}
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-sm font-semibold" style={{ color: c.text }}>
            No sections on your page yet
          </p>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed" style={{ color: c.muted }}>
            Add sections or apply a starter page on the left to build your website preview.
          </p>
        </div>
      </div>
    );
  }

  const main = (
    <>
      {linksBlock ? (
        bodySections.map(renderSection)
      ) : profile.sectionsOrder === "before_links" ? (
        <>
          {bodySections.map(renderSection)}
          {renderLinks()}
        </>
      ) : (
        <>
          {renderLinks()}
          {bodySections.map(renderSection)}
        </>
      )}
      {renderMedia()}
    </>
  );

  if (t.hero === "sidebar") {
    return (
      <div className={rootCls} style={cssVars}>
        {fontLink}
      {watermarkBadge}
        <div className="flex-1 @3xl:grid @3xl:grid-cols-[320px_1fr]">
          {renderSidebarHero(false)}
          <main className="min-w-0">
            {heroImage && (
              <div className="px-5 pt-8 @3xl:px-10 @3xl:pt-10">{picture("aspect-[16/8] w-full")}</div>
            )}
            {main}
            {renderFooter()}
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={rootCls} style={cssVars}>
      {fontLink}
      {watermarkBadge}
      {t.hero !== "fullbleed" && renderNav()}
      {renderHero()}
      <main className="flex-1">{main}</main>
      {renderFooter()}
    </div>
  );

  /* ------------------------------------------------------------ sidebar */

  function renderSidebarHero(isThumb: boolean) {
    return (
      <aside
        className="relative @3xl:sticky @3xl:top-0 @3xl:self-start"
        style={{ background: c.hero ?? c.surface, borderRight: `1px solid ${c.border}`, color: heroInk, minHeight: isThumb ? "100%" : undefined }}
      >
        <div className="flex flex-col gap-6 px-6 py-8 @3xl:min-h-[100svh] @3xl:px-8 @3xl:py-10">
          <div className="flex items-center justify-between gap-3">
            {logo("h-14 w-14")}
            {!isThumb && menuButton(heroInk)}
          </div>
          <div>
            <h1 className="text-3xl leading-tight @3xl:text-4xl" style={{ ...headStyle, color: heroInk }}>
              {headline}
            </h1>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: c.accent }}>
              {badge}
            </p>
            {sub && (
              <p className="mt-4 text-sm leading-relaxed" style={{ color: c.muted }}>
                {sub}
              </p>
            )}
          </div>
          {navItems.length > 0 && (
            <nav className={`${menuOpen ? "flex" : "hidden"} flex-col @3xl:flex`} style={{ borderTop: `1px solid ${c.border}` }}>
              {navItems.map((nItem, i) => (
                <a
                  key={nItem.href}
                  {...go(nItem.href)}
                  className="flex items-center gap-3 py-3 text-sm font-medium transition-opacity hover:opacity-100"
                  style={{ borderBottom: `1px solid ${c.border}`, color: heroInk, opacity: 0.85 }}
                >
                  <span className="text-xs tabular-nums" style={{ color: c.muted }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {nItem.label}
                </a>
              ))}
            </nav>
          )}
          {navCta && (
            <a {...go(navCta.href, navCta.trackId)} className={BTN} style={primaryBtn}>
              {navCta.label} <ArrowRight className="h-4 w-4" />
            </a>
          )}
          <div className="mt-auto flex flex-col gap-4">
            {socialRow(heroInk)}
            {profile.location && (
              <span className="inline-flex items-center gap-2 text-xs" style={{ color: c.muted }}>
                <MapPin className="h-3.5 w-3.5" /> {profile.location}
              </span>
            )}
          </div>
        </div>
      </aside>
    );
  }
}
