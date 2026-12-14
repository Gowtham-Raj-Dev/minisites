"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import { Check, Code2, ExternalLink, ImagePlus, Link2, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageProblem, useImageLibrary } from "@/components/builder/image-picker";
import { COMPRESS_URL, MAX_IMAGES, RESIZE_URL, formatKb, imageUrl, type SiteImage } from "@/lib/site-images";
import { cn } from "@/lib/utils";

const altText = (img: SiteImage) => img.name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim() || "Photo";

/** Images tab of the code editor: upload a photo, copy its address, use it in the code. */
export function CodeImages({ markdown }: { markdown: boolean }) {
  const { uid, images, busy, problem, count, full, upload, remove, dialog } = useImageLibrary(true);
  const [copied, setCopied] = useState("");
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const copy = (text: string, id: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(id);
    window.setTimeout(() => setCopied(""), 1400);
  };
  const tagOf = (img: SiteImage) => (markdown ? `![${altText(img)}](${imageUrl(img)})` : `<img src="${imageUrl(img)}" alt="${altText(img)}" />`);

  return (
    <div className="thin-scroll h-[540px] space-y-4 overflow-y-auto bg-card p-4">
      {dialog}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void upload([...e.dataTransfer.files]);
        }}
        className={cn("flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors", over ? "border-primary bg-primary/10" : "border-border bg-background")}
      >
        <div className="min-w-[200px] flex-1">
          <p className="text-sm font-semibold">Upload photos, then copy the URL into your code</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {count} / {MAX_IMAGES} used · JPG or WebP · under 100 KB each · drop files here
          </p>
        </div>
        <Button type="button" size="sm" disabled={busy || full} onClick={() => fileRef.current?.click()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Upload photos
        </Button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/webp,.jpg,.jpeg,.webp"
          hidden
          onChange={(e) => {
            void upload([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
      </div>

      <ImageProblem problem={problem} />

      {!problem?.compress && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span>Photo over 100 KB, or a PNG? Compress it to WebP first, then upload it here.</span>
          <a href={COMPRESS_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            Image Compressor <ExternalLink className="h-3 w-3" />
          </a>
          <a href={RESIZE_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            Image Resizer <ExternalLink className="h-3 w-3" />
          </a>
        </p>
      )}

      {!uid ? (
        <p className="py-10 text-center text-xs text-muted-foreground">Log in to upload your own photos.</p>
      ) : images === null ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-48 rounded-xl" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No photos yet. Upload one to get its URL.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img) => {
            const url = imageUrl(img);
            const key = img.id || img.name;
            return (
              <div key={key} className="overflow-hidden rounded-xl border border-border bg-background">
                <img src={img.data} alt="" className="aspect-video w-full bg-muted object-cover" />
                <div className="space-y-2 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-xs font-semibold" title={img.name}>
                      {img.name || "Photo"}
                    </p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{formatKb(img.bytes)}</span>
                  </div>
                  <input
                    readOnly
                    value={url}
                    aria-label={`URL of ${img.name || "photo"}`}
                    onFocus={(e) => e.currentTarget.select()}
                    className="block w-full truncate rounded-md border border-border bg-muted/50 px-2 py-1.5 font-mono text-[11px] text-muted-foreground outline-none focus:border-ring"
                  />
                  <div className="flex items-center gap-1.5">
                    <Button type="button" size="sm" className="h-8 min-w-0 flex-1 px-2 text-xs shadow-none" onClick={() => copy(url, `${key}-url`)}>
                      {copied === `${key}-url` ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                      {copied === `${key}-url` ? "Copied" : "Copy URL"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 px-2"
                      onClick={() => copy(tagOf(img), `${key}-tag`)}
                      title={markdown ? "Copy as Markdown" : "Copy as <img> tag"}
                      aria-label={markdown ? "Copy as Markdown" : "Copy as img tag"}
                    >
                      {copied === `${key}-tag` ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Code2 className="h-3.5 w-3.5" />}
                    </Button>
                    {img.id && (
                      <Button type="button" size="sm" variant="ghost" className="h-8 px-2" onClick={() => void remove(img)} title="Delete photo" aria-label="Delete photo">
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground">These URLs work inside your MiniSites website. On other websites, upload the photo there.</p>
    </div>
  );
}
