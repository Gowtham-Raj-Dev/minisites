"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TemplateThumb } from "@/components/site/template-thumb";
import { categoryOf, getTheme } from "@/lib/themes";
import { sampleData } from "@/lib/site-samples";

const SHOWCASE_IDS = [
  "cafe-cream",
  "agency-noir",
  "boutique",
  "salon-luxe",
  "developer",
  "street-food",
  "wedding",
  "saas",
  "photographer",
  "kids-class",
  "gym-power",
  "real-estate",
];

const SHOWCASE_SLIDES = SHOWCASE_IDS.map((id) => {
  const template = getTheme(id);
  return {
    id,
    template,
    label: categoryOf(template).label,
    data: sampleData(template.category, id),
  };
});

const SPEED = 38;
const RESUME_DELAY_MS = 2000;

const ARROW_CLASS =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Seamless carousel of website templates, each rendered live inside a phone frame. */
export function ThemeCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [copies, setCopies] = useState(1);

  const motion = useRef({
    offset: 0,
    target: null as number | null,
    step: 0,
    setWidth: 0,
    hovered: false,
    dragging: false,
    dragStartX: 0,
    dragStartOffset: 0,
    resumeAt: 0,
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const state = motion.current;

    const measure = () => {
      const [first, second] = Array.from(track.children) as HTMLElement[];
      if (!first || !second) return;
      const step = second.offsetLeft - first.offsetLeft;
      if (step <= 0) return;
      state.step = step;
      state.setWidth = step * SHOWCASE_SLIDES.length;
      setCopies(Math.ceil(viewport.clientWidth / state.setWidth) + 1);
    };
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(viewport);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (state.setWidth > 0) {
        if (state.target !== null) {
          const remaining = state.target - state.offset;
          if (Math.abs(remaining) < 0.5) {
            state.offset = state.target;
            state.target = null;
          } else {
            state.offset += remaining * Math.min(1, dt * 9);
          }
        } else if (
          !state.dragging &&
          !state.hovered &&
          !reducedMotion.matches &&
          now > state.resumeAt
        ) {
          state.offset += SPEED * dt;
        }

        const wrapped =
          ((state.offset % state.setWidth) + state.setWidth) % state.setWidth;
        if (state.target !== null) state.target += wrapped - state.offset;
        state.offset = wrapped;
        track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    visibility.observe(viewport);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, []);

  const pauseBriefly = () => {
    motion.current.resumeAt = performance.now() + RESUME_DELAY_MS;
  };

  const nudge = (direction: 1 | -1) => {
    const state = motion.current;
    if (!state.step) return;
    const from = state.target ?? state.offset;
    state.target = Math.round(from / state.step + direction) * state.step;
    pauseBriefly();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const state = motion.current;
    state.dragging = true;
    state.target = null;
    state.dragStartX = e.clientX;
    state.dragStartOffset = state.offset;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    if (e.pointerType === "mouse") state.hovered = true;
    if (!state.dragging) return;
    state.offset = state.dragStartOffset - (e.clientX - state.dragStartX);
  };

  const endDrag = () => {
    if (!motion.current.dragging) return;
    motion.current.dragging = false;
    pauseBriefly();
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Mini website templates"
      className="mt-10"
    >
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") motion.current.hovered = true;
        }}
        onPointerLeave={() => {
          motion.current.hovered = false;
        }}
        className="cursor-grab touch-pan-y select-none overflow-hidden pb-8 pt-4 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)] active:cursor-grabbing"
      >
        <ul ref={trackRef} className="flex w-max gap-6 will-change-transform">
          {Array.from({ length: copies }, (_, copy) =>
            SHOWCASE_SLIDES.map((slide) => (
              <li
                key={`${copy}-${slide.id}`}
                aria-hidden={copy > 0}
                className="w-48 shrink-0 sm:w-52"
              >
                <div className="rounded-[2rem] border-[6px] border-zinc-900 bg-zinc-900 shadow-xl shadow-black/30 ring-1 ring-white/10">
                  <TemplateThumb
                    data={slide.data}
                    templateId={slide.id}
                    virtualWidth={390}
                    className="aspect-[9/18] w-full rounded-[1.55rem]"
                    background={slide.template.colors.bg}
                  />
                </div>
                <div className="mt-3.5 text-center">
                  <p className="text-sm font-semibold">{slide.template.name}</p>
                  <p className="text-xs text-muted-foreground">{slide.label}</p>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous template"
          className={ARROW_CLASS}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next template"
          className={ARROW_CLASS}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
