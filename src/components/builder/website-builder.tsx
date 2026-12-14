"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileUp,
  GripVertical,
  MoreVertical,
  ImagePlus,
  LayoutTemplate,
  Plus,
  Search,
  Sparkles,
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
import { SAMPLE_IMAGES, useImagePicker } from "@/components/builder/image-picker";
import { COMPRESS_URL, MAX_IMAGES, isImageRef, useImageSrc } from "@/lib/site-images";
import { CODE_SNIPPETS, CODE_VARIABLES } from "@/lib/code-snippets";
import { buildCodeDoc, isFullHtmlDoc } from "@/components/site/code-frame";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { categoryOf, fontStack, getTheme } from "@/lib/themes";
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
import type { AppData, BlockItem, CustomCodeFormat, MiniSiteSection, ProductCardItem, SectionTone, SectionType } from "@/lib/types";

/* ---------------------------------------------------------------- helpers */

const PRESET_IMAGES = SAMPLE_IMAGES;

const TONES: { id: SectionTone; label: string }[] = [
  { id: "default", label: "Template" },
  { id: "soft", label: "Soft grey" },
  { id: "tint", label: "Brand tint" },
];

type Upload = (cb: (url: string) => void, current?: string) => void;

/** Thumbnail for any image value (photo reference, link or data URL). */
function Thumb({ src, className }: { src?: string; className: string }) {
  const shown = useImageSrc(src);
  return shown ? <img src={shown} alt="" className={className} /> : <span className={cn(className, "block bg-muted")} />;
}

function sectionName(s: MiniSiteSection) {
  const def = BLOCK_BY_TYPE[s.type];
  return s.title?.trim() || s.heading?.trim() || def?.label || s.type;
}

/* ---------------------------------------------------------------- small fields */

