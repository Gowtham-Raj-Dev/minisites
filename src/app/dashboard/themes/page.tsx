"use client";

import { useRef, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Laptop,
  LayoutGrid,
  Palette as PaletteIcon,
  RotateCcw,
  Smartphone,
  Trash2,
  Type,
  Upload,
  Wand2,
} from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { useAppData } from "@/hooks/use-app-data";
import { PROFILE_FONT_OPTIONS, PROFILE_FONTS_URL, THEMES, getTheme, type Theme } from "@/lib/themes";
import { cn } from "@/lib/utils";
import type { CustomThemeConfig, ProfileData } from "@/lib/types";

const IMAGE_BACKGROUNDS = [
  { id: "img-1", name: "Abstract Fluid", url: "/bg-images/bg-1.webp" },
  { id: "img-2", name: "Deep Space", url: "/bg-images/bg-2.jpg" },
  { id: "img-3", name: "Misty Forest", url: "/bg-images/bg-3.avif" },
  { id: "img-4", name: "Mesh Gradient", url: "/bg-images/bg-4.jpg" },
  { id: "img-5", name: "Cyberpunk City", url: "/bg-images/bg-5.jpg" },
  { id: "img-6", name: "Clean Minimal", url: "/bg-images/bg-6.jpg" },
  { id: "img-7", name: "Aurora", url: "/bg-images/bg-7.jpg" },
  { id: "img-8", name: "Neon Lines", url: "/bg-images/bg-8.jpg" },
  { id: "img-9", name: "Dark Texture", url: "/bg-images/bg-9.webp" },
  { id: "img-10", name: "Liquid Color", url: "/bg-images/bg-10.jpg" },
];

const THEME_FILTERS = ["All", "Dark", "Light", "New"] as const;

const MOBILE_LAYOUT_OPTIONS: { id: NonNullable<ProfileData["mobileLayout"]>; label: string; desc: string }[] = [
  { id: "stack", label: "Classic Landing", desc: "Top nav bar, hero header & website sections" },
  { id: "compact", label: "Compact Store", desc: "Tight header & slim scannable service rows" },
  { id: "cards", label: "2-Col App Grid", desc: "Product/feature square grid cards on phone" },
  { id: "banner", label: "Cover Hero Sheet", desc: "Elevated sheet overlapping colored hero banner" },
  { id: "pills", label: "Capsule Menu", desc: "Rounded capsule CTAs & clean stacked blocks" },
  { id: "split-avatar", label: "Framed Intro Card", desc: "Left-aligned studio card + sections below" },
  { id: "list-minimal", label: "Editorial Index", desc: "Clean indexed list without heavy boxes" },
  { id: "showcase", label: "Spotlight Offer", desc: "Featured hero banner card + 2-column grid" },
  { id: "floating-card", label: "Glass Container", desc: "Floating framed mobile page shell" },
  { id: "zig-zag", label: "Split Flow", desc: "Alternating interactive callout rows" },
  { id: "icon-strip", label: "Quick Launch + Feed", desc: "Top 3 action tiles above website sections" },
  { id: "bold-brutal", label: "Architectural Bold", desc: "Crisp accent bar & sharp framed blocks" },
];

const DESKTOP_LAYOUT_OPTIONS: { id: NonNullable<ProfileData["desktopLayout"]>; label: string; desc: string }[] = [
  { id: "split", label: "Agency Split Hero", desc: "Website navbar + hero left, sections & store right" },
  { id: "bento", label: "SaaS Bento Website", desc: "Navbar + wide hero banner & modular Bento grid" },
  { id: "sidebar", label: "App Docs Studio", desc: "Sticky site sidebar + scrollable main webpage" },
  { id: "magazine", label: "Editorial Magazine", desc: "Bold masthead hero + widescreen 2-col sections" },
  { id: "centered", label: "One-Page Classic", desc: "Top navbar + centered landing page stack" },
  { id: "floating-split", label: "Framed Showcase", desc: "Elevated split-pane studio window" },
  { id: "top-bar", label: "Product Storefront", desc: "Store header + hero banner + 3-col catalog grid" },
  { id: "three-col", label: "Studio 3-Column", desc: "Centered hero header + 3-col section cards" },
  { id: "spotlight-desktop", label: "Full-Bleed Hero Site", desc: "Featured full-width banner + 3-col blocks" },
  { id: "minimal-dir", label: "Company Index", desc: "Brand overview left + structured directory right" },
  { id: "right-split", label: "Showcase Right Split", desc: "Wide sections left, sticky brand hero right" },
  { id: "wide-cards", label: "Widescreen Newsletter", desc: "Panoramic full-width editorial blocks" },
];

