"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { DesignShots } from "@/components/designs/device-pair";
import { SectionTemplatePair } from "@/components/designs/section-template-pair";
import { DESIGNS } from "@/lib/designs";
import { sampleData } from "@/lib/site-samples";
import { ALL_FONTS_URL, TEMPLATE_CATEGORIES, THEMES, type TemplateCategory } from "@/lib/themes";
import { cn } from "@/lib/utils";
import type { AppData } from "@/lib/types";

const CARD = "group flex flex-col rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/50 sm:p-5";

const COUNTS = new Map(
  TEMPLATE_CATEGORIES.map((c) => [
    c.id,
    DESIGNS.filter((d) => d.category === c.id).length + THEMES.filter((t) => t.category === c.id).length,
  ]),
);

/** Every template, each shown on a desktop and a phone. */
export function TemplateGallery() {
  const [category, setCategory] = useState<TemplateCategory | "all">("all");
  const designs = DESIGNS.filter((d) => category === "all" || d.category === category);
  const themes = THEMES.filter((t) => category === "all" || t.category === category);

  // Every section template gets its own sample business and photos.
  const samples = useMemo(() => new Map<string, AppData>(THEMES.map((t) => [t.id, sampleData(t.category, t.id)])), []);

  const filters = [{ id: "all" as const, label: "All" }, ...TEMPLATE_CATEGORIES];

  return (
    <Container className="max-w-7xl py-10 sm:py-14">
      <link rel="stylesheet" href={ALL_FONTS_URL} />

      <div role="group" aria-label="Filter by kind of website" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              "h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors",
              category === c.id ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground/40",
            )}
          >
            {c.label} <span className="opacity-60">{c.id === "all" ? DESIGNS.length + THEMES.length : COUNTS.get(c.id)}</span>
          </button>
        ))}
      </div>

      {designs.length > 0 && (
        <section id="designer" className="mt-10 scroll-mt-24">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Designer templates</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Finished websites in HTML and CSS, full of real photos, with seven or more sections and something to try. Put in your name and number, and it is yours.
          </p>
          <ul className="mt-6 grid gap-5 lg:grid-cols-2 lg:gap-6">
            {designs.map((d) => (
              <li key={d.id} className={CARD}>
                <Link
                  href={`/templates/${d.id}`}
                  aria-label={`Open ${d.name} live`}
                  className="block rounded-xl bg-muted p-[4%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <DesignShots design={d} />
                </Link>
                <div className="mt-4 flex flex-1 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold tracking-tight">{d.name}</h3>
                    <p className="text-sm text-muted-foreground">{d.kind}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link href={`/templates/${d.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                      See it live
                    </Link>
                    <Link href={`/dashboard/themes?design=${d.id}`} className={buttonVariants({ size: "sm" })}>
                      Use this design
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {themes.length > 0 && (
        <section id="sections" className="mt-16 scroll-mt-24">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Section templates</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            No code at all. Each one is shown with a sample business and real photos. Add your own sections once, then switch looks whenever you like.
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {themes.map((t) => (
              <li key={t.id} className={cn(CARD, "sm:p-4")}>
                <Link
                  href={`/templates/${t.id}`}
                  aria-label={`Open ${t.name} live`}
                  className="block rounded-xl bg-muted p-[4%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <SectionTemplatePair template={t} data={samples.get(t.id) as AppData} />
                </Link>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold tracking-tight">{t.name}</h3>
                    <p className="truncate text-sm text-muted-foreground">{(samples.get(t.id) as AppData).profile.displayName}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link href={`/templates/${t.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                      Live
                    </Link>
                    <Link href={`/dashboard/themes?template=${t.id}`} className={buttonVariants({ size: "sm" })}>
                      Use this
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
