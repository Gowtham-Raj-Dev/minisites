"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Laptop,
  MapPin,
  MessageCircle,
  Smartphone,
  Sparkles,
  Star,
} from "lucide-react";
import { photo } from "@/lib/photos";
import { cn } from "@/lib/utils";

interface SiteTemplate {
  id: string;
  tab: string;
  handle: string;
  brand: string;
  role: string;
  location: string;
  accent: string;
  bg: string;
  cardBg: string;
  text: string;
  muted: string;
  dark: boolean;
  bannerGradient: string;
  storyTitle: string;
  storyBody: string;
  stats: { value: string; label: string }[];
  /** Photo names (public/designs/img). */
  banner: string;
  products: { name: string; price: string; tag: string; img: string }[];
  gallery: string[];
  review: { text: string; author: string };
  ctaText: string;
}

const TEMPLATES: SiteTemplate[] = [
  {
    id: "shop",
    tab: "Online Store",
    handle: "meerabakes",
    brand: "Meera's Bakehouse",
    role: "Small-batch artisan cakes, brownies & festive gift hampers",
    location: "Adyar, Chennai",
    accent: "#ea580c",
    bg: "#fffbf5",
    cardBg: "#ffffff",
    text: "#1c1917",
    muted: "#78716c",
    dark: false,
    bannerGradient: "#c2410c",
    banner: "pastry-counter",
    storyTitle: "Our Kitchen Story",
    storyBody:
      "Every batch is baked fresh every morning using Belgian couverture chocolate and local butter — zero preservatives.",
    stats: [
      { value: "4.9★", label: "Google Rating" },
      { value: "420+", label: "Orders Delivered" },
      { value: "Same Day", label: "Chennai Dispatch" },
    ],
    products: [
      { name: "Belgian Truffle Box (6 pcs)", price: "₹640", tag: "Bestseller", img: "cake-chocolate" },
      { name: "Custom Celebration Cake", price: "₹1,450", tag: "Pre-order", img: "cake-berry" },
    ],
    gallery: ["bread-loaf", "buns", "cake-slice"],
    review: {
      text: "Ordered truffle boxes for our studio launch — arrived warm & packaged beautifully!",
      author: "Karthik V., Verified Buyer",
    },
    ctaText: "Order on WhatsApp",
  },
  {
    id: "portfolio",
    tab: "Dev Portfolio",
    handle: "arjunbuilds",
    brand: "Arjun Menon",
    role: "Product Engineer & UI Architect shipping fast React and AI web apps",
    location: "Bengaluru, India",
    accent: "#6366f1",
    bg: "#000000",
    cardBg: "#09090b",
    text: "#fafafa",
    muted: "#a1a1aa",
    dark: true,
    bannerGradient: "#4338ca",
    banner: "desk-neon",
    storyTitle: "About & Stack",
    storyBody:
      "6+ years turning product ideas into sub-second web apps. Available for SaaS MVPs, design systems & Next.js audits.",
    stats: [
      { value: "24", label: "Shipped Apps" },
      { value: "99.9%", label: "Lighthouse Score" },
      { value: "Open", label: "Q2 Availability" },
    ],
    products: [
      { name: "MVP Sprint (2 Weeks)", price: "₹45,000", tag: "Fixed Scope", img: "code-monitor" },
      { name: "UI + Perf Audit", price: "₹8,500", tag: "48h Report", img: "desk-monitor" },
    ],
    gallery: ["code-colour", "desk-plant", "cowork-loft"],
    review: {
      text: "Arjun rebuilt our checkout flow in 10 days — conversion jumped 31% in week one.",
      author: "Divya R., Founder at PayPulse",
    },
    ctaText: "Book a 15-min Intro Call",
  },
  {
    id: "creator",
    tab: "Creator Studio",
    handle: "zaratravels",
    brand: "Zara Khan",
    role: "Filmmaker, LUT maker & travel storyteller documenting hidden trails",
    location: "Mumbai · Worldwide",
    accent: "#7c3aed",
    bg: "#faf5ff",
    cardBg: "#ffffff",
    text: "#1e1b4b",
    muted: "#6b7280",
    dark: false,
    bannerGradient: "#6d28d9",
    banner: "lake-alps",
    storyTitle: "Behind the Lens",
    storyBody:
      "Weekly travel short films from Ladakh to Kyoto, plus color grading presets and camera guides built for mobile creators.",
    stats: [
      { value: "180K", label: "Subscribers" },
      { value: "12", label: "LUT Packs" },
      { value: "38", label: "Brand Films" },
    ],
    products: [
      { name: "Monsoon Cinema LUTs", price: "₹799", tag: "Instant Zip", img: "lens-dark" },
      { name: "Creator Pitch Deck", price: "₹399", tag: "Notion + PDF", img: "camera-top" },
    ],
    gallery: ["palace", "backwater", "peaks"],
    review: {
      text: "These LUTs gave my Sony A7C footage a warm film look on the very first click.",
      author: "Nikhil S., Wedding Filmmaker",
    },
    ctaText: "Brand Collab Enquiry",
  },
  {
    id: "coach",
    tab: "Coaching Site",
    handle: "rohanfit",
    brand: "Rohan Verma Fit",
    role: "Online strength coaching, home-meal macros & habit accountability",
    location: "Pune · Online",
    accent: "#059669",
    bg: "#000000",
    cardBg: "#09090b",
    text: "#f4f4f5",
    muted: "#a1a1aa",
    dark: true,
    bannerGradient: "#047857",
    banner: "deadlift",
    storyTitle: "Coaching Method",
    storyBody:
      "No crash diets or 2-hour gym routines. Built around Indian home food, 4x/week workouts & weekly WhatsApp check-ins.",
    stats: [
      { value: "140+", label: "Transformations" },
      { value: "4 Days", label: "Weekly Plan" },
      { value: "1:1", label: "Coach Access" },
    ],
    products: [
      { name: "12-Week Transformation", price: "₹4,999", tag: "Popular", img: "kettlebells" },
      { name: "Monthly Habit Plan", price: "₹1,999", tag: "Flexible", img: "gym-floor" },
    ],
    gallery: ["run-road", "pullups", "yoga-city"],
    review: {
      text: "Dropped 8kg in 11 weeks while eating dal-roti at home — zero guesswork.",
      author: "Pranav K., Software Engineer",
    },
    ctaText: "Apply on WhatsApp",
  },
];

