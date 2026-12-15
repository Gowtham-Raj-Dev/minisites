"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, ImagePlus, Loader2, Trash2, TriangleAlert, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { photo } from "@/lib/photos";
import { cn } from "@/lib/utils";
import {
  ACCEPT_IMAGES,
  COMPRESS_URL,
  MAX_IMAGES,
  MAX_IMAGE_LABEL,
  RESIZE_URL,
  checkImage,
  deleteSiteImage,
  formatKb,
  listSiteImages,
  uploadSiteImage,
  type SiteImage,
} from "@/lib/site-images";

/** Free real photos from the shared library (public/designs/img), one row per kind of business. */
export const SAMPLE_IMAGES = [
  "cafe-room", "dosa", "idli", "biryani", "latte-art", "cake-berry", "bread-loaf", "plate-citrus", "chef-plating",
  "saree-red", "saree-plum", "gold-necklace", "clothes-rail", "pottery-wheel", "sneaker-white", "watch-marble", "veg-market", "candle-jars",
  "salon-chairs", "blowdry", "makeup", "nails-paint", "yoga-vineyard", "deadlift", "gym-floor", "clinic-room", "lodge",
  "meeting-white", "desk-plant", "handshake", "cowork-loft", "code-monitor", "books-open", "class-study", "kids-painting", "microscope",
  "mandap", "wedding-bouquet", "marigold-bloom", "party-crowd", "concert-lights", "camera-hands", "couple-lake", "painter-studio", "studio-mics",
  "house-white", "house-dusk", "living", "kitchen-white", "electrician-wiring", "mechanic-engine", "dog-grooming", "backwater", "temple",
].map((n) => photo(n));

export type Problem = {
  message: string;
  /** True when the fix is our compressor / resizer (file too big or wrong type). */
  compress: boolean;
  reason?: "size" | "type";
  file?: { name: string; bytes: number };
  /** How many other files in the same drop were also refused. */
  others?: number;
} | null;

/** The signed-in user's photos: list, upload and delete. Shared by the picker and the code studio. */
export function useImageLibrary(active: boolean) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [images, setImages] = useState<SiteImage[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const { confirm, dialog } = useConfirm();

  useEffect(() => {
    if (!active || !uid) return;
    let alive = true;
    listSiteImages(uid)
      .then((rows) => alive && setImages(rows))
      .catch(() => {
        if (!alive) return;
        setImages([]);
        setProblem({ message: "Could not load your photos. Check your connection and open this again.", compress: false });
      });
    return () => {
      alive = false;
    };
  }, [active, uid]);

  const count = images?.length ?? 0;

  /** Uploads the files that pass the check and returns them; the first problem is shown. */
  const upload = async (files: File[]): Promise<SiteImage[]> => {
    if (!files.length || busy) return [];
    setProblem(null);
    if (!uid) {
      setProblem({ message: "Please log in to upload photos.", compress: false });
      return [];
    }
    const done: SiteImage[] = [];
    let issue: Problem = null;
    let refused = 0;
    setBusy(true);
    for (const file of files) {
      const check = checkImage(file);
      if (!check.ok) {
        refused += 1;
        issue ??= {
          message: check.reason === "size" ? `Photos must be ${MAX_IMAGE_LABEL} or less.` : check.message,
          compress: true,
          reason: check.reason,
          file: { name: file.name, bytes: file.size },
        };
        continue;
      }
      if (count + done.length >= MAX_IMAGES) {
        issue ??= { message: `You already have ${MAX_IMAGES} photos. Delete one below to add a new one.`, compress: false };
        break;
      }
      try {
        const img = await uploadSiteImage(uid, file, count + done.length);
        done.push(img);
        setImages((prev) => [img, ...(prev ?? [])]);
      } catch (e) {
        issue ??= { message: e instanceof Error ? e.message : "Upload failed. Please try again.", compress: false };
      }
    }
    if (issue?.compress && refused > 1) issue = { ...issue, others: refused - 1 };
    setProblem(issue);
    setBusy(false);
    return done;
  };

  const remove = async (img: SiteImage) => {
    const ok = await confirm({
      title: "Delete this photo?",
      message: `It frees one of your ${MAX_IMAGES} photo slots. If the photo is used on your website or in your code, it will disappear there too.`,
      confirmLabel: "Delete photo",
    });
    if (!ok) return;
    try {
      await deleteSiteImage(img.id);
      setImages((prev) => (prev ?? []).filter((x) => x.id !== img.id));
    } catch {
      setProblem({ message: "Could not delete this photo. Please try again.", compress: false });
    }
  };

  return { uid, images, busy, problem, setProblem, count, full: count >= MAX_IMAGES, upload, remove, dialog };
}

