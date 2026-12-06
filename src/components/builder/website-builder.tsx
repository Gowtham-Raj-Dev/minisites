"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  LayoutTemplate,
  Plus,
  Search,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { Icon } from "@/components/ui/icon";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { categoryOf, getTheme } from "@/lib/themes";
import {
  BLOCKS,
  BLOCK_BY_TYPE,
  BLOCK_GROUPS,
  ICON_CHOICES,
  STARTER_PAGES,
  cloneSection,
  newSection,
  uid,
  type BlockDef,
  type BlockGroupId,
  type FieldDef,
  type ItemKey,
  type SectionKey,
} from "@/lib/blocks";
import type { AppData, BlockItem, MiniSiteSection, ProductCardItem, SectionTone, SectionType } from "@/lib/types";

/* ---------------------------------------------------------------- helpers */

function compressImage(file: File, maxDim = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(reader.result as string);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/webp", 0.72));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const PRESET_IMAGES = ["bg-1.webp", "bg-2.jpg", "bg-4.jpg", "bg-5.jpg", "bg-6.jpg", "bg-7.jpg", "bg-8.jpg", "bg-9.webp", "bg-10.jpg"].map(
  (f) => `/bg-images/${f}`,
);

const TONES: { id: SectionTone; label: string }[] = [
  { id: "default", label: "Template" },
  { id: "soft", label: "Soft grey" },
  { id: "tint", label: "Brand tint" },
];

type Upload = (cb: (url: string) => void) => void;

function sectionName(s: MiniSiteSection) {
  const def = BLOCK_BY_TYPE[s.type];
  return s.title?.trim() || s.heading?.trim() || def?.label || s.type;
}

/* ---------------------------------------------------------------- small fields */

