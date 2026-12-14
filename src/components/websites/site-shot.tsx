"use client";

import { useEffect, useRef, useState } from "react";
import { SiteView } from "@/components/site/site-view";
import type { AppData } from "@/lib/types";

const SCREENS = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};

/**
 * The owner's real site, drawn at desktop or phone size and scaled down to fit. Templates and own
 * code both use their own layout for that width. Starts only when the card comes near the screen.
 */
function SiteShot({ data, device }: { data?: AppData; device: keyof typeof SCREENS }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [seen, setSeen] = useState(false);
  const { width, height } = SCREENS[device];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width));
    ro.observe(el);
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [width]);

  return (
    <div ref={ref} inert aria-hidden className="relative w-full select-none overflow-hidden bg-muted" style={{ aspectRatio: `${width} / ${height}` }}>
      {data && seen && scale > 0 ? (
        // Not a flex box: that would squeeze the page into the window and flatten its hero.
        <div className="absolute left-0 top-0 origin-top-left overflow-hidden" style={{ width, height, transform: `scale(${scale})` }}>
          <SiteView data={data} preview quiet />
        </div>
      ) : (
        <div className="absolute inset-0 animate-pulse bg-muted" />
      )}
    </div>
  );
}

/** Desktop browser with the phone version standing in front of it. */
export function DeviceShots({ data, username }: { data?: AppData; username: string }) {
  return (
    <div className="relative pb-[7%] pr-[9%]">
      <div className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 shadow-xl shadow-black/25 sm:rounded-xl">
        <div className="flex h-6 items-center gap-2 px-2.5 sm:h-7">
          <span className="flex gap-1" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
          </span>
          <span className="min-w-0 flex-1 truncate rounded bg-zinc-800 px-2 py-0.5 text-[10px] leading-tight text-zinc-300">
            minisites.codelove.in/{username}
          </span>
        </div>
        <SiteShot data={data} device="desktop" />
      </div>
      <div className="absolute bottom-0 right-0 w-[23%] overflow-hidden rounded-[13px] border-[3px] border-zinc-900 bg-zinc-900 shadow-xl shadow-black/40 ring-1 ring-zinc-600 sm:rounded-[18px] sm:border-4">
        <div className="overflow-hidden rounded-[9px] sm:rounded-[13px]">
          <SiteShot data={data} device="mobile" />
        </div>
      </div>
    </div>
  );
}
