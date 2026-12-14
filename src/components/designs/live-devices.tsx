"use client";

import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

/** A real page laid out at `width` and scaled down to fit its box. */
function ScaledPage({ src, width, title, className }: { src: string; width: number; title: string; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = box.w / width;
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-white", className)}>
      {scale > 0 && (
        <iframe
          src={src}
          title={title}
          sandbox="allow-scripts allow-popups"
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width, height: box.h / scale, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}

const DEVICES = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "phone", label: "Phone", icon: Smartphone },
] as const;

/** The design running live on a desktop and a phone: side by side on wide screens, one at a time on small ones. */
export function LiveDevices({ src, name }: { src: string; name: string }) {
  const [device, setDevice] = useState<"desktop" | "phone">("phone");
  return (
    <div>
      <div role="group" aria-label="Screen size" className="mx-auto mb-5 flex w-fit rounded-xl border border-border bg-card p-1 lg:hidden">
        {DEVICES.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={device === d.id}
            onClick={() => setDevice(d.id)}
            className={cn(
              "flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium",
              device === d.id ? "bg-foreground text-background" : "text-muted-foreground",
            )}
          >
            <d.icon className="h-4 w-4" /> {d.label}
          </button>
        ))}
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_290px] lg:items-end lg:gap-8">
        <div className={cn("overflow-hidden rounded-xl bg-zinc-900 shadow-2xl shadow-black/25 ring-1 ring-black/10 dark:ring-white/15 lg:block", device === "desktop" ? "block" : "hidden")}>
          <div className="flex h-8 items-center gap-1.5 px-3.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
            ))}
          </div>
          <ScaledPage src={src} width={1280} title={`${name} on a desktop`} className="aspect-[16/10.6]" />
        </div>
        <div className={cn("mx-auto w-full max-w-[320px] rounded-[2.6rem] bg-zinc-900 p-2.5 shadow-2xl shadow-black/30 ring-1 ring-black/10 dark:ring-white/15 lg:block", device === "phone" ? "block" : "hidden")}>
          <ScaledPage src={src} width={390} title={`${name} on a phone`} className="aspect-[9/18.6] rounded-[2rem]" />
        </div>
      </div>
    </div>
  );
}