/** Why an upload was refused, with our free compressor and resizer one click away. */
export function ImageProblem({ problem, onClose }: { problem: Problem; onClose?: () => void }) {
  if (!problem) return null;
  const { file } = problem;
  return (
    <div role="alert" className="relative rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close message"
          className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-amber-500/15 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <div className="flex items-start gap-2.5 pr-6">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div className="min-w-0 flex-1">
          {file && (
            <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-sm font-semibold text-foreground">
              <span className="max-w-full truncate">{file.name || "This file"}</span>
              <span className="shrink-0 font-normal text-muted-foreground">is {formatKb(file.bytes)}</span>
            </p>
          )}
          <p className={cn("text-sm text-foreground", file ? "mt-0.5" : "font-semibold")}>{problem.message}</p>
          {problem.others ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {problem.others} more {problem.others === 1 ? "file was" : "files were"} also not uploaded.
            </p>
          ) : null}
        </div>
      </div>
      {problem.compress && (
        <div className="mt-3 pl-[26px]">
          <p className="text-xs text-muted-foreground">
            Make it smaller with our free tools, then come back and upload it here. Tip: resize it to about 800 px wide and save it as WebP.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={COMPRESS_URL} target="_blank" rel="noopener" className={buttonVariants({ size: "sm" })}>
              Compress photo <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a href={RESIZE_URL} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", variant: "outline" })}>
              Resize photo <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

/** Your-photos library: up to 20 small JPG/WebP photos (MAX_IMAGE_LABEL each), plus free sample pictures. */
export function ImagePickerModal({
  open,
  onClose,
  onPick,
  current,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (src: string) => void;
  current?: string;
}) {
  const { uid, images, busy, problem, setProblem, count, full, upload, remove, dialog } = useImageLibrary(open);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (file?: File) => {
    const [img] = file ? await upload([file]) : [];
    if (!img) return;
    onPick(img.ref);
    onClose();
  };

  const close = () => {
    setProblem(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title="Your photos" className="max-w-2xl">
      {dialog}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
          <div className="text-xs text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">
                {count} / {MAX_IMAGES} photos used
              </span>{" "}
              · JPG or WebP · {MAX_IMAGE_LABEL} or less each
            </p>
            <a href={COMPRESS_URL} target="_blank" rel="noopener" className="mt-0.5 inline-flex items-center gap-1 font-medium text-primary hover:underline">
              Photo too big? Compress it free <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <Button type="button" size="sm" disabled={busy || full} onClick={() => fileRef.current?.click()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            Upload photo
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT_IMAGES}
            hidden
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        <ImageProblem problem={problem} onClose={() => setProblem(null)} />

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">My photos</p>
          {!uid ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">Log in to upload your own photos.</p>
          ) : images === null ? (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="skeleton aspect-square rounded-lg" />
              ))}
            </div>
          ) : images.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">No photos yet. Upload your first one above.</p>
          ) : (
            <div className="grid max-h-64 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-5">
              {images.map((img) => (
                <div key={img.id || img.ref.slice(0, 40)} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onPick(img.ref);
                      close();
                    }}
                    className={cn(
                      "block w-full cursor-pointer overflow-hidden rounded-lg border-2",
                      current === img.ref ? "border-primary" : "border-transparent hover:border-primary/50",
                    )}
                    title={`${img.name || "Photo"} · ${formatKb(img.bytes)}`}
                  >
                    <img src={img.data} alt="" className="aspect-square w-full object-cover" />
                  </button>
                  {img.id && (
                    <button
                      type="button"
                      onClick={() => void remove(img)}
                      className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                      title="Delete photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <span className="pointer-events-none absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[10px] text-white">{formatKb(img.bytes)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sample pictures (free, not counted)</p>
          <div className="grid max-h-64 grid-cols-5 gap-2 overflow-y-auto pr-1 sm:grid-cols-9">
            {SAMPLE_IMAGES.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  onPick(src);
                  close();
                }}
                className={cn("cursor-pointer overflow-hidden rounded-lg border-2", current === src ? "border-primary" : "border-transparent hover:border-primary/50")}
              >
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/** Opens the photo library and hands the chosen image to a callback. */
export function useImagePicker() {
  const [state, setState] = useState<{ cb: (src: string) => void; current?: string } | null>(null);
  const pick = useCallback((cb: (src: string) => void, current?: string) => setState({ cb, current }), []);
  const modal = (
    <ImagePickerModal
      open={state !== null}
      current={state?.current}
      onClose={() => setState(null)}
      onPick={(src) => state?.cb(src)}
    />
  );
  return { pick, modal };
}
