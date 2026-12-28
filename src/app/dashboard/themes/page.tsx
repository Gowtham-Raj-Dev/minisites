"use client";

import { useMemo, useState } from "react";
import { Check, Image as ImageIcon, LayoutTemplate, Palette, RotateCcw, Search, Sparkles, Trash2, Type, Upload } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { DesignShots } from "@/components/designs/device-pair";
import { SectionTemplatePair } from "@/components/designs/section-template-pair";
import { UseDesignModal } from "@/components/designs/use-design-modal";
import { useAppData } from "@/hooks/use-app-data";
import {
  ALL_FONTS_URL,
  PROFILE_FONT_OPTIONS,
  TEMPLATE_CATEGORIES,
  THEMES,
  categoryOf,
  getTheme,
  type SiteTemplate,
  type TemplateCategory,
} from "@/lib/themes";
import { DESIGNS, activeDesign, getDesign, type SiteDesign } from "@/lib/designs";
import { sampleData } from "@/lib/site-samples";
import { cn } from "@/lib/utils";
import { useImagePicker } from "@/components/builder/image-picker";
import { isImageRef, useImageSrc } from "@/lib/site-images";
import type { AppData, ProfileData } from "@/lib/types";

const HERO_IMAGES = [
  { name: "Abstract Fluid", url: "/bg-images/bg-1.webp" },
  { name: "Deep Space", url: "/bg-images/bg-2.jpg" },
  { name: "Misty Forest", url: "/bg-images/bg-3.avif" },
  { name: "Mesh Gradient", url: "/bg-images/bg-4.jpg" },
  { name: "City Lights", url: "/bg-images/bg-5.jpg" },
  { name: "Clean Minimal", url: "/bg-images/bg-6.jpg" },
  { name: "Aurora", url: "/bg-images/bg-7.jpg" },
  { name: "Neon Lines", url: "/bg-images/bg-8.jpg" },
  { name: "Dark Texture", url: "/bg-images/bg-9.webp" },
  { name: "Liquid Color", url: "/bg-images/bg-10.jpg" },
];

const ACCENTS = [
  "#1d4ed8", "#6366f1", "#7c3aed", "#db2777", "#e11d48", "#dc2626",
  "#ea580c", "#d97706", "#ca8a04", "#65a30d", "#059669", "#0d9488",
  "#0891b2", "#0f172a", "#78716c", "#ffffff",
];

type Tab = "designs" | "templates" | "style";
type ContentMode = "sample" | "mine";

function TemplateCard({
  template,
  data,
  active,
  onSelect,
}: {
  template: SiteTemplate;
  data: AppData;
  active: boolean;
  onSelect: () => void;
}) {
  const cat = categoryOf(template);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      aria-pressed={active}
      className={cn(
        "group cursor-pointer overflow-hidden rounded-2xl border bg-card text-left transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-primary/40",
      )}
    >
      <div className="relative">
        <div className="border-b border-border bg-muted p-[4%]">
          <SectionTemplatePair template={template} data={data} />
        </div>
        {active ? (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground shadow">
            <Check className="h-3 w-3" /> Active
          </span>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/35 group-hover:opacity-100">
            <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black shadow-lg">Use this template</span>
          </span>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 p-3.5">
        <div className="min-w-0">
          <p className="truncate font-semibold tracking-tight">{template.name}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {cat.label} · {template.tag}
          </p>
        </div>
        <span className="flex shrink-0 -space-x-1.5 pt-0.5" aria-hidden>
          {[template.colors.bg, template.colors.accent, template.colors.text].map((col, i) => (
            <span key={i} className="h-4 w-4 rounded-full border border-border" style={{ background: col }} />
          ))}
        </span>
      </div>
      <p className="line-clamp-2 px-3.5 pb-3.5 text-xs leading-relaxed text-muted-foreground">{template.description}</p>
    </div>
  );
}

function DesignCard({ design, active, onUse }: { design: SiteDesign; active: boolean; onUse: () => void }) {
  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-card",
        active ? "border-primary ring-2 ring-primary/40" : "border-border transition-colors hover:border-primary/40",
      )}
    >
      <div className="relative border-b border-border bg-muted p-[4%]">
        <DesignShots design={design} />
        {active && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground shadow">
            <Check className="h-3 w-3" /> On your site
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <p className="font-semibold tracking-tight">{design.name}</p>
        <p className="text-xs text-muted-foreground">{design.kind}</p>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{design.description}</p>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {active ? (
            <Link href="/dashboard/sections" className={buttonVariants({ size: "sm" })}>
              Edit words and photos
            </Link>
          ) : (
            <Button type="button" size="sm" onClick={onUse}>
              Use this design
            </Button>
          )}
          <Link href={`/templates/${design.id}`} target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}>
            See it live
          </Link>
        </div>
      </div>
    </div>
  );
}