export function MiniSiteStudioPreview() {
  const [activeId, setActiveId] = useState<string>("shop");
  const [viewMode, setViewMode] = useState<"split" | "desktop" | "mobile">("split");

  const tpl = TEMPLATES.find((t) => t.id === activeId) ?? TEMPLATES[0];

  return (
    <div className="fade-up mt-12 w-full" style={{ "--delay": "0.25s" } as React.CSSProperties}>
      {/* Studio Controls Strip */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-t-2xl border border-b-0 border-border bg-card/90 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-1.5">
          {TEMPLATES.map((item) => {
            const active = item.id === tpl.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.tab}
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-1 rounded-xl border border-border bg-muted/60 p-1 sm:flex">
          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
              viewMode === "split" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            <Sparkles className="h-3 w-3 text-primary" />
            Both Views
          </button>
          <button
            type="button"
            onClick={() => setViewMode("desktop")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
              viewMode === "desktop" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            <Laptop className="h-3 w-3" />
            Desktop Site
          </button>
          <button
            type="button"
            onClick={() => setViewMode("mobile")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
              viewMode === "mobile" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            <Smartphone className="h-3 w-3" />
            Mobile Site
          </button>
        </div>
      </div>

      {/* Main Studio Stage */}
      <div className="mx-auto max-w-5xl rounded-b-3xl border border-border bg-muted/40 p-4 shadow-2xl shadow-indigo-500/10 sm:p-6">
        <div
          className={cn(
            "grid items-start gap-5",
            viewMode === "split"
              ? "lg:grid-cols-[1.45fr_0.55fr]"
              : viewMode === "desktop"
                ? "grid-cols-1"
                : "mx-auto max-w-xs grid-cols-1"
          )}
        >
          {/* Desktop Browser Frame */}
          {viewMode !== "mobile" && (
            <div
              className="overflow-hidden rounded-2xl border border-border shadow-xl transition-colors duration-300"
              style={{ background: tpl.bg, color: tpl.text }}
            >
              {/* Browser Window Top Chrome */}
              <div
                className="flex items-center justify-between border-b px-4 py-2.5 text-xs"
                style={{
                  borderColor: tpl.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)",
                  background: tpl.dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                </div>
                <div
                  className="flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[11px]"
                  style={{
                    background: tpl.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                    color: tpl.muted,
                  }}
                >
                  <Globe className="h-3 w-3" style={{ color: tpl.accent }} />
                  minisites.codelove.in/{tpl.handle}
                </div>
                <span
                  className="hidden rounded-md px-2 py-0.5 text-[10px] font-semibold sm:inline-block"
                  style={{
                    background: tpl.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
                    color: tpl.muted,
                  }}
                >
                  Desktop Layout
                </span>
              </div>

              {/* Cover Hero Banner inside Mini Website */}
              <div
                className="relative px-6 py-7 text-white"
                style={{ background: `linear-gradient(90deg, ${tpl.bannerGradient} 25%, ${tpl.bannerGradient}99 60%, transparent), url(${photo(tpl.banner)}) center/cover` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur">
                      <MapPin className="h-2.5 w-2.5" /> {tpl.location}
                    </span>
                    <h3 className="font-display mt-2 text-2xl font-bold tracking-tight">
                      {tpl.brand}
                    </h3>
                    <p className="mt-1 max-w-md text-xs text-white/90">{tpl.role}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-md">
                    <MessageCircle className="h-3.5 w-3.5" style={{ color: tpl.accent }} />
                    {tpl.ctaText}
                  </span>
                </div>
              </div>

              {/* Multi-Section Desktop Content */}
              <div className="grid gap-4 p-5 sm:grid-cols-12">
                {/* Stats Bar */}
                <div className="grid grid-cols-3 gap-2.5 sm:col-span-12">
                  {tpl.stats.map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl border p-2.5 text-center"
                      style={{
                        background: tpl.cardBg,
                        borderColor: tpl.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                      }}
                    >
                      <p className="font-display text-base font-bold" style={{ color: tpl.accent }}>
                        {s.value}
                      </p>
                      <p className="text-[10px]" style={{ color: tpl.muted }}>
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Story Words Block */}
                <div
                  className="rounded-xl border p-4 text-left sm:col-span-5"
                  style={{
                    background: tpl.cardBg,
                    borderColor: tpl.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                  }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: tpl.accent }}>
                    {tpl.storyTitle}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: tpl.muted }}>
                    {tpl.storyBody}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {tpl.gallery.map((g) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={g} src={photo(g)} alt="" className="h-12 min-w-0 flex-1 rounded-lg object-cover" />
                    ))}
                  </div>
                </div>

                {/* Product Showcase Grid + Review */}
                <div className="space-y-3 sm:col-span-7">
                  <div className="grid grid-cols-2 gap-2.5">
                    {tpl.products.map((prod) => (
                      <div
                        key={prod.name}
                        className="flex flex-col justify-between rounded-xl border p-3 text-left"
                        style={{
                          background: tpl.cardBg,
                          borderColor: tpl.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                        }}
                      >
                        <div>
                          <div
                            className="relative flex h-20 items-start justify-end overflow-hidden rounded-lg p-1.5"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photo(prod.img)} alt={prod.name} className="absolute inset-0 h-full w-full object-cover" />
                            <span
                              className="relative rounded-full px-2 py-0.5 text-[9px] font-bold"
                              style={{ background: tpl.cardBg, color: tpl.text }}
                            >
                              {prod.tag}
                            </span>
                          </div>
                          <p className="mt-2 line-clamp-1 text-xs font-semibold">{prod.name}</p>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs font-bold" style={{ color: tpl.accent }}>
                            {prod.price}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5" style={{ color: tpl.muted }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Review Snippet */}
                  <div
                    className="flex items-start gap-2.5 rounded-xl border p-3 text-left"
                    style={{
                      background: tpl.cardBg,
                      borderColor: tpl.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                    }}
                  >
                    <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                    <div>
                      <p className="text-[11px] leading-snug">&ldquo;{tpl.review.text}&rdquo;</p>
                      <p className="mt-1 text-[10px]" style={{ color: tpl.muted }}>
                        — {tpl.review.author}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Synced Mobile View Frame */}
          {viewMode !== "desktop" && (
            <div
              className={cn(
                "mx-auto w-full max-w-[260px] overflow-hidden rounded-[2rem] border-4 p-2.5 shadow-xl",
                viewMode === "split" ? "hidden lg:block" : "block"
              )}
              style={{
                borderColor: tpl.dark ? "#283044" : "#1e293b",
                background: tpl.bg,
                color: tpl.text,
              }}
            >
              <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-current opacity-20" />
              <div
                className="rounded-2xl px-3.5 py-4 text-left text-white"
                style={{ background: `linear-gradient(0deg, ${tpl.bannerGradient}ee 35%, ${tpl.bannerGradient}66), url(${photo(tpl.banner)}) center/cover` }}
              >
                <p className="text-[10px] font-semibold opacity-85">/{tpl.handle}</p>
                <p className="font-display mt-0.5 text-sm font-bold">{tpl.brand}</p>
                <p className="mt-1 line-clamp-2 text-[10px] opacity-90">{tpl.role}</p>
              </div>

              <div className="mt-2.5 space-y-2 text-left">
                {tpl.products.map((prod) => (
                  <div
                    key={prod.name}
                    className="flex items-center justify-between rounded-xl border px-3 py-2"
                    style={{
                      background: tpl.cardBg,
                      borderColor: tpl.dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.06)",
                    }}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-[11px] font-semibold">{prod.name}</p>
                      <p className="text-[10px]" style={{ color: tpl.muted }}>
                        {prod.tag}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold" style={{ color: tpl.accent }}>
                      {prod.price}
                    </span>
                  </div>
                ))}

                <div
                  className="rounded-xl border p-2.5"
                  style={{
                    background: tpl.cardBg,
                    borderColor: tpl.dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.06)",
                  }}
                >
                  <p className="text-[10px] font-bold" style={{ color: tpl.accent }}>
                    {tpl.storyTitle}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[10px]" style={{ color: tpl.muted }}>
                    {tpl.storyBody}
                  </p>
                </div>

                <div
                  className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold text-white"
                  style={{ background: tpl.accent }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {tpl.ctaText}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