function MobileLayoutDiagram({ id }: { id: NonNullable<ProfileData["mobileLayout"]> }) {
  return (
    <div
      className={cn(
        "relative flex h-[64px] w-[44px] shrink-0 flex-col overflow-hidden rounded-lg border border-border/80 bg-background/80 p-1.5",
        id === "floating-card" && "bg-primary/10 ring-1 ring-primary/40",
        id === "bold-brutal" && "border-primary/70"
      )}
    >
      {id === "banner" && (
        <div className="brand-gradient -mx-1.5 -mt-1.5 mb-1 h-4 w-[calc(100%+12px)] shrink-0" />
      )}
      {id === "split-avatar" ? (
        <div className="mb-1.5 flex items-center gap-1 rounded border border-primary/30 bg-primary/10 p-1">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary/70" />
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="h-1 w-full rounded bg-foreground/50" />
            <span className="h-0.5 w-2/3 rounded bg-muted-foreground/40" />
          </div>
        </div>
      ) : id === "compact" ? (
        <div className="mb-1.5 flex items-center gap-1">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary/70" />
          <span className="h-1 flex-1 rounded bg-foreground/50" />
        </div>
      ) : id === "bold-brutal" ? (
        <div className="mb-1.5 flex flex-col gap-0.5 border-l-2 border-primary pl-1">
          <span className="h-2 w-2 rounded-full bg-primary/80" />
          <span className="h-1 w-5 rounded bg-foreground/60" />
        </div>
      ) : (
        <div className={`mb-1.5 flex flex-col items-center gap-0.5 ${id === "banner" ? "-mt-2.5" : ""}`}>
          <span className="h-3 w-3 rounded-full border border-background bg-primary/75" />
          <span className="h-1 w-5 rounded bg-foreground/45" />
        </div>
      )}

      {id === "cards" ? (
        <div className="grid flex-1 grid-cols-2 gap-1">
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
        </div>
      ) : id === "showcase" ? (
        <div className="grid flex-1 grid-cols-2 gap-1">
          <span className="col-span-2 h-3.5 rounded bg-primary/65" />
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
        </div>
      ) : id === "icon-strip" ? (
        <div className="flex flex-1 flex-col gap-1">
          <div className="grid grid-cols-3 gap-0.5">
            <span className="h-3 rounded-sm bg-primary/45" />
            <span className="h-3 rounded-sm bg-primary/45" />
            <span className="h-3 rounded-sm bg-primary/45" />
          </div>
          <span className="h-1.5 rounded bg-muted-foreground/25" />
          <span className="h-1.5 rounded bg-muted-foreground/25" />
        </div>
      ) : id === "zig-zag" ? (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 w-4/5 self-start rounded bg-primary/45" />
          <span className="h-2 w-4/5 self-end rounded bg-muted-foreground/35" />
          <span className="h-2 w-4/5 self-start rounded bg-primary/45" />
        </div>
      ) : id === "list-minimal" ? (
        <div className="flex flex-1 flex-col justify-between divide-y divide-border/80 rounded border border-border/60 px-1 py-0.5">
          <span className="h-1.5 w-full" />
          <span className="h-1.5 w-full" />
          <span className="h-1.5 w-full" />
        </div>
      ) : id === "pills" ? (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 rounded-full bg-primary/40" />
          <span className="h-2 rounded-full bg-muted-foreground/25" />
          <span className="h-2 rounded-full bg-muted-foreground/25" />
        </div>
      ) : id === "bold-brutal" ? (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 rounded-sm border border-primary/70 bg-background shadow-[2px_2px_0_0_currentColor] text-primary/70" />
          <span className="h-2 rounded-sm border border-primary/70 bg-background shadow-[2px_2px_0_0_currentColor] text-primary/70" />
        </div>
      ) : id === "compact" ? (
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 rounded bg-primary/30" />
          <span className="h-2 rounded bg-muted-foreground/25" />
          <span className="h-2 rounded bg-muted-foreground/25" />
        </div>
      )}
    </div>
  );
}

