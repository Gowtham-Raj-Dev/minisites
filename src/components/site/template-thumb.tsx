"use client";

import { useEffect, useRef, useState } from "react";
import { SiteView } from "./site-view";
import { cn } from "@/lib/utils";
import type { AppData } from "@/lib/types";

interface TemplateThumbProps {
  data: AppData;
  templateId: string;
  /** Width the page is laid out at before it is scaled down (1200 = desktop, 390 = phone). */
  virtualWidth?: number;
  /** Render the whole page instead of only the navigation and hero. */
  full?: boolean;
  className?: string;
  background?: string;
}

/** A live, scaled-down render of a template. Renders only once it scrolls into view. */
export function TemplateThumb({ data, templateId, virtualWidth = 1200, full = false, className, background }: TemplateThumbProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / virtualWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [virtualWidth]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)} style={{ background }}>
      {visible && scale > 0 && (
        <div
          inert
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
          style={{ width: virtualWidth, transform: `scale(${scale})` }}
        >
          <SiteView data={data} templateId={templateId} preview thumb={!full} skipFonts />
        </div>
      )}
    </div>
  );
}