function ImageField({ value, onChange, upload }: { value?: string; onChange: (v: string) => void; upload: Upload }) {
  const own = value?.startsWith("data:") || isImageRef(value);
  return (
    <div className="flex items-center gap-2">
      {value ? (
        <Thumb src={value} className="h-11 w-14 shrink-0 rounded-lg border border-border object-cover" />
      ) : (
        <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
          <ImagePlus className="h-4 w-4" />
        </span>
      )}
      <Input
        value={own ? "Your photo" : value || ""}
        readOnly={own}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste an image link, or choose a photo"
      />
      <Button type="button" size="sm" variant="outline" onClick={() => upload(onChange, value)} title="Choose or upload a photo">
        <ImagePlus className="h-4 w-4" /> <span className="hidden sm:inline">Photo</span>
      </Button>
      {value && (
        <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")} title="Remove image">
          <X className="h-4 w-4" />
        </Button>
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
            <Thumb src={im.url} className="aspect-video w-full object-cover" />
            <div className="space-y-1.5 p-2">
              <Input className="h-9 text-xs" placeholder="Caption" value={im.caption || ""} onChange={(e) => set(list.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
              <RowTools index={i} count={list.length} onMove={(d) => set(moveIn(list, i, d))} onDelete={() => set(list.filter((_, j) => j !== i))} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => upload((url) => set([...list, { id: uid("g"), url, caption: "" }]))}>
          <ImagePlus className="h-3.5 w-3.5" /> Add photo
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

const CODE_LIMIT = 20000;
const FULL_SITE_CODE_LIMIT = 120000;
type CodeTab = "html" | "css" | "js";

const CODE_FORMATS: { id: CustomCodeFormat; label: string; hint: string }[] = [
  { id: "auto", label: "Auto / HTML+CSS", hint: "Smart mode: supports HTML+CSS+JS fragments, SVG art, or a full <!DOCTYPE html> single file." },
  { id: "single", label: "Single File (.html)", hint: "Paste or upload one complete <!DOCTYPE html> file (supports external CDNs like Three.js, GSAP, Google Fonts)." },
  { id: "tailwind", label: "Tailwind CSS", hint: "Tailwind Play CDN loaded automatically — build advanced Bento & responsive designs with utility classes." },
  { id: "react", label: "React + JSX", hint: "React 18 + Babel + Tailwind loaded automatically — write interactive JSX components with hooks in the JSX tab." },
  { id: "markdown", label: "Markdown", hint: "Zero HTML/CSS needed — write headings, tables, lists, links & quotes in plain Markdown." },
];

/** HTML / CSS / JS / Single-File / Tailwind / React / Markdown editor for Custom code blocks or Full Own Website mode. */
function CodeEditor({
  html,
  css,
  js,
  format = "auto",
  themeId,
  onPatch,
  fullPage = false,
  onClear,
}: {
  html: string;
  css: string;
  js: string;
  format?: CustomCodeFormat;
  themeId?: string;
  onPatch: (p: { html?: string; css?: string; js?: string; format?: CustomCodeFormat }) => void;
  fullPage?: boolean;
  onClear?: () => void;
}) {
  const limit = fullPage ? FULL_SITE_CODE_LIMIT : CODE_LIMIT;
  const [tab, setTab] = useState<CodeTab>("html");
  const [draft, setDraft] = useState({ html, css, js });
  const [snippet, setSnippet] = useState(fullPage ? CODE_SNIPPETS[0].id : (CODE_SNIPPETS[1]?.id ?? CODE_SNIPPETS[0].id));
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { confirm, dialog } = useConfirm();
  const { showToast } = useToast();

  const commit = (next: typeof draft, now = false, nextFormat?: CustomCodeFormat) => {
    if (timer.current) window.clearTimeout(timer.current);
    if (now) {
      onPatch(nextFormat ? { ...next, format: nextFormat } : next);
      return;
    }
    timer.current = window.setTimeout(() => onPatch(next), 400);
  };

  const edit = (value: string) => {
    const next = { ...draft, [tab]: value.slice(0, limit) };
    setDraft(next);
    commit(next);
  };

  const setFormat = (nextFormat: CustomCodeFormat) => {
    onPatch({ format: nextFormat });
    if (nextFormat === "react" && !draft.js.trim()) setTab("js");
    else if (nextFormat !== "react" && tab !== "html") setTab("html");
  };

  const applySnippet = async () => {
    const sn = CODE_SNIPPETS.find((x) => x.id === snippet);
    if (!sn) return;
    const hasCode = draft.html.trim() || draft.css.trim() || draft.js.trim();
    if (hasCode && !(await confirm({ title: `Use "${sn.name}"?`, message: "This replaces the code you have now.", confirmLabel: "Replace code", tone: "default" }))) return;
    const next = { html: sn.html, css: sn.css, js: sn.js };
    const nextFormat = sn.format ?? "auto";
    setDraft(next);
    commit(next, true, nextFormat);
    setTab(nextFormat === "react" && sn.js.trim() ? "js" : "html");
  };

  const handleUploadFile = async (file: File | undefined) => {
    if (!file) return;
    const raw = (await file.text()).slice(0, limit);
    const name = file.name.toLowerCase();
    let nextFormat: CustomCodeFormat = format;
    let next = { html: raw, css: "", js: "" };
    if (name.endsWith(".md") || name.endsWith(".markdown")) {
      nextFormat = "markdown";
      setTab("html");
    } else if (name.endsWith(".jsx")) {
      nextFormat = "react";
      next = { html: `<div id="root"></div>`, css: draft.css, js: raw };
      setTab("js");
    } else if (isFullHtmlDoc(raw)) {
      nextFormat = "single";
      setTab("html");
    } else {
      nextFormat = "auto";
      setTab("html");
    }
    setDraft(next);
    commit(next, true, nextFormat);
    showToast(`Loaded ${file.name}`);
  };

  const handleSplitInline = () => {
    let bodyHtml = draft.html;
    const styles: string[] = [];
    const scripts: string[] = [];
    bodyHtml = bodyHtml.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, inner: string) => {
      if (inner.trim()) styles.push(inner.trim());
      return "";
    });
    bodyHtml = bodyHtml.replace(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (_, inner: string) => {
      if (inner.trim()) scripts.push(inner.trim());
      return "";
    });
    if (styles.length === 0 && scripts.length === 0) return;
    const next = {
      html: bodyHtml.trim(),
      css: [draft.css.trim(), ...styles].filter(Boolean).join("\n\n").slice(0, limit),
      js: [draft.js.trim(), ...scripts].filter(Boolean).join("\n\n").slice(0, limit),
    };
    setDraft(next);
    commit(next, true);
    showToast("Split inline <style> & <script> into CSS / JS tabs");
  };

  const handleDownloadHtml = () => {
    const t = getTheme(themeId);
    const doc = buildCodeDoc(
      draft.html,
      draft.css,
      draft.js,
      {
        accent: t.colors.accent,
        accentText: t.colors.accentText,
        text: t.colors.text,
        muted: t.colors.muted,
        bg: t.colors.bg,
        surface: t.colors.surface,
        border: t.colors.border,
        radius: t.radius,
        font: fontStack(t.font),
        headFont: fontStack(t.headingFont),
      },
      format,
      false,
    );
    const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "minisite.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAll = async () => {
    const hasCode = draft.html.trim() || draft.css.trim() || draft.js.trim();
    if (!hasCode) return;
    if (!(await confirm({ title: "Clear all custom code?", message: "Your HTML, CSS and JS will be cleared from both the editor and the live preview.", confirmLabel: "Clear all", tone: "default" }))) return;
    const blank = { html: "", css: "", js: "" };
    setDraft(blank);
    commit(blank, true);
    onClear?.();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: a, selectionEnd: b, value } = el;
    edit(`${value.slice(0, a)}  ${value.slice(b)}`);
    requestAnimationFrame(() => el.setSelectionRange(a + 2, a + 2));
  };

  const copyVar = (v: string) => {
    void navigator.clipboard?.writeText(`var(${v})`);
    setCopied(v);
    window.setTimeout(() => setCopied(null), 1200);
  };

  const value = draft[tab];
  const lines = value.split("\n").length;
  const chosen = CODE_SNIPPETS.find((x) => x.id === snippet);
  const activeFormat = CODE_FORMATS.find((f) => f.id === format) ?? CODE_FORMATS[0];
  const canSplitInline =
    !isFullHtmlDoc(draft.html) &&
    format !== "markdown" &&
    (/<style\b[^>]*>[\s\S]*?<\/style>/i.test(draft.html) || /<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/i.test(draft.html));
  const tabLabel = (k: CodeTab) => {
    if (k === "html") {
      if (format === "single") return "Single File";
      if (format === "markdown") return "Markdown";
      if (/^\s*<svg[\s>]/i.test(draft.html)) return "SVG / HTML";
      return "HTML";
    }
    if (k === "js" && format === "react") return "JSX / React";
    return k.toUpperCase();
  };

  return (
    <div className="space-y-3">
      {dialog}

      {fullPage && (
        <div className="rounded-xl border border-border bg-background p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="mb-0 flex items-center gap-1.5 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Engine / Format
            </Label>
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                ref={fileRef}
                type="file"
                accept=".html,.htm,.md,.markdown,.svg,.jsx,.txt"
                className="hidden"
                onChange={(e) => {
                  void handleUploadFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
                <FileUp className="h-3.5 w-3.5" /> Import file
              </Button>
              {(draft.html.trim() || draft.css.trim() || draft.js.trim()) && (
                <Button type="button" size="sm" variant="outline" onClick={handleDownloadHtml}>
                  <Download className="h-3.5 w-3.5" /> Export .html
                </Button>
              )}
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {CODE_FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={cn(
                  "cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors",
                  format === f.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">{activeFormat.hint}</p>
        </div>
      )}

      <div className="rounded-xl border border-border bg-background p-3">
        <Label className="text-xs">Start from a ready template or snippet</Label>
        <div className="flex flex-wrap gap-2">
          <select
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            className="h-9 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm"
          >
            {CODE_SNIPPETS.map((sn) => (
              <option key={sn.id} value={sn.id}>
                {sn.name}
              </option>
            ))}
          </select>
          <Button type="button" size="sm" variant="outline" onClick={applySnippet}>
            <Wand2 className="h-3.5 w-3.5" /> Use snippet
          </Button>
          {canSplitInline && (
            <Button type="button" size="sm" variant="outline" onClick={handleSplitInline}>
              Split CSS/JS
            </Button>
          )}
          {fullPage && (draft.html.trim() || draft.css.trim() || draft.js.trim()) && (
            <Button type="button" size="sm" variant="ghost" onClick={handleClearAll} className="text-red-500 hover:bg-red-500/10">
              <Trash2 className="h-3.5 w-3.5" /> Clear all
            </Button>
          )}
        </div>
        {chosen && <p className="mt-1.5 text-[11px] text-muted-foreground">{chosen.desc}</p>}
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-2">
          <div className="flex overflow-x-auto">
            {(["html", "css", "js"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={cn(
                  "-mb-px cursor-pointer whitespace-nowrap border-b-2 px-3 py-2 font-mono text-xs font-semibold",
                  tab === k ? "border-violet-400 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300",
                )}
              >
                {tabLabel(k)}
                {draft[k].trim() ? <span className="ml-1 text-violet-400">•</span> : null}
              </button>
            ))}
          </div>
          <span className="shrink-0 font-mono text-[10px] text-zinc-500">
            {lines} lines · {value.length.toLocaleString()} / {limit.toLocaleString()}
          </span>
        </div>
        <textarea
          value={value}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => commit(draft, true)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          wrap="off"
          rows={Math.min(fullPage ? 26 : 22, Math.max(fullPage ? 14 : 10, lines + 1))}
          placeholder={
            tab === "html"
              ? format === "markdown"
                ? "# Hi, I’m ...\n\nWrite Markdown headings, lists, tables & links here."
                : format === "single"
                  ? "<!DOCTYPE html>\n<html>\n  <head>...</head>\n  <body>...</body>\n</html>"
                  : format === "tailwind"
                    ? '<div class="min-h-screen bg-slate-950 text-white p-8">...</div>'
                    : fullPage
                      ? "Paste a full <!DOCTYPE html> single file OR HTML body (<header>...</header><main>...</main>)"
                      : "<div>Your HTML or <svg>…</div>"
              : tab === "css"
                ? fullPage
                  ? "/* Optional CSS (even in Single File, Tailwind or Markdown mode) */\nbody { margin: 0; }"
                  : ".box { color: var(--accent); }"
                : format === "react"
                  ? "const { useState } = React;\nfunction App() { return <h1 className='text-2xl font-bold'>Hello</h1>; }\nReactDOM.createRoot(document.getElementById('root')).render(<App />);"
                  : "// Your JavaScript…"
          }
          className="block w-full resize-y bg-transparent p-3 font-mono text-[12.5px] leading-relaxed text-zinc-100 outline-none placeholder:text-zinc-600"
          style={{ tabSize: 2 }}
        />
      </div>

      <div className="rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">
        <p className="mb-2">
          Optional template tokens available in CSS (tap to copy):
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CODE_VARIABLES.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => copyVar(v)}
              className="cursor-pointer rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-foreground hover:border-primary/50"
            >
              {copied === v ? "copied!" : `var(${v})`}
            </button>
          ))}
        </div>
        <p className="mt-2.5">
          {fullPage
            ? "Supports Single-File <!DOCTYPE html>, HTML/CSS/JS, Tailwind CSS, React JSX, Three.js / WebGL, SVG & Markdown — including external CDN libraries."
            : "Your code runs in a safe sandbox: it can show anything, run scripts and open links, but it cannot read visitor logins or change the rest of your page."}
        </p>
      </div>
    </div>
  );
}

function SpecialEditor({ sec, patch, upload }: { sec: MiniSiteSection; patch: (p: Partial<MiniSiteSection>) => void; upload: Upload }) {
  switch (BLOCK_BY_TYPE[sec.type]?.special) {
    case "code":
      return (
        <CodeEditor
          html={sec.html ?? ""}
          css={sec.css ?? ""}
          js={sec.js ?? ""}
          onPatch={(p) => patch(p)}
        />
      );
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

/** Firestore keeps one document per site (1 MB cap). New photos live in their own documents;
 *  only older inline photos still count here. */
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
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const picker = useImagePicker();
  const { confirm, dialog: confirmDialog } = useConfirm();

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
  const buildMode = data.profile.buildMode;
  const needsInitialChoice = !buildMode && sections.length === 0;
  const isCustomMode = buildMode === "custom";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "custom" && data.profile.buildMode !== "custom") {
      update((prev) => ({ ...prev, profile: { ...prev.profile, buildMode: "custom" } }));
    }
  }, [data.profile.buildMode, update]);

  const setBuildMode = (mode: "template" | "custom") => {
    update((prev) => ({ ...prev, profile: { ...prev.profile, buildMode: mode } }));
  };

  const upload: Upload = (cb, current) => picker.pick(cb, current);

  const setSections = (next: MiniSiteSection[], msg?: string) => {
    update((prev) => ({ ...prev, sections: next }));
    if (msg) showToast(msg);
  };
  /** Applied to the latest data, so a photo chosen later in the picker never overwrites newer edits. */
  const patchSection = (id: string, p: Partial<MiniSiteSection>) =>
    update((prev) => ({ ...prev, sections: (prev.sections ?? []).map((s) => (s.id === id ? { ...s, ...p } : s)) }));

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

  const remove = async (i: number) => {
    const s = sections[i];
    const ok = await confirm({
      title: "Delete this section?",
      message: (
        <>
          <span className="font-semibold text-foreground">{sectionName(s)}</span> will be removed from your website. This cannot be undone.
          <br />
          Tip: hide it instead if you may need it later.
        </>
      ),
      confirmLabel: "Delete section",
    });
    if (!ok) return;
    if (openId === s.id) setOpenId(null);
    update((prev) => ({ ...prev, sections: (prev.sections ?? []).filter((x) => x.id !== s.id) }));
    showToast("Section deleted");
  };

  const applyStarter = async (id: string, mode: "replace" | "append") => {
    const sp = STARTER_PAGES.find((p) => p.id === id);
    if (!sp) return;
    if (
      mode === "replace" &&
      sections.length &&
      !(await confirm({
        title: `Replace your page with "${sp.label}"?`,
        message: `All ${sections.length} current sections will be removed and the starter sections added. To keep them, use "Add below".`,
        confirmLabel: "Replace page",
      }))
    )
      return;
    const built = sp.build();
    setSections(mode === "replace" ? built : [...sections, ...built], `${sp.label} sections added`);
    setStarterOpen(false);
    setOpenId(null);
  };

  const addHere = (at: number) => (
    <div className="group relative hidden h-5 items-center justify-center sm:flex">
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
        {picker.modal}
        {confirmDialog}

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Website Builder</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isCustomMode
                ? "Design your entire website — header, body & footer — in your own HTML, CSS & JavaScript."
                : "Add, arrange and edit the sections of your website. Changes show in the preview right away."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => setBuildMode("template")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  !isCustomMode && !needsInitialChoice
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <LayoutTemplate className="h-3.5 w-3.5" /> Templates
              </button>
              <button
                type="button"
                onClick={() => setBuildMode("custom")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  isCustomMode
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Code2 className="h-3.5 w-3.5" /> Own HTML / CSS
              </button>
            </div>
            {!isCustomMode && (
              <>
                <Button type="button" size="sm" variant="outline" onClick={() => setStarterOpen(true)}>
                  <Wand2 className="h-4 w-4" /> Starter pages
                </Button>
                <Button type="button" size="sm" onClick={() => setLibraryAt(sections.length)}>
                  <Plus className="h-4 w-4" /> Add section
                </Button>
              </>
            )}
          </div>
        </div>

        {needsInitialChoice ? (
          <Card className="p-6 sm:p-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                First Step
              </p>
              <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                How would you like to build your website?
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Pick a ready-made template with modular blocks, or design the entire site yourself using HTML, CSS &amp; JavaScript. You can switch anytime.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setBuildMode("template");
                  setStarterOpen(true);
                }}
                className="group flex cursor-pointer flex-col items-start rounded-2xl border border-border bg-background p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <LayoutTemplate className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold group-hover:text-primary">
                  Ready-Made Templates &amp; Sections
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">
                  Choose from 48 responsive templates and arrange visual blocks like Hero, Products, Gallery, Reviews &amp; FAQ with zero coding.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  Start with Templates →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBuildMode("custom")}
                className="group flex cursor-pointer flex-col items-start rounded-2xl border border-border bg-background p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Code2 className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold group-hover:text-primary">
                  Own Code / Single-File Website
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">
                  Build or paste a Single-File HTML site, HTML/CSS/JS, Tailwind CSS, React JSX, Three.js 3D or Markdown website.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  Open Code Studio →
                </span>
              </button>
            </div>
          </Card>
        ) : isCustomMode ? (
          <Card className="p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">Full Website Code Studio (Single-File · HTML · Tailwind · React · Markdown)</h2>
                <p className="text-xs text-muted-foreground">
                  Paste a complete single-file website, upload an .html/.md/.jsx file, or write HTML, CSS, JS, Tailwind, React JSX or Markdown.
                </p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => setBuildMode("template")}>
                Switch to Templates
              </Button>
            </div>
            <CodeEditor
              fullPage
              format={data.profile.customFormat ?? "auto"}
              themeId={data.themeId}
              html={data.profile.customHtml ?? ""}
              css={data.profile.customCss ?? ""}
              js={data.profile.customJs ?? ""}
              onPatch={(p) =>
                update((prev) => ({
                  ...prev,
                  profile: {
                    ...prev.profile,
                    customFormat: p.format !== undefined ? p.format : prev.profile.customFormat,
                    customHtml: p.html !== undefined ? p.html : prev.profile.customHtml,
                    customCss: p.css !== undefined ? p.css : prev.profile.customCss,
                    customJs: p.js !== undefined ? p.js : prev.profile.customJs,
                  },
                }))
              }
              onClear={() =>
                update((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, customHtml: "", customCss: "", customJs: "" },
                }))
              }
            />
          </Card>
        ) : (
        <>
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
            <div className="space-y-2 sm:space-y-0">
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
                        {/* Phones: one menu button with every action. */}
                        <div className="relative shrink-0 sm:hidden">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 px-0"
                            onClick={() => setMenuFor(menuFor === sec.id ? null : sec.id)}
                            aria-label="Section actions"
                            aria-expanded={menuFor === sec.id}
                          >
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                          {menuFor === sec.id && (
                            <>
                              <button type="button" className="fixed inset-0 z-40 cursor-default bg-black/50" aria-label="Close menu" onClick={() => setMenuFor(null)} />
                              <div className="fixed inset-x-3 bottom-3 z-50 overflow-hidden rounded-2xl border border-border bg-card py-1 shadow-2xl">
                                <p className="truncate border-b border-border px-4 py-3 text-xs font-semibold text-muted-foreground">{sectionName(sec)}</p>
                                {[
                                  { label: "Move up", icon: ArrowUp, run: () => move(i, i - 1), off: i === 0 },
                                  { label: "Move down", icon: ArrowDown, run: () => move(i, i + 1), off: i === sections.length - 1 },
                                  { label: "Add section below", icon: Plus, run: () => setLibraryAt(i + 1), off: false },
                                  { label: "Duplicate", icon: Copy, run: () => duplicate(i), off: false },
                                  { label: sec.enabled ? "Hide from website" : "Show on website", icon: sec.enabled ? EyeOff : Eye, run: () => patchSection(sec.id, { enabled: !sec.enabled }), off: false },
                                ].map((a) => (
                                  <button
                                    key={a.label}
                                    type="button"
                                    disabled={a.off}
                                    onClick={() => {
                                      setMenuFor(null);
                                      a.run();
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    <a.icon className="h-4 w-4 text-muted-foreground" /> {a.label}
                                  </button>
                                ))}
                                <div className="my-1 h-px bg-border" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMenuFor(null);
                                    void remove(i);
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-500/10"
                                >
                                  <Trash2 className="h-4 w-4" /> Delete section
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                        <div className="hidden shrink-0 items-center sm:flex">
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" disabled={i === 0} onClick={() => move(i, i - 1)} title="Move up">
                            <ArrowUp className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" disabled={i === sections.length - 1} onClick={() => move(i, i + 1)} title="Move down">
                            <ArrowDown className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="sm" className="h-8 px-1.5" onClick={() => duplicate(i)} title="Duplicate">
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
        </>
        )}

        <p className="text-xs text-muted-foreground">
          Photos: up to {MAX_IMAGES} per account, JPG or WebP, under 100 KB each.{" "}
          <a href={COMPRESS_URL} target="_blank" rel="noopener" className="font-medium text-primary hover:underline">
            Compress a photo free
          </a>
        </p>

        {docPct >= 50 && (
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="shrink-0">Site data</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <span className={cn("block h-full rounded-full", docPct > 85 ? "bg-red-500" : "bg-amber-500")} style={{ width: `${docPct}%` }} />
            </span>
            <span className="shrink-0 tabular-nums">{Math.round(docBytes / 1024)} KB / 1 MB</span>
          </div>
        )}
        {docPct >= 50 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Older photos are saved inside your site data. Re-add them from “Your photos” to free space.
          </p>
        )}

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
