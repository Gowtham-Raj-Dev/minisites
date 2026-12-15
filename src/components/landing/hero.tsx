/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Container } from "@/components/ui/section";
import { ClaimForm } from "@/components/landing/claim-form";
import { DEMO_USERNAME } from "@/lib/demo";
import { DESIGNS } from "@/lib/designs";
import { THEMES } from "@/lib/themes";
import { photo } from "@/lib/photos";

const TEMPLATE_COUNT = THEMES.length + DESIGNS.length;

const PROMISES = ["Free to publish", "No coding", "Phone + desktop layouts", "WhatsApp orders"];

/** Kinds of business, each with a real photo; they open the template gallery. */
const KINDS: [string, string][] = [
  ["dosa", "Cafés & restaurants"],
  ["saree-red", "Shops"],
  ["salon-dryer", "Salons"],
  ["clinic-chair", "Clinics"],
  ["mandap", "Weddings"],
  ["deadlift", "Gyms"],
  ["camera-hands", "Photographers"],
  ["mist-valley", "Homestays"],
];

/** Two rows of real templates that slide past in opposite directions. */
const ROWS: { id: string; name: string; kind: string }[][] = [
  DESIGNS.slice(0, 7).map((d) => ({ id: d.id, name: d.name, kind: d.kind })),
  DESIGNS.slice(7).map((d) => ({ id: d.id, name: d.name, kind: d.kind })),
];

const thumb = (id: string) => `/designs/shots/${id}-thumb.webp`;
const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as React.CSSProperties;

function TemplateCard({ id, name, kind, eager }: { id: string; name: string; kind: string; eager: boolean }) {
  return (
    <Link
      href={`/templates/${id}`}
      tabIndex={-1}
      className="group mr-5 block w-[260px] shrink-0 sm:mr-6 sm:w-[340px] lg:w-[380px]"
    >
      <div className="overflow-hidden rounded-xl bg-zinc-900 shadow-[0_24px_50px_-24px_rgba(15,23,42,0.45)] ring-1 ring-black/10 transition-transform duration-300 group-hover:-translate-y-1 dark:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.8)] dark:ring-white/10">
        <div className="flex h-5 items-center gap-1 px-2.5" aria-hidden>
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
        </div>
        <img
          src={thumb(id)}
          alt={`${name} website template`}
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          className="aspect-[16/10] w-full bg-white object-cover object-top"
        />
      </div>
      <p className="mt-2.5 flex items-baseline justify-between gap-2 px-1 text-sm">
        <span className="font-semibold text-foreground">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{kind}</span>
      </p>
    </Link>
  );
}

function TemplateRow({ items, reverse, eager }: { items: (typeof ROWS)[number]; reverse?: boolean; eager?: boolean }) {
  return (
    <div className="overflow-hidden">
      <div className={`hero-wall flex w-max ${reverse ? "hero-wall-reverse" : ""}`}>
        {[0, 1].map((copy) =>
          items.map((t) => <TemplateCard key={`${copy}-${t.id}`} {...t} eager={Boolean(eager) && copy === 0} />),
        )}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pt-20">
      <div className="hero-glow" />
      <div className="grid-fade" />

      <Container className="text-center lg:max-w-5xl">
        <p className="fade-up inline-flex items-center gap-2 rounded-full border border-border bg-card/80 py-1 pl-1 pr-3.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
          <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">Free</span>
          Free website maker · {TEMPLATE_COUNT} templates<span className="hidden sm:inline">&nbsp;with real photos</span>
        </p>

        <h1
          className="fade-up font-display mx-auto mt-6 max-w-4xl text-balance text-[2.5rem] font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl"
          style={delay(0.05)}
        >
          Free Website Builder for <span className="headline-gradient">Small Businesses</span>
        </h1>

        <p className="fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg" style={delay(0.12)}>
          Make a website for your shop, café, salon, clinic or portfolio in minutes. Pick a template, add your photos and prices, and take
          orders on WhatsApp, all at <span className="font-semibold text-foreground">minisites.codelove.in/yourname</span>.
        </p>

        <div className="fade-up mt-8" style={delay(0.18)}>
          <ClaimForm id="hero-username" className="mx-auto max-w-lg" />
        </div>

        <ul className="fade-up mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground" style={delay(0.24)}>
          {PROMISES.map((promise) => (
            <li key={promise} className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-primary" strokeWidth={2.5} />
              {promise}
            </li>
          ))}
        </ul>

        <ul className="fade-up no-scrollbar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 sm:mx-auto sm:max-w-3xl sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0" style={delay(0.3)} aria-label="Templates for">
          {KINDS.map(([img, label]) => (
            <li key={label} className="shrink-0">
              <Link
                href="/templates"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card/80 py-1 pl-1 pr-3.5 text-sm font-medium text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary/50 hover:text-primary"
              >
                <img src={photo(img)} alt="" className="h-7 w-7 rounded-full object-cover" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* Wall of real templates, fading out at both edges */}
      <div
        className="fade-up relative mt-14 space-y-6 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:mt-16"
        style={delay(0.35)}
      >
        <TemplateRow items={ROWS[0]} eager />
        <TemplateRow items={ROWS[1]} reverse />
      </div>

      <Container className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center">
        <Link href="/templates" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 hover:underline">
          Browse all {TEMPLATE_COUNT} templates
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link href={`/${DEMO_USERNAME}`} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Open a live demo
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </Container>
    </section>
  );
}