function ImageField({ value, onChange, upload }: { value?: string; onChange: (v: string) => void; upload: Upload }) {
  const [presets, setPresets] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {value ? (
          <img src={value} alt="" className="h-11 w-14 shrink-0 rounded-lg border border-border object-cover" />
        ) : (
          <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
            <ImagePlus className="h-4 w-4" />
          </span>
        )}
        <Input
          value={value?.startsWith("data:") ? "Uploaded image" : value || ""}
          readOnly={value?.startsWith("data:")}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste an image link or upload"
        />
        <Button type="button" size="sm" variant="outline" onClick={() => upload(onChange)} title="Upload image">
          <ImagePlus className="h-4 w-4" />
        </Button>
        {value && (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")} title="Remove image">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <button type="button" onClick={() => setPresets((v) => !v)} className="cursor-pointer text-xs font-medium text-primary hover:underline">
        {presets ? "Hide sample pictures" : "Pick a sample picture"}
      </button>
      {presets && (
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
          {PRESET_IMAGES.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => onChange(src)}
              className={cn("cursor-pointer overflow-hidden rounded-md border-2", value === src ? "border-primary" : "border-transparent")}
            >
              <img src={src} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IconField({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-input bg-background px-3 text-sm"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Icon name={value || "Sparkles"} className="h-4 w-4" />
        </span>
        <span className="flex-1 truncate text-left">{value || "Sparkles"}</span>
        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-2 grid grid-cols-8 gap-1 rounded-xl border border-border bg-background p-2 sm:grid-cols-10">
          {ICON_CHOICES.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => {
                onChange(name);
                setOpen(false);
              }}
              className={cn(
                "flex aspect-square cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted",
                value === name && "bg-primary/15 text-primary",
              )}
            >
              <Icon name={name} className="h-4 w-4" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Field<K extends string>({
  def,
  value,
  onChange,
  upload,
}: {
  def: FieldDef<K>;
  value: unknown;
  onChange: (v: unknown) => void;
  upload: Upload;
}) {
  const kind = def.kind ?? "text";
  const wide = def.wide || kind === "textarea" || kind === "image";
  let control: ReactNode;
  if (kind === "textarea") {
    control = <Textarea rows={3} value={(value as string) || ""} placeholder={def.placeholder} onChange={(e) => onChange(e.target.value)} />;
  } else if (kind === "image") {
    control = <ImageField value={value as string} onChange={onChange} upload={upload} />;
  } else if (kind === "icon") {
    control = <IconField value={value as string} onChange={onChange} />;
  } else if (kind === "toggle") {
    control = (
      <div className="flex h-11 items-center">
        <Switch checked={Boolean(value)} onCheckedChange={onChange} />
      </div>
    );
  } else {
    control = <Input value={(value as string) || ""} placeholder={def.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <Label className="text-xs">{def.label}</Label>
      {control}
    </div>
  );
}

/** Reorder/delete controls for one row inside a list editor. */
function RowTools({ index, count, onMove, onDelete }: { index: number; count: number; onMove: (dir: -1 | 1) => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-0.5">
      <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" disabled={index === 0} onClick={() => onMove(-1)} title="Move up">
        <ArrowUp className="h-3.5 w-3.5" />
      </Button>
      <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" disabled={index === count - 1} onClick={() => onMove(1)} title="Move down">
        <ArrowDown className="h-3.5 w-3.5" />
      </Button>
      <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" onClick={onDelete} title="Remove">
        <Trash2 className="h-3.5 w-3.5 text-red-500" />
      </Button>
    </div>
  );
}

/** One row of a list editor; long lists start folded so the editor stays short. */
function RowCard({ title, tools, startOpen, children }: { title: string; tools: ReactNode; startOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button type="button" onClick={() => setOpen((v) => !v)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left">
          <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform", !open && "-rotate-90")} />
          <span className="truncate text-xs font-semibold">{title}</span>
        </button>
        {tools}
      </div>
      {open && <div className="border-t border-border p-3">{children}</div>}
    </div>
  );
}

function moveIn<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

/** Generic list editor for builder blocks (features, plans, team, steps…). */
function ItemsEditor({ def, items, onChange, upload }: { def: BlockDef; items: BlockItem[]; onChange: (next: BlockItem[]) => void; upload: Upload }) {
  const cfg = def.items!;
  const [added, setAdded] = useState<string | null>(null);
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {cfg.label}s · {items.length}
      </p>
      {items.map((item, i) => (
        <RowCard
          key={item.id}
          title={`${cfg.label} ${i + 1}${item.title ? ` · ${item.title}` : ""}`}
          startOpen={items.length <= 2 || item.id === added}
          tools={
            <RowTools
              index={i}
              count={items.length}
              onMove={(dir) => onChange(moveIn(items, i, dir))}
              onDelete={() => onChange(items.filter((_, j) => j !== i))}
            />
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {cfg.fields.map((f) => (
              <Field<ItemKey>
                key={f.key}
                def={f}
                value={item[f.key]}
                upload={upload}
                onChange={(v) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))}
              />
            ))}
          </div>
        </RowCard>
      ))}
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          const id = uid("i");
          setAdded(id);
          onChange([...items, { id, ...cfg.blank() }]);
        }}
      >
        <Plus className="h-3.5 w-3.5" /> Add {cfg.label.toLowerCase()}
      </Button>
    </div>
  );
}

/* ---------------------------------------------------------------- special list editors */

function ProductsEditor({ sec, patch, upload }: { sec: MiniSiteSection; patch: (p: Partial<MiniSiteSection>) => void; upload: Upload }) {
  const list = sec.products ?? [];
  const set = (next: ProductCardItem[]) => patch({ products: next });
  const [added, setAdded] = useState<string | null>(null);
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Products · {list.length}</p>
      {list.map((p, i) => {
        const pp = (v: Partial<ProductCardItem>) => set(list.map((x, j) => (j === i ? { ...x, ...v } : x)));
        return (
          <RowCard
            key={p.id}
            title={`Product ${i + 1}${p.name ? ` · ${p.name}` : ""}${p.price ? ` · ${p.price}` : ""}`}
            startOpen={list.length <= 2 || p.id === added}
            tools={<RowTools index={i} count={list.length} onMove={(d) => set(moveIn(list, i, d))} onDelete={() => set(list.filter((_, j) => j !== i))} />}
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="text-xs">Photo</Label>
                <ImageField value={p.image} onChange={(v) => pp({ image: v })} upload={upload} />
              </div>
              <div>
                <Label className="text-xs">Name</Label>
                <Input value={p.name} onChange={(e) => pp({ name: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Price</Label>
                <Input value={p.price} placeholder="₹499" onChange={(e) => pp({ price: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs">Description</Label>
                <Textarea rows={2} value={p.description || ""} onChange={(e) => pp({ description: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Badge (optional)</Label>
                <Input value={p.badge || ""} placeholder="New · Best seller" onChange={(e) => pp({ badge: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Button text</Label>
                <Input value={p.ctaLabel || ""} placeholder="Buy now" onChange={(e) => pp({ ctaLabel: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs">Buy / order link</Label>
                <Input value={p.url} placeholder="https://… or WhatsApp link" onChange={(e) => pp({ url: e.target.value })} />
              </div>
            </div>
          </RowCard>
        );
      })}
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          const id = uid("p");
          setAdded(id);
          set([...list, { id, name: "New product", price: "₹299", image: "/bg-images/bg-7.jpg", description: "", url: "#contact", ctaLabel: "Order now" }]);
        }}
      >
        <Plus className="h-3.5 w-3.5" /> Add product
      </Button>
    </div>
  );
}

function GalleryEditor({ sec, patch, upload }: { sec: MiniSiteSection; patch: (p: Partial<MiniSiteSection>) => void; upload: Upload }) {
  const list = sec.images ?? [];
  const set = (next: typeof list) => patch({ images: next });
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Photos · {list.length}</p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {list.map((im, i) => (
          <div key={im.id} className="overflow-hidden rounded-xl border border-border bg-background">
            <img src={im.url} alt="" className="aspect-video w-full object-cover" />
            <div className="space-y-1.5 p-2">
              <Input className="h-9 text-xs" placeholder="Caption" value={im.caption || ""} onChange={(e) => set(list.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
              <RowTools index={i} count={list.length} onMove={(d) => set(moveIn(list, i, d))} onDelete={() => set(list.filter((_, j) => j !== i))} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => upload((url) => set([...list, { id: uid("g"), url, caption: "" }]))}>
          <ImagePlus className="h-3.5 w-3.5" /> Upload photo
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => set([...list, { id: uid("g"), url: PRESET_IMAGES[list.length % PRESET_IMAGES.length], caption: "" }])}
        >
          <Plus className="h-3.5 w-3.5" /> Add sample photo
        </Button>
      </div>
    </div>
  );
}

function SimpleRows<T extends { id: string }>({
  label,
  list,
  set,
  blank,
  render,
}: {
  label: string;
  list: T[];
  set: (next: T[]) => void;
  blank: () => T;
  render: (row: T, patch: (v: Partial<T>) => void) => ReactNode;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}s · {list.length}
      </p>
      {list.map((row, i) => (
        <div key={row.id} className="rounded-xl border border-border bg-background p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold">
              {label} {i + 1}
            </span>
            <RowTools index={i} count={list.length} onMove={(d) => set(moveIn(list, i, d))} onDelete={() => set(list.filter((_, j) => j !== i))} />
          </div>
          {render(row, (v) => set(list.map((x, j) => (j === i ? { ...x, ...v } : x))))}
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => set([...list, blank()])}>
        <Plus className="h-3.5 w-3.5" /> Add {label.toLowerCase()}
      </Button>
    </div>
  );
}

function SpecialEditor({ sec, patch, upload }: { sec: MiniSiteSection; patch: (p: Partial<MiniSiteSection>) => void; upload: Upload }) {
  switch (BLOCK_BY_TYPE[sec.type]?.special) {
    case "products":
      return <ProductsEditor sec={sec} patch={patch} upload={upload} />;
    case "gallery":
      return <GalleryEditor sec={sec} patch={patch} upload={upload} />;
    case "stats":
      return (
        <SimpleRows
          label="Number"
          list={sec.stats ?? []}
          set={(stats) => patch({ stats })}
          blank={() => ({ id: uid("st"), value: "100%", label: "Happy customers" })}
          render={(r, p) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <Input placeholder="Value (50+)" value={r.value} onChange={(e) => p({ value: e.target.value })} />
              <Input placeholder="Label (Projects)" value={r.label} onChange={(e) => p({ label: e.target.value })} />
            </div>
          )}
        />
      );
    case "testimonials":
      return (
        <SimpleRows
          label="Review"
          list={sec.testimonials ?? []}
          set={(testimonials) => patch({ testimonials })}
          blank={() => ({ id: uid("t"), quote: "Great experience!", author: "Customer", role: "" })}
          render={(r, p) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <Textarea className="sm:col-span-2" rows={2} placeholder="What they said" value={r.quote} onChange={(e) => p({ quote: e.target.value })} />
              <Input placeholder="Name" value={r.author} onChange={(e) => p({ author: e.target.value })} />
              <Input placeholder="Role / place" value={r.role || ""} onChange={(e) => p({ role: e.target.value })} />
            </div>
          )}
        />
      );
    case "faq":
      return (
        <SimpleRows
          label="Question"
          list={sec.faqs ?? []}
          set={(faqs) => patch({ faqs })}
          blank={() => ({ id: uid("f"), question: "Your question?", answer: "The answer." })}
          render={(r, p) => (
            <div className="grid gap-2">
              <Input placeholder="Question" value={r.question} onChange={(e) => p({ question: e.target.value })} />
              <Textarea rows={2} placeholder="Answer" value={r.answer} onChange={(e) => p({ answer: e.target.value })} />
            </div>
          )}
        />
      );
    default:
      return null;
  }
}

/* ---------------------------------------------------------------- section editor */

function SectionEditor({
  sec,
  index,
  patch,
  upload,
  heroIsFirst,
}: {
  sec: MiniSiteSection;
  index: number;
  patch: (p: Partial<MiniSiteSection>) => void;
  upload: Upload;
  heroIsFirst: boolean;
}) {
  const [tab, setTab] = useState<"content" | "design">("content");
  const def = BLOCK_BY_TYPE[sec.type];
  if (!def) return <p className="p-4 text-sm text-muted-foreground">This section type is not supported.</p>;
  const layout = sec.layout && def.layouts.some((l) => l.id === sec.layout) ? sec.layout : def.layouts[0]?.id;
  const isPageHero = sec.type === "hero_banner" && heroIsFirst;

  return (
    <div className="border-t border-border bg-muted/20">
      <div className="flex gap-1 border-b border-border px-4 pt-2">
        {(["content", "design"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={cn(
              "-mb-px cursor-pointer border-b-2 px-3 py-2 text-xs font-semibold transition-colors",
              tab === k ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {k === "content" ? "Content" : "Design & layout"}
          </button>
        ))}
      </div>

      {tab === "content" ? (
        <div className="space-y-5 p-4">
          {isPageHero && (
            <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-primary">
              This is your page hero (top of the website). Its look follows your template.
            </p>
          )}
          {sec.type === "links" && (
            <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-primary">
              Your links show here. Add or edit them on the{" "}
              <Link href="/dashboard/links" className="font-semibold underline">
                Links page
              </Link>
              .
            </p>
          )}
          {def.fields.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {def.fields.map((f) => (
                <Field<SectionKey>
                  key={f.key}
                  def={f}
                  value={sec[f.key]}
                  upload={upload}
                  onChange={(v) => patch({ [f.key]: v } as Partial<MiniSiteSection>)}
                />
              ))}
            </div>
          )}
          {def.items && <ItemsEditor def={def} items={sec.items ?? []} onChange={(items) => patch({ items })} upload={upload} />}
          {def.special && <SpecialEditor sec={sec} patch={patch} upload={upload} />}
        </div>
      ) : (
        <div className="space-y-5 p-4">
          {!isPageHero && def.layouts.length > 1 && (
            <div>
              <Label className="text-xs">Layout</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {def.layouts.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => patch({ layout: l.id })}
                    className={cn(
                      "cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors",
                      layout === l.id ? "border-primary bg-primary/10 text-foreground" : "border-border bg-background text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {isPageHero && <p className="text-xs text-muted-foreground">The hero layout comes from your template. Change it on the Website Templates page.</p>}
          {sec.type !== "cta_contact" && !(sec.type === "cta_banner" && layout === "band") && !isPageHero && (
            <div>
              <Label className="text-xs">Background</Label>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => patch({ tone: t.id })}
                    className={cn(
                      "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      (sec.tone ?? "default") === t.id ? "border-primary bg-primary/10" : "border-border bg-background text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {sec.type === "products" && (layout === "auto" || layout === "cards") && (
            <div>
              <Label className="text-xs">Columns on desktop</Label>
              <div className="flex gap-2">
                {([1, 2, 3] as const).map((n) => (
                  <Button key={n} type="button" size="sm" variant={(sec.productCols ?? 3) === n ? "primary" : "outline"} onClick={() => patch({ productCols: n })}>
                    {n}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {sec.type === "gallery" && (
            <div>
              <Label className="text-xs">Photo shape</Label>
              <div className="flex gap-2">
                {(["square", "landscape", "portrait"] as const).map((a) => (
                  <Button key={a} type="button" size="sm" variant={(sec.galleryAspect ?? "landscape") === a ? "primary" : "outline"} onClick={() => patch({ galleryAspect: a })}>
                    {a}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Show on website</p>
              <p className="text-xs text-muted-foreground">Hidden sections stay saved here.</p>
            </div>
            <Switch checked={sec.enabled} onCheckedChange={(v) => patch({ enabled: v })} />
          </div>
          <p className="text-[11px] text-muted-foreground">Section {index + 1} · {def.label}</p>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- page */

/** Firestore keeps one document per site; it must stay under 1 MB (uploaded photos live inside it). */
const DOC_LIMIT = 1024 * 1024;

export function WebsiteBuilder({ data, update }: { data: AppData; update: (fn: (prev: AppData) => AppData) => void }) {
  const { showToast } = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  const [libraryAt, setLibraryAt] = useState<number | null>(null);
  const [starterOpen, setStarterOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<BlockGroupId | "all">("all");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const uploadRef = useRef<((url: string) => void) | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredBlocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOCKS.filter(
      (b) => (group === "all" || b.group === group) && (!q || `${b.label} ${b.desc} ${b.type}`.toLowerCase().includes(q)),
    );
  }, [query, group]);

  const docBytes = useMemo(() => new Blob([JSON.stringify(data)]).size, [data]);
  const docPct = Math.min(100, Math.round((docBytes / DOC_LIMIT) * 100));

  const sections = data.sections ?? [];
  const theme = getTheme(data.themeId);
  const category = categoryOf(theme);
  const hasLinksBlock = sections.some((s) => s.type === "links");
  const firstHeroId = sections.find((s) => s.type === "hero_banner" && s.enabled !== false)?.id;
  const sectionsOrder = data.profile.sectionsOrder || "after_links";

  const upload: Upload = (cb) => {
    uploadRef.current = cb;
    fileRef.current?.click();
  };

  const onFile = async (file?: File) => {
    if (!file || !uploadRef.current) return;
    if (file.size > 6 * 1024 * 1024) {
      showToast("Choose an image under 6MB", "Too large");
      return;
    }
    if (docBytes > DOC_LIMIT * 0.85) {
      showToast("Site storage is almost full. Remove a few uploaded photos or use image links.", "Storage full");
      return;
    }
    try {
      uploadRef.current(await compressImage(file));
      showToast("Image added");
    } catch {
      showToast("Could not read this image", "Error");
    }
  };

  const setSections = (next: MiniSiteSection[], msg?: string) => {
    update((prev) => ({ ...prev, sections: next }));
    if (msg) showToast(msg);
  };
  const patchSection = (id: string, p: Partial<MiniSiteSection>) => setSections(sections.map((s) => (s.id === id ? { ...s, ...p } : s)));

  const insertBlock = (type: SectionType) => {
    const def = BLOCK_BY_TYPE[type];
    if (def.single && sections.some((s) => s.type === type)) {
      showToast(`${def.label} is already on your page`);
      return;
    }
    const created = newSection(type);
    const at = libraryAt ?? sections.length;
    const next = [...sections];
    next.splice(at, 0, created);
    setSections(next, `Added ${def.label}`);
    setOpenId(created.id);
    setLibraryAt(null);
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= sections.length) return;
    const next = [...sections];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    setSections(next);
  };

  const duplicate = (i: number) => {
    const s = sections[i];
    if (BLOCK_BY_TYPE[s.type]?.single) {
      showToast("Only one links block per page");
      return;
    }
    const next = [...sections];
    const copy = cloneSection(s);
    next.splice(i + 1, 0, copy);
    setSections(next, "Section duplicated");
    setOpenId(copy.id);
  };

  const remove = (i: number) => {
    const s = sections[i];
    if (!window.confirm(`Delete "${sectionName(s)}"? This cannot be undone.`)) return;
    setSections(
      sections.filter((_, j) => j !== i),
      "Section deleted",
    );
  };

  const applyStarter = (id: string, mode: "replace" | "append") => {
    const sp = STARTER_PAGES.find((p) => p.id === id);
    if (!sp) return;
    if (mode === "replace" && sections.length && !window.confirm("Replace all current sections with this starter page?")) return;
    const built = sp.build();
    setSections(mode === "replace" ? built : [...sections, ...built], `${sp.label} sections added`);
    setStarterOpen(false);
    setOpenId(null);
  };

  const addHere = (at: number) => (
    <div className="group relative flex h-5 items-center justify-center">
      <span className="absolute inset-x-0 top-1/2 h-px bg-border opacity-0 transition-opacity group-hover:opacity-100" />
      <button
        type="button"
        onClick={() => setLibraryAt(at)}
        className="relative z-10 inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground opacity-60 transition-all hover:border-primary hover:text-primary group-hover:opacity-100"
      >
        <Plus className="h-3 w-3" /> Add section here
      </button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-5">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Website Builder</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Add, arrange and edit the sections of your website. Changes show in the preview right away.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setStarterOpen(true)}>
              <Wand2 className="h-4 w-4" /> Starter pages
            </Button>
            <Button type="button" size="sm" onClick={() => setLibraryAt(sections.length)}>
              <Plus className="h-4 w-4" /> Add section
            </Button>
          </div>
        </div>

        {/* Page structure */}
        <Card className="p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-sm font-semibold">Page structure</p>
            <Link href="/dashboard/themes" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
              <LayoutTemplate className="h-3.5 w-3.5" /> Template: {theme.name}
            </Link>
          </div>

          <div className="mb-2 flex items-center gap-3 rounded-xl border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
              <Icon name="PanelTop" className="h-3.5 w-3.5" />
            </span>
            <span className="flex-1">
              <span className="font-semibold text-foreground">Header & hero</span> · uses your profile
              {firstHeroId ? " and the first Hero banner below" : ". Add a Hero banner to set its headline, picture and button"}
            </span>
          </div>

          {sections.length === 0 ? (
            <div className="rounded-xl border border-border bg-muted/30 px-6 py-10 text-center">
              <p className="text-sm font-semibold">Your page has no sections yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
                Start from a ready-made page for your kind of business, or add sections one by one.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button type="button" size="sm" onClick={() => setStarterOpen(true)}>
                  <Wand2 className="h-4 w-4" /> Use a starter page
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setLibraryAt(0)}>
                  <Plus className="h-4 w-4" /> Add a section
                </Button>
              </div>
            </div>
          ) : (
            <div>
              {addHere(0)}
              {sections.map((sec, i) => {
                const def = BLOCK_BY_TYPE[sec.type];
                const open = openId === sec.id;
                const layoutLabel = def?.layouts.find((l) => l.id === (sec.layout ?? def.layouts[0]?.id))?.label;
                return (
                  <div key={sec.id}>
                    <div
                      onDragOver={(e) => {
                        if (dragIdx === null) return;
                        e.preventDefault();
                        setOverIdx(i);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragIdx !== null) move(dragIdx, i);
                        setDragIdx(null);
                        setOverIdx(null);
                      }}
                      className={cn(
                        "overflow-hidden rounded-xl border bg-card transition-colors",
                        open ? "border-primary/50 shadow-sm" : "border-border",
                        overIdx === i && dragIdx !== null && dragIdx !== i && "border-primary ring-2 ring-primary/30",
                        !sec.enabled && "opacity-60",
                      )}
                    >
                      <div className="flex items-center gap-1.5 px-2 py-2 sm:px-3">
                        <span
                          draggable
                          onDragStart={(e) => {
                            setDragIdx(i);
                            e.dataTransfer.effectAllowed = "move";
                          }}
                          onDragEnd={() => {
                            setDragIdx(null);
                            setOverIdx(null);
                          }}
                          className="hidden cursor-grab touch-none p-1 text-muted-foreground active:cursor-grabbing sm:block"
                          title="Drag to move"
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        <button type="button" onClick={() => setOpenId(open ? null : sec.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                            <Icon name={def?.icon ?? "Square"} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{sectionName(sec)}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {sec.id === firstHeroId ? "Page hero" : def?.label}
                              {layoutLabel && sec.id !== firstHeroId ? ` · ${layoutLabel}` : ""}
                              {!sec.enabled ? " · Hidden" : ""}
                            </span>
                          </span>
                          <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
                        </button>
                        <div className="flex shrink-0 items-center">
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" disabled={i === 0} onClick={() => move(i, i - 1)} title="Move up">
                            <ArrowUp className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" disabled={i === sections.length - 1} onClick={() => move(i, i + 1)} title="Move down">
                            <ArrowDown className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="hidden h-8 px-1.5 sm:inline-flex" onClick={() => duplicate(i)} title="Duplicate">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" onClick={() => patchSection(sec.id, { enabled: !sec.enabled })} title={sec.enabled ? "Hide" : "Show"}>
                            {sec.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" onClick={() => remove(i)} title="Delete">
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                      {open && (
                        <SectionEditor
                          sec={sec}
                          index={i}
                          heroIsFirst={sec.id === firstHeroId}
                          upload={upload}
                          patch={(p) => patchSection(sec.id, p)}
                        />
                      )}
                    </div>
                    {addHere(i + 1)}
                  </div>
                );
              })}
            </div>
          )}

          {!hasLinksBlock && (
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
                <Icon name="Link2" className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-semibold text-foreground">Your links</span> show{" "}
                {sectionsOrder === "before_links" ? "after" : "before"} these sections.
              </span>
              <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
                {(["after_links", "before_links"] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => update((prev) => ({ ...prev, profile: { ...prev.profile, sectionsOrder: o } }))}
                    className={cn(
                      "cursor-pointer rounded-md px-2 py-1 font-medium",
                      sectionsOrder === o ? "bg-primary text-primary-foreground" : "hover:text-foreground",
                    )}
                  >
                    {o === "after_links" ? "Links first" : "Sections first"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setLibraryAt(null);
                  const created = newSection("links");
                  setSections([...sections, created], "Links block added. Move it anywhere.");
                }}
                className="cursor-pointer font-semibold text-primary hover:underline"
              >
                Place as a block
              </button>
            </div>
          )}

          <div className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted">
              <Icon name="PanelBottom" className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="font-semibold text-foreground">Footer</span> · profile, socials and the minisites.codelove.in badge
            </span>
          </div>
        </Card>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="shrink-0">Site storage</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              className={cn("block h-full rounded-full", docPct > 85 ? "bg-red-500" : docPct > 65 ? "bg-amber-500" : "bg-primary")}
              style={{ width: `${Math.max(docPct, 2)}%` }}
            />
          </span>
          <span className="shrink-0 tabular-nums">
            {Math.round(docBytes / 1024)} KB / 1 MB
          </span>
        </div>

        <p className="text-xs text-muted-foreground">
          Tip: button links can jump to a section. Use <code className="rounded bg-muted px-1">#contact</code>,{" "}
          <code className="rounded bg-muted px-1">#pricing</code>, <code className="rounded bg-muted px-1">#shop</code>,{" "}
          <code className="rounded bg-muted px-1">#gallery</code> or <code className="rounded bg-muted px-1">#about</code>.
        </p>
      </div>

      <PreviewFrame data={data} />

      {/* Section library */}
      <Modal
        open={libraryAt !== null}
        onClose={() => setLibraryAt(null)}
        title="Add a section"
        description={`Pick a block. It is added at position ${(libraryAt ?? 0) + 1} and you can move it anytime.`}
        className="max-w-3xl"
      >
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-10" placeholder="Search sections: pricing, map, team…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1">
          {[{ id: "all" as const, label: "All" }, ...BLOCK_GROUPS].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                group === g.id ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="grid max-h-[55vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredBlocks.map((b) => {
            const taken = b.single && sections.some((s) => s.type === b.type);
            return (
              <button
                key={b.type}
                type="button"
                disabled={taken}
                onClick={() => insertBlock(b.type)}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/60 p-3 text-left transition-all hover:border-primary/50 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white">
                  <Icon name={b.icon} className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{b.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{taken ? "Already on your page" : b.desc}</span>
                  {b.layouts.length > 1 && <span className="mt-1.5 block text-[11px] font-medium text-primary">{b.layouts.length} layouts</span>}
                </span>
              </button>
            );
          })}
          {filteredBlocks.length === 0 && <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No sections match “{query}”.</p>}
        </div>
      </Modal>

      {/* Starter pages */}
      <Modal
        open={starterOpen}
        onClose={() => setStarterOpen(false)}
        title="Starter pages"
        description="A full page of ready sections with sample text. Then change the words and photos to yours."
        className="max-w-3xl"
      >
        <div className="grid max-h-[62vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {[...STARTER_PAGES].sort((a, b) => Number(b.id === category.id) - Number(a.id === category.id)).map((sp) => (
            <div key={sp.id} className={cn("flex flex-col rounded-xl border bg-background/60 p-3.5", sp.id === category.id ? "border-primary/60" : "border-border")}>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">{sp.label}</p>
                {sp.id === category.id && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Matches your template</span>}
              </div>
              <p className="mt-1 flex-1 text-xs leading-snug text-muted-foreground">{sp.desc}</p>
              <div className="mt-3 flex gap-2">
                <Button type="button" size="sm" className="h-8" onClick={() => applyStarter(sp.id, "replace")}>
                  {sections.length ? "Replace page" : "Use this"}
                </Button>
                {sections.length > 0 && (
                  <Button type="button" size="sm" variant="outline" className="h-8" onClick={() => applyStarter(sp.id, "append")}>
                    Add below
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