/** ?design=<id> or ?template=<id>: the template picked on the public Templates page. */
function readPick() {
  const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const template = params.get("template");
  return { design: getDesign(params.get("design")), template: THEMES.find((t) => t.id === template) };
}

export default function ThemesPage() {
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const { confirm, dialog: confirmDialog } = useConfirm();
  const [pick] = useState(readPick);
  const [tab, setTab] = useState<Tab>(pick.template ? "templates" : "designs");
  const [using, setUsing] = useState<SiteDesign | null>(pick.design ?? null);
  const [category, setCategory] = useState<TemplateCategory | "all">(pick.template?.category ?? "all");
  const [tone, setTone] = useState<"all" | "Light" | "Dark">("all");
  const [query, setQuery] = useState("");
  const [contentMode, setContentMode] = useState<ContentMode>("sample");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THEMES.filter(
      (t) =>
        (category === "all" || t.category === category) &&
        (tone === "all" || t.tag === tone) &&
        (!q || `${t.name} ${t.description} ${categoryOf(t).label}`.toLowerCase().includes(q)),
    );
  }, [category, tone, query]);

  // Every template is shown with its own sample business and photos.
  const samples = useMemo(() => new Map<string, AppData>(THEMES.map((t) => [t.id, sampleData(t.category, t.id)])), []);

  const picker = useImagePicker();
  const heroUrl = data?.profile.customBg?.match(/url\(\s*['"]?(.*?)['"]?\s*\)/)?.[1] ?? "";
  const heroSrc = useImageSrc(heroUrl);

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const current = getTheme(data.themeId);
  const heroIsOwn = isImageRef(heroUrl);
  const hasHeroSection = (data.sections ?? []).some((s) => s.type === "hero_banner" && s.enabled !== false && s.bannerImage);

  const patchProfile = (patch: Partial<ProfileData>, msg?: string) => {
    update((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    if (msg) showToast(msg);
  };

  const isCustom = data.profile.buildMode === "custom" || data.profile.buildMode === "folder";
  const design = activeDesign(data.profile);

  const selectTemplate = async (t: SiteTemplate) => {
    if (
      isCustom &&
      !(await confirm({
        title: `Switch your site to ${t.name}?`,
        message: `Your site shows ${design ? `the ${design.name} design` : "your own code"} now. It stays saved, and you can switch back on the Website Builder page.`,
        confirmLabel: "Switch",
        tone: "default",
      }))
    )
      return;
    update((prev) => ({ ...prev, themeId: t.id, profile: isCustom ? { ...prev.profile, buildMode: "template" } : prev.profile }));
    showToast(`Template changed to ${t.name}`);
  };

  const setHeroImage = (url: string, label: string) => patchProfile({ customBg: url ? `url('${url}')` : "" }, label);

  const chooseHeroPhoto = () => picker.pick((src) => setHeroImage(src, "Hero image applied"), heroUrl);

  const removeUpload = (index: number) => {
    update((p) => {
      const imgs = [...(p.profile.uploadedBgImages ?? [])];
      const [removed] = imgs.splice(index, 1);
      const wasActive = removed && p.profile.customBg?.includes(removed);
      return { ...p, profile: { ...p.profile, uploadedBgImages: imgs, customBg: wasActive ? "" : p.profile.customBg } };
    });
    showToast("Image removed");
  };

  const resetStyle = () =>
    patchProfile({ accentColor: "", fontFamily: "", customBg: "" }, "Colours, font and image reset to the template");

  const thumbData = (t: SiteTemplate): AppData =>
    contentMode === "mine" ? data : (samples.get(t.id) as AppData);

  const TABS = [
    { id: "designs" as const, label: `Designer (${DESIGNS.length})`, icon: Sparkles },
    { id: "templates" as const, label: `Sections (${THEMES.length})`, icon: LayoutTemplate },
    { id: "style" as const, label: "Colour, font & image", icon: Palette },
  ];

  return (
    <div className="space-y-6">
      <link rel="stylesheet" href={ALL_FONTS_URL} />
      {picker.modal}
      {confirmDialog}
      {using && <UseDesignModal key={using.id} design={using} data={data} update={update} onClose={() => setUsing(null)} />}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Website Templates</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every template on desktop and phone. Designer templates are finished pages in HTML and CSS, section templates use the blocks you added.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium">
          <span
            className="h-3 w-3 rounded-full"
            style={{ background: design ? design.colors[0] : data.profile.accentColor || current.colors.accent }}
          />
          Using <strong className="font-semibold">{design ? design.name : isCustom ? "your own code" : current.name}</strong>
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="flex gap-1.5 rounded-2xl border border-border bg-card p-1.5">
            {TABS.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                className={cn(
                  "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition-all sm:px-3",
                  tab === tb.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <tb.icon className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
                {tb.label}
              </button>
            ))}
          </div>

          {tab === "designs" && (
            <div className="grid gap-4 sm:grid-cols-2">
              {DESIGNS.map((d) => (
                <DesignCard key={d.id} design={d} active={design?.id === d.id} onUse={() => setUsing(d)} />
              ))}
            </div>
          )}

          {tab === "templates" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {[{ id: "all" as const, label: "All" }, ...TEMPLATE_CATEGORIES].map((c) => {
                  const count = c.id === "all" ? THEMES.length : THEMES.filter((t) => t.category === c.id).length;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                        category === c.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                      )}
                    >
                      {c.label} <span className="opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search templates (bakery, salon, resume…)"
                    className="h-10 pl-10"
                  />
                </div>
                <div className="inline-flex rounded-xl border border-border bg-card p-1">
                  {(["all", "Light", "Dark"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setTone(v)}
                      className={cn(
                        "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold capitalize",
                        tone === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-xl border border-border bg-card p-1" title="What the previews show">
                  {(
                    [
                      ["sample", "Sample content"],
                      ["mine", "My content"],
                    ] as const
                  ).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setContentMode(v)}
                      className={cn(
                        "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold",
                        contentMode === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filtered.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {filtered.map((t) => (
                    <TemplateCard
                      key={t.id}
                      template={t}
                      data={thumbData(t)}
                      active={!isCustom && current.id === t.id}
                      onSelect={() => selectTemplate(t)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  No templates match. Try another word or category.
                </div>
              )}
            </div>
          )}

          {tab === "style" && (
            <div className="space-y-5">
              {isCustom && (
                <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
                  These settings are for section templates. {design ? `${design.name} keeps its colours at the top of its code` : "Your site runs on your own code"}, so change them in the{" "}
                  <Link href="/dashboard/sections" className="font-semibold text-primary hover:underline">
                    code studio
                  </Link>
                  .
                </p>
              )}
              {/* Accent colour */}
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-semibold tracking-tight">
                    <Palette className="h-4 w-4 text-primary" /> Brand colour
                  </h2>
                  {data.profile.accentColor && (
                    <button type="button" onClick={() => patchProfile({ accentColor: "" }, "Template colour restored")} className="cursor-pointer text-xs font-semibold text-primary hover:underline">
                      Use template colour
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Buttons, highlights and badges use this colour.</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {ACCENTS.map((hex) => {
                    const on = (data.profile.accentColor || "").toLowerCase() === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        onClick={() => patchProfile({ accentColor: hex })}
                        className={cn("h-9 w-9 cursor-pointer rounded-full border border-border transition-transform hover:scale-110", on && "ring-2 ring-primary ring-offset-2 ring-offset-background")}
                        style={{ background: hex }}
                      />
                    );
                  })}
                  <label className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-xs font-semibold">
                    <input
                      type="color"
                      value={data.profile.accentColor || current.colors.accent}
                      onChange={(e) => patchProfile({ accentColor: e.target.value })}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    Custom
                  </label>
                </div>
              </section>

              {/* Font */}
              <section className="rounded-2xl border border-border bg-card p-5">
                <h2 className="flex items-center gap-2 font-semibold tracking-tight">
                  <Type className="h-4 w-4 text-primary" /> Font
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">Each template has its own font pair. Pick one here to use it everywhere instead.</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                  {PROFILE_FONT_OPTIONS.map((f) => {
                    const on = (data.profile.fontFamily || "") === f.id;
                    return (
                      <button
                        key={f.id || "default"}
                        type="button"
                        onClick={() => patchProfile({ fontFamily: f.id }, f.id ? `Font set to ${f.label}` : "Template fonts restored")}
                        className={cn(
                          "cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-colors",
                          on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40",
                        )}
                      >
                        <span className="block text-xl leading-none" style={{ fontFamily: f.id ? `'${f.id}'` : undefined }}>
                          Aa
                        </span>
                        <span className="mt-1.5 block truncate text-[11px] font-medium text-muted-foreground">{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Hero image */}
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-semibold tracking-tight">
                    <ImageIcon className="h-4 w-4 text-primary" /> Hero image
                  </h2>
                  {heroUrl && (
                    <button type="button" onClick={() => setHeroImage("", "Hero image removed")} className="cursor-pointer text-xs font-semibold text-primary hover:underline">
                      Remove image
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  The big picture at the top of your site. Without one, the template draws a colour artwork with your logo.
                  {hasHeroSection && " Your Hero Banner section already has its own image, which is used first."}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  <button
                    type="button"
                    onClick={chooseHeroPhoto}
                    className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border text-xs font-semibold text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  >
                    <Upload className="h-4 w-4" />
                    Your photos
                  </button>
                  {heroIsOwn && heroSrc && (
                    <button type="button" onClick={chooseHeroPhoto} className="block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl border border-primary ring-2 ring-primary/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={heroSrc} alt="Your hero photo" className="h-full w-full object-cover" />
                    </button>
                  )}
                  {(data.profile.uploadedBgImages ?? []).map((src, i) => (
                    <div key={`up-${i}`} className="group relative">
                      <button
                        type="button"
                        onClick={() => setHeroImage(src, "Hero image applied")}
                        className={cn("block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl border", heroUrl === src ? "border-primary ring-2 ring-primary/40" : "border-border")}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeUpload(i)}
                        aria-label="Remove upload"
                        className="absolute right-1 top-1 hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white group-hover:flex"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {HERO_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      title={img.name}
                      onClick={() => setHeroImage(img.url, `Hero image: ${img.name}`)}
                      className={cn("aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border", heroUrl === img.url ? "border-primary ring-2 ring-primary/40" : "border-border")}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={img.name} className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              </section>

              {/* Page order */}
              <section className="rounded-2xl border border-border bg-card p-5">
                <h2 className="font-semibold tracking-tight">Page order</h2>
                <p className="mt-1 text-sm text-muted-foreground">Show your website sections before or after your quick links.</p>
                <div className="mt-4 inline-flex rounded-xl border border-border p-1">
                  {(
                    [
                      ["before_links", "Sections first"],
                      ["after_links", "Links first"],
                    ] as const
                  ).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => patchProfile({ sectionsOrder: v }, label)}
                      className={cn(
                        "cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold",
                        (data.profile.sectionsOrder ?? "after_links") === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </section>

              <Button type="button" variant="outline" size="sm" onClick={resetStyle}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset colour, font &amp; image
              </Button>
            </div>
          )}
        </div>

        <PreviewFrame data={data} />
      </div>
    </div>
  );
}
