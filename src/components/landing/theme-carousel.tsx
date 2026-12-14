"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { DesignShots } from "@/components/designs/device-pair";
import { DESIGNS } from "@/lib/designs";

const DRAG_START_PX = 6;

const SPEED = 38;
const RESUME_DELAY_MS = 2000;

const ARROW_CLASS =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Seamless carousel of website templates, each shown on a desktop and a phone. */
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
    pressed: false,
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
      state.setWidth = step * DESIGNS.length;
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
          !state.pressed &&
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
    state.pressed = true;
    state.target = null;
    state.dragStartX = e.clientX;
    state.dragStartOffset = state.offset;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    if (e.pointerType === "mouse") state.hovered = true;
    if (!state.pressed) return;
    if (!state.dragging) {
      // Captured only once it is a real drag, so a plain click still opens the template.
      if (Math.abs(e.clientX - state.dragStartX) < DRAG_START_PX) return;
      state.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    state.offset = state.dragStartOffset - (e.clientX - state.dragStartX);
  };

  const endDrag = () => {
    motion.current.pressed = false;
    if (!motion.current.dragging) return;
    motion.current.dragging = false;
    pauseBriefly();
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Website templates on desktop and phone"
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
          if (!motion.current.dragging) motion.current.pressed = false;
        }}
        className="cursor-grab touch-pan-y select-none overflow-hidden pb-8 pt-4 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)] active:cursor-grabbing"
      >
        <ul ref={trackRef} className="flex w-max gap-10 will-change-transform sm:gap-14">
          {Array.from({ length: copies }, (_, copy) =>
            DESIGNS.map((design) => (
              <li
                key={`${copy}-${design.id}`}
                aria-hidden={copy > 0}
                className="w-[82vw] max-w-[540px] shrink-0"
              >
                <Link
                  href={`/templates/${design.id}`}
                  draggable={false}
                  tabIndex={copy > 0 ? -1 : undefined}
                  className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <DesignShots design={design} />
                  <span className="mt-4 block text-center">
                    <span className="block font-semibold">{design.name}</span>
                    <span className="block text-sm text-muted-foreground">{design.kind}</span>
                  </span>
                </Link>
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
