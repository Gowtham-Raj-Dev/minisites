"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, CodeXml, FileText, ImageUp, Info, Link2, Loader2, Minimize2, Scaling, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { ImageProblem, useImageLibrary } from "@/components/builder/image-picker";
import { cn } from "@/lib/utils";
import {
  ACCEPT_IMAGES,
  COMPRESS_URL,
  MAX_IMAGES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
  RESIZE_URL,
  formatKb,
  imageAlt,
  imageUrl,
  type SiteImage,
} from "@/lib/site-images";

/** Copies text; falls back to a hidden textarea where the Clipboard API is missing. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

/** Dashboard Photos page: upload small photos, copy their URL, delete them. */
export function PhotoLibrary() {
  const { uid, images, busy, problem, setProblem, count, full, upload, remove, dialog } = useImageLibrary(true);
  const { showToast } = useToast();
  const [copied, setCopied] = useState("");
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const loading = images === null;
  const pct = Math.min(100, Math.round((count / MAX_IMAGES) * 100));

  const send = async (files: File[]) => {
    const done = await upload(files);
    if (done.length) showToast(done.length === 1 ? "Copy its URL below to use it." : "Copy their URLs below to use them.", done.length === 1 ? "Photo uploaded" : `${done.length} photos uploaded`);
  };

  const copy = async (text: string, key: string) => {
    if (await copyText(text)) {
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? "" : c)), 1600);
    } else {
      showToast("Select the URL and copy it by hand.", "Could not copy");
    }
  };

  return (
    <div className="space-y-6">
      {dialog}

      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Photos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload small photos and copy their URL to use in your Website Builder and code. Each photo must be {MAX_IMAGE_LABEL} or less.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Upload area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!full) setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            if (!full) void send([...e.dataTransfer.files]);
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors",
            over ? "border-primary bg-primary/10" : "border-border bg-card",
            full && "opacity-70",
          )}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImageUp className="h-6 w-6" />}
          </span>
          <div>
            <p className="font-display text-base font-semibold">
              {busy ? "Uploading..." : full ? `All ${MAX_IMAGES} photo slots are used` : "Drag and drop photos here"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {full ? "Delete a photo below to add a new one." : `JPG or WebP · ${MAX_IMAGE_LABEL} or less each · up to ${MAX_IMAGES} photos`}
            </p>
          </div>
          <Button type="button" size="sm" disabled={busy || full || !uid} onClick={() => fileRef.current?.click()}>
            <ImageUp className="h-4 w-4" /> Choose photos
          </Button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept={ACCEPT_IMAGES}
            hidden
            onChange={(e) => {
              void send([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </div>

        {/* Usage + tools */}
        <Card className="flex flex-col gap-4 rounded-3xl p-5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold">Photo slots</p>
              <p className="text-sm tabular-nums text-muted-foreground">
                {loading ? "..." : (
                  <>
                    <span className="font-semibold text-foreground">{count}</span> of {MAX_IMAGES} used
                  </>
                )}
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={MAX_IMAGES} aria-valuenow={count} aria-label="Photo slots used">
              <div className={cn("h-full rounded-full transition-all", full ? "bg-amber-500" : "bg-primary")} style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="border-t border-border pt-4">
            <p className="text-sm font-semibold">Photo too big?</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Make it smaller with our free tools, then come back and upload it here. Tip: resize to about 800 px wide and save as WebP.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a href={COMPRESS_URL} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", variant: "outline" })}>
                <Minimize2 className="h-3.5 w-3.5" /> Compress
              </a>
              <a href={RESIZE_URL} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", variant: "outline" })}>
                <Scaling className="h-3.5 w-3.5" /> Resize
              </a>
            </div>
          </div>
        </Card>
      </div>

      <ImageProblem problem={problem} onClose={() => setProblem(null)} />

      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">Your photos</h2>
          {!loading && images.length > 0 && <p className="text-xs text-muted-foreground">Newest first</p>}
        </div>

        {!uid ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">Log in to upload your own photos.</p>
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-72 rounded-2xl" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-12 text-center">
            <p className="text-sm font-semibold">No photos yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Upload your first photo above to get its URL.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {images.map((img) => (
              <PhotoCard key={img.id || img.data.slice(-40)} img={img} copied={copied} onCopy={copy} onDelete={() => void remove(img)} />
            ))}
          </div>
        )}
      </div>

      <p className="flex items-start gap-2 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
        <span>
          These URLs work inside your MiniSites pages and code (the{" "}
          <Link href="/dashboard/sections" className="font-semibold text-primary hover:underline">
            Website Builder
          </Link>{" "}
          and its code studio). They do not work on other websites; to use a photo elsewhere, upload it there.
        </span>
      </p>
    </div>
  );
}

function PhotoCard({
  img,
  copied,
  onCopy,
  onDelete,
}: {
  img: SiteImage;
  copied: string;
  onCopy: (text: string, key: string) => void;
  onDelete: () => void;
}) {
  const url = imageUrl(img);
  const key = img.id || img.name;
  const alt = imageAlt(img);
  const big = img.bytes > MAX_IMAGE_BYTES;
  const done = (k: string) => copied === `${key}-${k}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="bg-muted">
        <img src={img.data} alt={alt} className="aspect-video w-full object-cover sm:aspect-[4/3]" loading="lazy" />
      </div>
      <div className="space-y-2.5 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-semibold" title={img.name}>
            {img.name || "Photo"}
          </p>
          <span className={cn("shrink-0 text-xs tabular-nums", big ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
            {formatKb(img.bytes)}
          </span>
        </div>
        <input
          readOnly
          value={url}
          aria-label={`URL of ${img.name || "photo"}`}
          onFocus={(e) => e.currentTarget.select()}
          className="block w-full truncate rounded-lg border border-border bg-muted/50 px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground outline-none focus:border-ring"
        />
        <Button type="button" size="sm" className="h-9 w-full shadow-none" onClick={() => onCopy(url, `${key}-url`)}>
          {done("url") ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
          {done("url") ? "Copied" : "Copy URL"}
        </Button>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 min-w-0 flex-1 px-2 text-xs"
            onClick={() => onCopy(`<img src="${url}" alt="${alt}" />`, `${key}-tag`)}
            title="Copy as an HTML <img> tag"
          >
            {done("tag") ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <CodeXml className="h-3.5 w-3.5" />}
            {done("tag") ? "Copied" : "<img> tag"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 min-w-0 flex-1 px-2 text-xs"
            onClick={() => onCopy(`![${alt}](${url})`, `${key}-md`)}
            title="Copy as Markdown"
          >
            {done("md") ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <FileText className="h-3.5 w-3.5" />}
            {done("md") ? "Copied" : "Markdown"}
          </Button>
          {img.id && (
            <Button type="button" size="sm" variant="ghost" className="h-8 w-8 shrink-0 px-0 text-red-500 hover:bg-red-500/10" onClick={onDelete} title="Delete photo" aria-label={`Delete ${img.name || "photo"}`}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
        {big && <p className="text-[11px] text-amber-600 dark:text-amber-400">Older photo, bigger than {MAX_IMAGE_LABEL}. It still works.</p>}
      </div>
    </div>
  );
}
