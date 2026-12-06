"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, Monitor, Smartphone, X } from "lucide-react";
import { ProfileView } from "./profile-view";
import { cn } from "@/lib/utils";
import type { AppData } from "@/lib/types";

const DESKTOP_VIRTUAL_WIDTH = 1200;
const DESKTOP_FRAME_WIDTH = 346;
const DESKTOP_SCALE = DESKTOP_FRAME_WIDTH / DESKTOP_VIRTUAL_WIDTH;
const DESKTOP_VIEWPORT_HEIGHT = 270;
const DESKTOP_MIN_VIRTUAL_HEIGHT = Math.ceil(DESKTOP_VIEWPORT_HEIGHT / DESKTOP_SCALE);

/** Sticky live preview panel (Mobile + Desktop switcher) used across dashboard editor pages. */
export function PreviewFrame({ data }: { data: AppData }) {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const desktopInnerRef = useRef<HTMLDivElement>(null);
  const [scaledHeight, setScaledHeight] = useState<number>(DESKTOP_VIEWPORT_HEIGHT);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const username = data.profile.username;

  useEffect(() => {
    if (device !== "desktop") return;
    const el = desktopInnerRef.current;
    if (!el) return;

    const updateHeight = () => {
      const h = Math.max(DESKTOP_MIN_VIRTUAL_HEIGHT, el.scrollHeight);
      setScaledHeight(Math.ceil(h * DESKTOP_SCALE));
    };
    updateHeight();

    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [device, data]);

  return (
    <>
      {/* Phones and tablets: a floating button opens a full-screen preview. */}
      <button
        type="button"
        onClick={() => setPhoneOpen(true)}
        className="brand-gradient fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-primary/30 lg:hidden"
      >
        <Eye className="h-4 w-4" /> Preview
      </button>
      {phoneOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background lg:hidden" role="dialog" aria-modal="true" aria-label="Website preview">
          <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
            <span className="truncate text-sm font-semibold">Preview · minisites.codelove.in/{username || "yourname"}</span>
            <button
              type="button"
              onClick={() => setPhoneOpen(false)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <ProfileView data={data} preview />
          </div>
        </div>
      )}
      <PreviewPanel data={data} device={device} setDevice={setDevice} desktopInnerRef={desktopInnerRef} scaledHeight={scaledHeight} username={username} />
    </>
  );
}

function PreviewPanel({
  data,
  device,
  setDevice,
  desktopInnerRef,
  scaledHeight,
  username,
}: {
  data: AppData;
  device: "mobile" | "desktop";
  setDevice: (d: "mobile" | "desktop") => void;
  desktopInnerRef: React.RefObject<HTMLDivElement | null>;
  scaledHeight: number;
  username: string;
}) {
  return (
    <div className="hidden lg:sticky lg:top-20 lg:self-start lg:flex lg:flex-col lg:items-center">
      <div className="mb-3 flex w-full max-w-[348px] items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
              device === "mobile"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
              device === "desktop"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
        </div>

        {username ? (
          <Link
            href={`/${username}`}
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            Live <ExternalLink className="h-3 w-3" />
          </Link>
        ) : (
          <span className="text-[11px] font-medium text-muted-foreground">Live preview</span>
        )}
      </div>

      {device === "mobile" ? (
        <div className="relative mx-auto w-[292px] rounded-[2.6rem] border-[7px] border-zinc-800 bg-zinc-950 p-0.5 shadow-2xl shadow-black/60 ring-1 ring-white/15">
          {/* Top speaker / camera pill */}
          <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-zinc-950 ring-1 ring-white/10" />
          <div
            id="preview-scroll-container"
            className="h-[min(570px,calc(100vh-11rem))] overflow-y-auto rounded-[2.1rem] no-scrollbar"
          >
            <ProfileView data={data} preview previewDevice="mobile" />
          </div>
        </div>
      ) : (
        <div className="flex w-[348px] flex-col items-center">
          <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/50 ring-1 ring-white/10">
            <div className="flex h-8 shrink-0 items-center gap-2 border-b border-border bg-muted px-3">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </span>
              <span className="ml-1 flex-1 truncate rounded-md bg-background/80 px-2 py-0.5 text-[10px] text-muted-foreground">
                minisites.codelove.in/{username || "yourname"}
              </span>
            </div>
            <div
              className="w-full overflow-y-auto overflow-x-hidden no-scrollbar"
              style={{ height: `${DESKTOP_VIEWPORT_HEIGHT}px` }}
            >
              <div
                className="relative overflow-hidden"
                style={{ width: `${DESKTOP_FRAME_WIDTH}px`, height: `${scaledHeight}px` }}
              >
                <div
                  ref={desktopInnerRef}
                  className="flex flex-col"
                  style={{
                    width: `${DESKTOP_VIRTUAL_WIDTH}px`,
                    minHeight: `${DESKTOP_MIN_VIRTUAL_HEIGHT}px`,
                    transform: `scale(${DESKTOP_SCALE})`,
                    transformOrigin: "top left",
                  }}
                >
                  <ProfileView data={data} preview previewDevice="desktop" />
                </div>
              </div>
            </div>
          </div>
          {/* Minimal monitor stand base */}
          <div className="h-3 w-12 rounded-b-sm bg-border/80" />
          <div className="h-1.5 w-28 rounded-full bg-border" />
          <p className="mt-2 text-[11px] text-muted-foreground">
            Scroll inside screen to view full desktop page
          </p>
        </div>
      )}
    </div>
  );
}