function DesktopLayoutDiagram({ id }: { id: NonNullable<ProfileData["desktopLayout"]> }) {
  return (
    <div
      className={cn(
        "mb-2.5 flex h-12 w-full overflow-hidden rounded-lg border border-border/80 bg-background/80 p-1.5",
        id === "floating-split" && "bg-primary/10 ring-1 ring-primary/35"
      )}
    >
      {id === "sidebar" ? (
        <div className="flex h-full w-full gap-1.5">
          <div className="flex w-1/3 flex-col items-start justify-center gap-1 rounded bg-primary/20 p-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/80" />
            <span className="h-1 w-4/5 rounded bg-foreground/50" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1 p-0.5">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "split" || id === "floating-split" ? (
        <div className="flex h-full w-full items-center gap-2 px-1">
          <div className="flex w-2/5 flex-col items-start gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/75" />
            <span className="h-1 w-full rounded bg-foreground/50" />
            <span className="h-0.5 w-2/3 rounded bg-muted-foreground/40" />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <span className="h-2 rounded bg-muted-foreground/30" />
            <span className="h-2 rounded bg-muted-foreground/25" />
            <span className="h-2 rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "right-split" ? (
        <div className="flex h-full w-full items-center gap-2 px-1">
          <div className="flex flex-1 flex-col gap-1">
            <span className="h-2 rounded bg-muted-foreground/30" />
            <span className="h-2 rounded bg-muted-foreground/25" />
            <span className="h-2 rounded bg-muted-foreground/25" />
          </div>
          <div className="flex w-2/5 flex-col items-start gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/75" />
            <span className="h-1 w-full rounded bg-foreground/50" />
            <span className="h-0.5 w-2/3 rounded bg-muted-foreground/40" />
          </div>
        </div>
      ) : id === "minimal-dir" ? (
        <div className="flex h-full w-full items-center gap-2 px-1">
          <div className="flex w-1/3 flex-col items-start gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/75" />
            <span className="h-1 w-full rounded bg-foreground/50" />
          </div>
          <div className="flex flex-1 flex-col justify-between divide-y divide-border/80 rounded border border-border/70 px-1.5 py-0.5">
            <span className="h-1.5 w-full" />
            <span className="h-1.5 w-full" />
            <span className="h-1.5 w-full" />
          </div>
        </div>
      ) : id === "bento" ? (
        <div className="flex h-full w-full flex-col gap-1">
          <div className="flex items-center gap-1.5 rounded bg-primary/20 px-1.5 py-1">
            <span className="h-2 w-2 rounded-full bg-primary/80" />
            <span className="h-1 w-8 rounded bg-foreground/50" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            <span className="col-span-2 rounded bg-muted-foreground/30" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "top-bar" ? (
        <div className="flex h-full w-full flex-col gap-1">
          <div className="flex items-center justify-between rounded bg-muted-foreground/20 px-1.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/80" />
            <span className="h-1 w-4 rounded bg-primary/50" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "three-col" ? (
        <div className="flex h-full w-full flex-col items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary/75" />
          <div className="grid w-full flex-1 grid-cols-3 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "spotlight-desktop" ? (
        <div className="flex h-full w-full flex-col gap-1">
          <span className="h-2.5 w-full rounded bg-primary/65" />
          <div className="grid flex-1 grid-cols-3 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "magazine" ? (
        <div className="flex h-full w-full flex-col items-center gap-1">
          <span className="h-1.5 w-10 rounded bg-primary/70" />
          <div className="h-px w-full bg-border" />
          <div className="grid w-full flex-1 grid-cols-2 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "wide-cards" ? (
        <div className="mx-auto flex h-full w-4/5 flex-col items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary/75" />
          <span className="h-2 w-full rounded bg-muted-foreground/30" />
          <span className="h-2 w-full rounded bg-muted-foreground/25" />
        </div>
      ) : (
        <div className="mx-auto flex h-full w-1/2 flex-col items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary/75" />
          <span className="h-1.5 w-full rounded bg-muted-foreground/30" />
          <span className="h-1.5 w-full rounded bg-muted-foreground/25" />
        </div>
      )}
    </div>
  );
}

const DESKTOP_COL_OPTIONS: { value: undefined | 1 | 2; label: string }[] = [
  { value: undefined, label: "Auto" },
  { value: 1, label: "1 Column" },
  { value: 2, label: "2 Columns" },
];

const BUTTON_SHAPE_OPTIONS: { value: undefined | ProfileData["buttonShape"]; label: string }[] = [
  { value: undefined, label: "Default" },
  { value: "pill", label: "Pill" },
  { value: "rounded", label: "Rounded" },
  { value: "square", label: "Square" },
];

const BUTTON_STYLE_OPTIONS: { value: NonNullable<ProfileData["buttonStyle"]>; label: string }[] = [
  { value: "default", label: "Theme Default" },
  { value: "solid", label: "Solid Accent" },
  { value: "glass", label: "Frosted Glass" },
  { value: "outline", label: "Outline" },
];

const AVATAR_SHAPE_OPTIONS: { value: NonNullable<ProfileData["avatarShape"]>; label: string }[] = [
  { value: "circle", label: "Circle" },
  { value: "rounded", label: "Rounded Square" },
];

const BG_EFFECT_OPTIONS: { value: NonNullable<ProfileData["backgroundStyle"]>; label: string }[] = [
  { value: "solid", label: "None" },
  { value: "bubbles", label: "Glow Orbs" },
  { value: "dots", label: "Dot Grid" },
  { value: "waves", label: "Waves" },
];

const CUSTOM_STARTERS: { name: string; config: Omit<CustomThemeConfig, "enabled"> }[] = [
  {
    name: "Indigo Night",
    config: {
      layout: "card",
      bgType: "gradient",
      bgColor: "#0f172a",
      bgGradientTo: "#312e81",
      bgAngle: 145,
      pattern: "none",
      coverColor: "#4f46e5",
      coverGradientTo: "#9333ea",
      cardBg: "#0b1120",
      cardOpacity: 72,
      textColor: "#f8fafc",
      mutedColor: "#a5b4fc",
      buttonBg: "#1e293b",
      buttonText: "#f8fafc",
      buttonBorder: "#4f46e5",
      buttonShadow: "glow",
      iconBg: "#312e81",
      accentColor: "#818cf8",
    },
  },
  {
    name: "Coral Sunset",
    config: {
      layout: "cover",
      bgType: "gradient",
      bgColor: "#fff7ed",
      bgGradientTo: "#ffe4e6",
      bgAngle: 180,
      pattern: "none",
      coverColor: "#fb923c",
      coverGradientTo: "#e11d48",
      cardBg: "#ffffff",
      cardOpacity: 85,
      textColor: "#431407",
      mutedColor: "#9a3412",
      buttonBg: "#ffffff",
      buttonText: "#431407",
      buttonBorder: "#fed7aa",
      buttonShadow: "soft",
      iconBg: "#ffedd5",
      accentColor: "#f97316",
    },
  },
  {
    name: "Mint Paper",
    config: {
      layout: "center",
      bgType: "solid",
      bgColor: "#ecfdf5",
      bgGradientTo: "#d1fae5",
      bgAngle: 160,
      pattern: "dots",
      coverColor: "#10b981",
      coverGradientTo: "#047857",
      cardBg: "#ffffff",
      cardOpacity: 90,
      textColor: "#064e3b",
      mutedColor: "#047857",
      buttonBg: "#ffffff",
      buttonText: "#064e3b",
      buttonBorder: "#064e3b",
      buttonShadow: "hard",
      iconBg: "#a7f3d0",
      accentColor: "#059669",
    },
  },
  {
    name: "Cyber Cyan",
    config: {
      layout: "center",
      bgType: "solid",
      bgColor: "#09090b",
      bgGradientTo: "#18181b",
      bgAngle: 135,
      pattern: "grid",
      coverColor: "#06b6d4",
      coverGradientTo: "#3b82f6",
      cardBg: "#18181b",
      cardOpacity: 80,
      textColor: "#ecfeff",
      mutedColor: "#22d3ee",
      buttonBg: "#111827",
      buttonText: "#ecfeff",
      buttonBorder: "#06b6d4",
      buttonShadow: "glow",
      iconBg: "#164e63",
      accentColor: "#22d3ee",
    },
  },
];

function firstHex(value: string | undefined, fallback: string): string {
  const match = value?.match(/#[0-9a-f]{3,6}/i);
  if (!match) return fallback;
  const h = match[0];
  if (h.length === 4) {
    return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }
  return h.slice(0, 7);
}

function themeToCustomConfig(theme: Theme): CustomThemeConfig {
  const isLight = theme.tag === "Light";
  return {
    enabled: true,
    layout: theme.layout,
    bgType: theme.background.includes("gradient(") ? "gradient" : "solid",
    bgColor: firstHex(theme.background, isLight ? "#f8fafc" : "#0b1026"),
    bgGradientTo: firstHex(theme.background.split(",")[1], isLight ? "#e2e8f0" : "#1e1b4b"),
    bgAngle: 145,
    pattern: theme.pattern?.includes("linear-gradient") ? "grid" : theme.pattern ? "dots" : "none",
    coverColor: firstHex(theme.cover, theme.accent),
    coverGradientTo: firstHex(theme.cover?.split(",")[1], theme.text),
    cardBg: firstHex(theme.card, isLight ? "#ffffff" : "#0f172a"),
    cardOpacity: 70,
    textColor: firstHex(theme.text, isLight ? "#111827" : "#f8fafc"),
    mutedColor: firstHex(theme.muted, theme.accent),
    buttonBg: theme.buttonBg === "transparent" ? (isLight ? "#ffffff" : "#111827") : firstHex(theme.buttonBg, isLight ? "#ffffff" : "#1e293b"),
    buttonText: firstHex(theme.buttonText, isLight ? "#111827" : "#f8fafc"),
    buttonBorder: firstHex(theme.buttonBorder, theme.accent),
    buttonShadow: theme.buttonShadow?.includes("4px 4px 0")
      ? "hard"
      : theme.buttonShadow?.includes("0 0 ")
        ? "glow"
        : theme.buttonShadow
          ? "soft"
          : "none",
    iconBg: firstHex(theme.iconBg, theme.accent),
    accentColor: firstHex(theme.accent, "#6366f1"),
  };
}

function ColorField({
  label,
  value,
  onChange,
  onCommit,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onCommit: (val: string) => void;
}) {
  const swatch = firstHex(value, "#6366f1");
  return (
    <div>
      <Label className="mb-1.5 block text-xs">{label}</Label>
      <div className="flex gap-2">
        <div className="relative shrink-0">
          <input
            type="color"
            value={swatch}
            onChange={(e) => onChange(e.target.value)}
            onBlur={(e) => onCommit(e.target.value)}
            className="absolute inset-0 h-9 w-11 cursor-pointer opacity-0"
            title={label}
          />
          <div
            className="flex h-9 w-11 items-center justify-center rounded-md border border-input shadow-sm"
            style={{ background: value || swatch }}
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onCommit(e.target.value)}
          className="h-9 text-xs font-mono"
        />
      </div>
    </div>
  );
}

export default function ThemesPage() {
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"colors" | "layouts" | "tokens" | "create" | "wallpapers">("colors");
  const [wallpaperSub, setWallpaperSub] = useState<"presets" | "uploads">("presets");
  const [themeFilter, setThemeFilter] = useState<(typeof THEME_FILTERS)[number]>("All");
  const toastTimer = useRef<number | null>(null);

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const currentTheme = getTheme(data.themeId);
  const customDraft: CustomThemeConfig = data.profile.customTheme ?? {
    ...themeToCustomConfig(currentTheme),
    enabled: false,
  };
  const filteredThemes =
    themeFilter === "All" ? THEMES : THEMES.filter((t) => t.tag === themeFilter);

  const notifyDebounced = (msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => showToast(msg), 420);
  };

  const patchProfile = (patch: Partial<ProfileData>, toastMsg?: string) => {
    update((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
    if (toastMsg) showToast(toastMsg);
  };

  const updateCustomTheme = (patch: Partial<CustomThemeConfig>, toastMsg?: string) => {
    update((prev) => {
      const base = prev.profile.customTheme ?? themeToCustomConfig(getTheme(prev.themeId));
      return {
        ...prev,
        profile: {
          ...prev.profile,
          customBg: "",
          customColor: "",
          customTheme: { ...base, ...patch, enabled: true },
        },
      };
    });
    if (toastMsg) notifyDebounced(toastMsg);
  };

  const resetAdvanced = () => {
    patchProfile(
      {
        fontFamily: "",
        buttonShape: undefined,
        buttonStyle: "default",
        avatarShape: "circle",
        mobileLayout: "stack",
        desktopLayout: "split",
        cardColumns: undefined,
        backgroundStyle: "solid",
        accentColor: "",
      },
      "Advanced options reset to theme defaults"
    );
  };

  const selectTheme = (id: string) => {
    const picked = getTheme(id);
    update((prev) => ({
      ...prev,
      themeId: id,
      profile: {
        ...prev.profile,
        customBg: "",
        customColor: "",
        bgOpacity: 0,
        bgBlur: 0,
        customTheme: prev.profile.customTheme
          ? { ...prev.profile.customTheme, enabled: false }
          : undefined,
      },
    }));
    showToast(`Theme switched to ${picked.name}`);
  };

  const selectImage = (url: string, label?: string) => {
    update((p) => ({
      ...p,
      profile: {
        ...p.profile,
        customBg: `url('${url}')`,
        backgroundStyle: "solid",
        customColor: "#ffffff",
        customTheme: p.profile.customTheme
          ? { ...p.profile.customTheme, enabled: false }
          : undefined,
      },
    }));
    showToast(label ? `Background image set to ${label}` : "Custom background image applied");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1080;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        update(p => {
          const prevImgs = p.profile.uploadedBgImages || [];
          // Put the new image at the start, keep up to 5 total
          const newImgs = [dataUrl, ...prevImgs].slice(0, 5);
          return {
            ...p,
            profile: {
              ...p.profile,
              uploadedBgImages: newImgs,
              customBg: `url('${dataUrl}')`,
              backgroundStyle: "solid",
              customColor: "#ffffff",
              customTheme: p.profile.customTheme
                ? { ...p.profile.customTheme, enabled: false }
                : undefined,
            }
          };
        });
        showToast("Background image uploaded & applied");
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const deleteUploadedImage = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    update(p => {
      const imgs = [...(p.profile.uploadedBgImages || [])];
      const removed = imgs.splice(index, 1)[0];
      const newProfile = { ...p.profile, uploadedBgImages: imgs };
      
      // If deleted image was active, switch to another upload or none
      if (newProfile.customBg?.includes(removed)) {
        newProfile.customBg = imgs.length > 0 ? `url('${imgs[0]}')` : "";
      }
      return { ...p, profile: newProfile };
    });
    showToast("Uploaded image removed");
  };

  const DESIGN_TOOLS = [
    { id: "colors", step: "01", label: "Site Themes", icon: PaletteIcon },
    { id: "layouts", step: "02", label: "Mobile & Desktop", icon: LayoutGrid },
    { id: "tokens", step: "03", label: "Fonts & Buttons", icon: Type },
    { id: "create", step: "04", label: "Custom Studio", icon: Wand2 },
    { id: "wallpapers", step: "05", label: "Wallpapers", icon: ImageIcon },
  ] as const;

  return (
    <div className="space-y-6">
      <link rel="stylesheet" href={PROFILE_FONTS_URL} />

      {/* Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Design &amp; Layout Studio</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Customize colors, separate Mobile &amp; Desktop website layouts, typography, and custom styles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium">
            <PaletteIcon className="h-3.5 w-3.5 text-primary" />
            {customDraft.enabled ? "Custom Theme" : currentTheme.name}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium capitalize">
            <Smartphone className="h-3.5 w-3.5 text-primary" />
            {data.profile.mobileLayout || "stack"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium capitalize">
            <Laptop className="h-3.5 w-3.5 text-primary" />
            {data.profile.desktopLayout || "bento"}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={resetAdvanced}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </div>

      {/* 2-Column Studio Workspace + Sticky Website Preview */}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          {/* Sub-tool Switcher Bar */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5">
            {DESIGN_TOOLS.map((tool) => {
              const active = activeTab === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTab(tool.id)}
                  className={cn(
                    "flex flex-1 min-w-[120px] cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <tool.icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tool.label}</span>
                </button>
              );
            })}
          </div>
          {activeTab === "colors" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {THEME_FILTERS.map((tag) => {
                    const count = tag === "All" ? THEMES.length : THEMES.filter((t) => t.tag === tag).length;
                    const selected = themeFilter === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setThemeFilter(tag)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        )}
                      >
                        {tag} ({count})
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs text-muted-foreground">
                  {THEMES.length} curated palettes
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredThemes.map((theme) => {
                  const active = data.themeId === theme.id && !data.profile.customBg && !customDraft.enabled;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => selectTheme(theme.id)}
                      className={cn(
                        "group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all",
                        active
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-border bg-card hover:border-primary/40"
                      )}
                    >
                      {/* Architectural Website Swatch Specimen (not a repeated LinkinBio phone) */}
                      <div
                        className="relative flex h-36 flex-col justify-between overflow-hidden p-3.5"
                        style={{ background: theme.background, color: theme.text, fontFamily: theme.font }}
                      >
                        {theme.pattern && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{ backgroundImage: theme.pattern, backgroundSize: "12px 12px" }}
                          />
                        )}
                        <div className="relative flex items-center justify-between">
                          <span
                            className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                            style={{ background: theme.buttonBg, color: theme.text, border: theme.buttonBorder }}
                          >
                            {theme.layout}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="h-3.5 w-3.5 rounded-full border border-white/25" style={{ background: theme.accent }} />
                            <span className="h-3.5 w-3.5 rounded-full border border-white/25" style={{ background: theme.buttonBg }} />
                          </div>
                        </div>

                        <div className="relative space-y-2">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className="text-2xl font-bold leading-none"
                              style={{ fontFamily: theme.headingFont || theme.font }}
                            >
                              Aa
                            </span>
                            <span className="truncate text-[10px] font-medium" style={{ color: theme.muted }}>
                              {theme.shape} · {theme.tag}
                            </span>
                          </div>
                          <div
                            className="flex items-center justify-between px-2.5 py-1.5 text-[10px] font-semibold"
                            style={{
                              background: theme.buttonBg,
                              color: theme.buttonText,
                              border: theme.buttonBorder,
                              borderRadius: theme.shape === "pill" ? "9999px" : theme.shape === "rounded" ? "8px" : "3px",
                            }}
                          >
                            <span>Primary Action</span>
                            <span className="h-2 w-2 rounded-full" style={{ background: theme.accent }} />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-border bg-card px-3.5 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{theme.name}</p>
                          <p className="truncate text-[11px] text-muted-foreground">{theme.description}</p>
                        </div>
                        {active && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        {activeTab === "create" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold tracking-tight">Design Your Own Theme</h2>
                    {customDraft.enabled && (
                      <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Customize every color, gradient, layout, card and button style live.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateCustomTheme(themeToCustomConfig(currentTheme), `Loaded ${currentTheme.name} colors as starter`)
                    }
                  >
                    Copy from {currentTheme.name}
                  </Button>
                  {customDraft.enabled && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => selectTheme(data.themeId)}
                    >
                      Disable Custom
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <Label className="mb-2 block text-xs">Quick Starters</Label>
                <div className="flex flex-wrap gap-2">
                  {CUSTOM_STARTERS.map((starter) => (
                    <button
                      key={starter.name}
                      type="button"
                      onClick={() =>
                        updateCustomTheme(starter.config, `Applied "${starter.name}" custom starter`)
                      }
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/50"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/20"
                        style={{
                          background:
                            starter.config.bgType === "gradient"
                              ? `linear-gradient(${starter.config.bgAngle}deg, ${starter.config.bgColor}, ${starter.config.bgGradientTo})`
                              : starter.config.bgColor,
                        }}
                      />
                      {starter.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h3 className="font-semibold tracking-tight">Layout &amp; Background</h3>

              <div>
                <Label className="mb-2 block">Page Layout</Label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "center", label: "Centered" },
                      { id: "cover", label: "Cover Banner" },
                      { id: "card", label: "Floating Card" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCustomTheme({ layout: opt.id }, `Custom layout set to ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        customDraft.layout === opt.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Background Fill</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(
                    [
                      { id: "solid", label: "Solid Color" },
                      { id: "gradient", label: "Gradient" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCustomTheme({ bgType: opt.id }, `Background set to ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        customDraft.bgType === opt.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <ColorField
                    label={customDraft.bgType === "gradient" ? "Gradient Start" : "Background Color"}
                    value={customDraft.bgColor}
                    onChange={(v) => updateCustomTheme({ bgColor: v })}
                    onCommit={(v) => showToast(`Background color updated (${v})`)}
                  />
                  {customDraft.bgType === "gradient" && (
                    <ColorField
                      label="Gradient End"
                      value={customDraft.bgGradientTo}
                      onChange={(v) => updateCustomTheme({ bgGradientTo: v })}
                      onCommit={(v) => showToast(`Gradient end updated (${v})`)}
                    />
                  )}
                </div>

                {customDraft.bgType === "gradient" && (
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs">
                      <Label>Gradient Angle</Label>
                      <span className="text-muted-foreground">{customDraft.bgAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={customDraft.bgAngle}
                      onChange={(e) => updateCustomTheme({ bgAngle: parseInt(e.target.value, 10) })}
                      onMouseUp={() => showToast(`Gradient angle set to ${customDraft.bgAngle}°`)}
                      onTouchEnd={() => showToast(`Gradient angle set to ${customDraft.bgAngle}°`)}
                      className="w-full cursor-pointer accent-primary"
                    />
                  </div>
                )}
              </div>

              <div>
                <Label className="mb-2 block">Background Pattern</Label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "none", label: "None" },
                      { id: "dots", label: "Dots" },
                      { id: "grid", label: "Grid" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCustomTheme({ pattern: opt.id }, `Background pattern: ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        customDraft.pattern === opt.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {customDraft.layout === "card" && (
                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  <ColorField
                    label="Card Color"
                    value={customDraft.cardBg}
                    onChange={(v) => updateCustomTheme({ cardBg: v })}
                    onCommit={(v) => showToast(`Card color updated (${v})`)}
                  />
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <Label>Card Opacity</Label>
                      <span className="text-muted-foreground">{customDraft.cardOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min="25"
                      max="100"
                      value={customDraft.cardOpacity}
                      onChange={(e) => updateCustomTheme({ cardOpacity: parseInt(e.target.value, 10) })}
                      onMouseUp={() => showToast(`Card opacity set to ${customDraft.cardOpacity}%`)}
                      onTouchEnd={() => showToast(`Card opacity set to ${customDraft.cardOpacity}%`)}
                      className="w-full cursor-pointer accent-primary"
                    />
                  </div>
                </div>
              )}

              {customDraft.layout === "cover" && (
                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  <ColorField
                    label="Cover Banner Start"
                    value={customDraft.coverColor}
                    onChange={(v) => updateCustomTheme({ coverColor: v })}
                    onCommit={(v) => showToast(`Cover banner updated (${v})`)}
                  />
                  <ColorField
                    label="Cover Banner End"
                    value={customDraft.coverGradientTo}
                    onChange={(v) => updateCustomTheme({ coverGradientTo: v })}
                    onCommit={(v) => showToast(`Cover banner updated (${v})`)}
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h3 className="font-semibold tracking-tight">Text &amp; Button Colors</h3>

              <div className="grid gap-3 sm:grid-cols-3">
                <ColorField
                  label="Text Color"
                  value={customDraft.textColor}
                  onChange={(v) => updateCustomTheme({ textColor: v })}
                  onCommit={(v) => showToast(`Text color updated (${v})`)}
                />
                <ColorField
                  label="Handle / Muted"
                  value={customDraft.mutedColor}
                  onChange={(v) => updateCustomTheme({ mutedColor: v })}
                  onCommit={(v) => showToast(`Muted text updated (${v})`)}
                />
                <ColorField
                  label="Accent / Ring"
                  value={customDraft.accentColor}
                  onChange={(v) => updateCustomTheme({ accentColor: v })}
                  onCommit={(v) => showToast(`Accent color updated (${v})`)}
                />
              </div>

              <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <ColorField
                  label="Button Fill"
                  value={customDraft.buttonBg}
                  onChange={(v) => updateCustomTheme({ buttonBg: v })}
                  onCommit={(v) => showToast(`Button background updated (${v})`)}
                />
                <ColorField
                  label="Button Text"
                  value={customDraft.buttonText}
                  onChange={(v) => updateCustomTheme({ buttonText: v })}
                  onCommit={(v) => showToast(`Button text color updated (${v})`)}
                />
                <ColorField
                  label="Button Border"
                  value={customDraft.buttonBorder}
                  onChange={(v) => updateCustomTheme({ buttonBorder: v })}
                  onCommit={(v) => showToast(`Button border updated (${v})`)}
                />
                <ColorField
                  label="Icon Tile Color"
                  value={customDraft.iconBg}
                  onChange={(v) => updateCustomTheme({ iconBg: v })}
                  onCommit={(v) => showToast(`Icon tile color updated (${v})`)}
                />
              </div>

              <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-2 block">Button Shadow</Label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "none", label: "None" },
                        { id: "soft", label: "Soft" },
                        { id: "glow", label: "Glow" },
                        { id: "hard", label: "Hard 3D" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateCustomTheme({ buttonShadow: opt.id }, `Button shadow: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                          customDraft.buttonShadow === opt.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Button Corners</Label>
                  <div className="flex flex-wrap gap-2">
                    {BUTTON_SHAPE_OPTIONS.map((opt) => {
                      const selected = data.profile.buttonShape === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => patchProfile({ buttonShape: opt.value }, `Button corners: ${opt.label}`)}
                          className={cn(
                            "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary/40"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

          {activeTab === "layouts" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold tracking-tight">Mobile Design</h2>
                  <p className="text-xs text-muted-foreground">
                    Choose how your page looks on phones (use the Mobile preview toggle on the right).
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={resetAdvanced}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset All
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {MOBILE_LAYOUT_OPTIONS.map((opt) => {
                  const selected = (data.profile.mobileLayout || "stack") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patchProfile({ mobileLayout: opt.id }, `Mobile design set to ${opt.label}`)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <MobileLayoutDiagram id={opt.id} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold">{opt.label}</p>
                          {selected && (
                            <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div>
                <h2 className="font-semibold tracking-tight">Desktop Website Architecture</h2>
                <p className="text-xs text-muted-foreground">
                  Pick how visitors experience your website on laptops and monitors (use Desktop preview on the right).
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {DESKTOP_LAYOUT_OPTIONS.map((opt) => {
                  const selected = (data.profile.desktopLayout || "split") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patchProfile({ desktopLayout: opt.id }, `Desktop design set to ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <DesktopLayoutDiagram id={opt.id} />
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="truncate text-sm font-semibold">{opt.label}</p>
                        {selected && (
                          <span className="shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-primary-foreground">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {!["centered", "minimal-dir", "wide-cards"].includes(data.profile.desktopLayout || "split") && (
                <div>
                  <Label className="mb-2 block">Content Grid Columns</Label>
                  <div className="flex flex-wrap gap-2">
                    {DESKTOP_COL_OPTIONS.map((opt) => {
                      const selected = data.profile.cardColumns === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => patchProfile({ cardColumns: opt.value }, `Grid columns set to ${opt.label}`)}
                          className={cn(
                            "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary/40"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
          )}

          {activeTab === "tokens" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h2 className="font-semibold tracking-tight">Typography &amp; Avatar</h2>
              <div>
                <Label className="mb-2 block">Font Family</Label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PROFILE_FONT_OPTIONS.map((font) => {
                    const selected = (data.profile.fontFamily || "") === font.id;
                    return (
                      <button
                        key={font.label}
                        type="button"
                        onClick={() => patchProfile({ fontFamily: font.id }, `Font updated to ${font.label}`)}
                        className={cn(
                          "cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all",
                          selected
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <span
                          className="block text-lg font-bold leading-none"
                          style={{ fontFamily: font.id ? `'${font.id}', sans-serif` : currentTheme.font }}
                        >
                          {font.preview}
                        </span>
                        <span className="mt-1.5 block truncate text-xs font-medium">{font.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Avatar Shape</Label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_SHAPE_OPTIONS.map((opt) => {
                    const selected = (data.profile.avatarShape || "circle") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => patchProfile({ avatarShape: opt.value }, `Avatar shape set to ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h2 className="font-semibold tracking-tight">Buttons &amp; Effects</h2>
              <div>
                <Label className="mb-2 block">Button Corners</Label>
                <div className="flex flex-wrap gap-2">
                  {BUTTON_SHAPE_OPTIONS.map((opt) => {
                    const selected = data.profile.buttonShape === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => patchProfile({ buttonShape: opt.value }, `Button corners: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Button Surface Style</Label>
                <div className="flex flex-wrap gap-2">
                  {BUTTON_STYLE_OPTIONS.map((opt) => {
                    const selected = (data.profile.buttonStyle || "default") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => patchProfile({ buttonStyle: opt.value }, `Button surface: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Background Overlay Effect</Label>
                <div className="flex flex-wrap gap-2">
                  {BG_EFFECT_OPTIONS.map((opt) => {
                    const selected = (data.profile.backgroundStyle || "solid") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => patchProfile({ backgroundStyle: opt.value }, `Overlay effect: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label>Custom Accent Color</Label>
                  {data.profile.accentColor && (
                    <button
                      type="button"
                      onClick={() => patchProfile({ accentColor: "" }, "Custom accent color cleared")}
                      className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <input
                      type="color"
                      value={data.profile.accentColor?.startsWith("#") ? data.profile.accentColor.slice(0, 7) : currentTheme.accent}
                      onChange={(e) => patchProfile({ accentColor: e.target.value })}
                      onBlur={(e) => showToast(`Accent color updated (${e.target.value})`)}
                      className="absolute inset-0 h-9 w-12 cursor-pointer opacity-0"
                      title="Choose accent color"
                    />
                    <div
                      className="flex h-9 w-12 items-center justify-center rounded-md border border-input shadow-sm"
                      style={{ background: data.profile.accentColor || currentTheme.accent }}
                    />
                  </div>
                  <Input
                    placeholder={`Theme default (${currentTheme.accent})`}
                    value={data.profile.accentColor || ""}
                    onChange={(e) => patchProfile({ accentColor: e.target.value })}
                    onBlur={(e) => e.target.value && showToast(`Accent color updated (${e.target.value})`)}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {["#2563eb", "#06b6d4", "#7c3aed", "#f43f5e", "#10b981", "#f59e0b", "#000000"].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => patchProfile({ accentColor: hex }, `Accent color set to ${hex}`)}
                      className={cn(
                        "h-6 w-6 cursor-pointer rounded-full border transition-transform hover:scale-110",
                        data.profile.accentColor?.toLowerCase() === hex
                          ? "border-foreground ring-2 ring-primary/50 ring-offset-1 ring-offset-background"
                          : "border-white/20"
                      )}
                      style={{ background: hex }}
                      title={`Use ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          )}

          {activeTab === "wallpapers" && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWallpaperSub("presets")}
                className={cn(
                  "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  wallpaperSub === "presets"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                Curated Wallpapers ({IMAGE_BACKGROUNDS.length})
              </button>
              <button
                type="button"
                onClick={() => setWallpaperSub("uploads")}
                className={cn(
                  "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  wallpaperSub === "uploads"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                Your Uploads ({data.profile.uploadedBgImages?.length || 0}/5)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {wallpaperSub === "uploads" ? (
            <>
              {(!data.profile.uploadedBgImages || data.profile.uploadedBgImages.length < 5) && (
                <label className="group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-border text-left transition-all hover:border-primary/50 hover:bg-muted/50">
                  <input
                    type="file"
                    accept="image/jpeg, image/png, image/webp"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <div className="flex h-32 flex-col items-center justify-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary">
                      <Upload className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
                      Upload New Image
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-card px-3 py-2.5 border-t border-border/50">
                    <span className="text-sm font-medium">
                      {(data.profile.uploadedBgImages?.length || 0)} / 5 Uploads
                    </span>
                  </div>
                </label>
              )}

              {data.profile.uploadedBgImages?.map((imgUrl, idx) => {
                const isActive = data.profile.customBg?.includes(imgUrl);
                return (
                  <div
                    key={idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectImage(imgUrl, `Upload ${idx + 1}`)}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-2xl border-2 text-left transition-all",
                      isActive
                        ? "border-primary shadow-lg shadow-primary/20"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div
                      className="h-32 bg-cover bg-center"
                      style={{ backgroundImage: `url('${imgUrl}')` }}
                    />
                    <button
                      onClick={(e) => deleteUploadedImage(e, idx)}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-all hover:bg-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="flex items-center justify-between bg-card px-3 py-2.5">
                      <span className="text-sm font-medium">Upload {idx + 1}</span>
                      {isActive && (
                        <span className="brand-gradient flex h-5 w-5 items-center justify-center rounded-full">
                          <Check className="h-3 w-3 text-white" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            IMAGE_BACKGROUNDS.map((img) => {
                const isActiveImage = data.profile.customBg?.includes(img.url);
                return (
                  <button
                    key={img.id}
                    onClick={() => selectImage(img.url, img.name)}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-2xl border-2 text-left transition-all",
                      isActiveImage
                        ? "border-primary shadow-lg shadow-primary/20"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div
                      className="h-32 bg-cover bg-center"
                      style={{ backgroundImage: `url('${img.url}')` }}
                    />
                    <div className="flex items-center justify-between bg-card px-3 py-2.5">
                      <span className="text-sm font-medium">{img.name}</span>
                      {isActiveImage && (
                        <span className="brand-gradient flex h-5 w-5 items-center justify-center rounded-full">
                          <Check className="h-3 w-3 text-white" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
          )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h2 className="font-semibold tracking-tight">Image Adjustments</h2>
            
            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between mb-1.5">
                  <Label>Background Dimming</Label>
                  <span className="text-xs text-muted-foreground">{data.profile.bgOpacity || 0}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  className="w-full cursor-pointer accent-primary" 
                  value={data.profile.bgOpacity || 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    update(p => ({...p, profile: {...p.profile, bgOpacity: val}}));
                    notifyDebounced(`Background dimming set to ${val}%`);
                  }}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">Darken images to make white text easier to read.</p>
              </div>
              
              <div>
                <div className="flex justify-between mb-1.5">
                  <Label>Background Blur</Label>
                  <span className="text-xs text-muted-foreground">{data.profile.bgBlur || 0}px</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="20" 
                  className="w-full cursor-pointer accent-primary" 
                  value={data.profile.bgBlur || 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    update(p => ({...p, profile: {...p.profile, bgBlur: val}}));
                    notifyDebounced(`Background blur set to ${val}px`);
                  }}
                />
              </div>
              
              <div className="pt-2">
                <div className="flex justify-between mb-1.5">
                  <Label>Manual X Position (Left/Right)</Label>
                  <span className="text-xs text-muted-foreground">
                    {(() => {
                      const v = parseInt(data.profile.bgPosition?.split(' ')[0] || "50");
                      return isNaN(v) ? 50 : v;
                    })()}%
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  className="w-full cursor-pointer accent-primary" 
                  value={(() => {
                    const v = parseInt(data.profile.bgPosition?.split(' ')[0] || "50");
                    return isNaN(v) ? 50 : v;
                  })()}
                  onChange={(e) => {
                    const y = data.profile.bgPosition?.split(' ')[1] || "50%";
                    update(p => ({...p, profile: {...p.profile, bgPosition: `${e.target.value}% ${y}`}}));
                    notifyDebounced(`Image horizontal position set to ${e.target.value}%`);
                  }}
                />
              </div>
              
              <div className="pt-2">
                <div className="flex justify-between mb-1.5">
                  <Label>Manual Y Position (Up/Down)</Label>
                  <span className="text-xs text-muted-foreground">
                    {(() => {
                      const v = parseInt(data.profile.bgPosition?.split(' ')[1] || "50");
                      return isNaN(v) ? 50 : v;
                    })()}%
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  className="w-full cursor-pointer accent-primary" 
                  value={(() => {
                    const v = parseInt(data.profile.bgPosition?.split(' ')[1] || "50");
                    return isNaN(v) ? 50 : v;
                  })()}
                  onChange={(e) => {
                    const x = data.profile.bgPosition?.split(' ')[0] || "50%";
                    update(p => ({...p, profile: {...p.profile, bgPosition: `${x} ${e.target.value}%`}}));
                    notifyDebounced(`Image vertical position set to ${e.target.value}%`);
                  }}
                />
              </div>

              <div className="pt-2">
                <Label>Custom Text Color</Label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative shrink-0">
                    <input 
                      type="color" 
                      value={data.profile.customColor?.startsWith("#") ? data.profile.customColor.slice(0, 7) : "#ffffff"}
                      onChange={(e) => update(p => ({...p, profile: {...p.profile, customColor: e.target.value}}))}
                      onBlur={(e) => showToast(`Custom text color updated (${e.target.value})`)}
                      className="absolute inset-0 h-9 w-12 cursor-pointer opacity-0"
                      title="Choose color"
                    />
                    <div 
                      className="flex h-9 w-12 items-center justify-center rounded-md border border-input shadow-sm"
                      style={{ background: data.profile.customColor || "#ffffff" }}
                    />
                  </div>
                  <Input 
                    placeholder="e.g. #ffffff or white" 
                    value={data.profile.customColor || ""}
                    onChange={(e) => update(p => ({...p, profile: {...p.profile, customColor: e.target.value}}))}
                    onBlur={(e) => e.target.value && showToast(`Custom text color updated (${e.target.value})`)}
                  />
                </div>
              </div>
            </div>
          </div>
          </div>
          )}
        </div>

        <PreviewFrame data={data} />
      </div>
    </div>
  );
}
