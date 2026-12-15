"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { SiteView } from "@/components/site/site-view";
import { sampleData } from "@/lib/site-samples";
import type { SiteTemplate } from "@/lib/themes";
import { cn } from "@/lib/utils";

/** The whole sample site laid out at `width` and zoomed to fit, so it scrolls inside its frame. */
function ZoomedSite({ template, width, className }: { template: SiteTemplate; width: number; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0);
  const data = useMemo(() => sampleData(template.category, template.id), [template]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setZoom(el.clientWidth / width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} className={cn("overflow-y-auto overflow-x-hidden overscroll-contain", className)} style={{ background: template.colors.bg }}>
      {zoom > 0 && (
        <div style={{ width, zoom }}>
          <SiteView data={data} templateId={template.id} preview />
        </div>
      )}
    </div>
  );
}

const DEVICES = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "phone", label: "Phone", icon: Smartphone },
] as const;

/** A section template running with its sample business on a desktop and a phone; scroll inside each screen. */
export function SectionTemplateLive({ template }: { template: SiteTemplate }) {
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
            className={cn("flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium", device === d.id ? "bg-foreground text-background" : "text-muted-foreground")}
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
          <ZoomedSite template={template} width={1280} className="aspect-[16/10.6]" />
        </div>
        <div className={cn("mx-auto w-full max-w-[320px] rounded-[2.6rem] bg-zinc-900 p-2.5 shadow-2xl shadow-black/30 ring-1 ring-black/10 dark:ring-white/15 lg:block", device === "phone" ? "block" : "hidden")}>
          <ZoomedSite template={template} width={390} className="aspect-[9/18.6] rounded-[2rem]" />
        </div>
      </div>
    </div>
  );
}
