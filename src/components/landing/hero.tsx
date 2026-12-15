import Link from "next/link";
import { ArrowRight, Check, Lock, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/section";
import { ClaimForm } from "@/components/landing/claim-form";
import { DEMO_USERNAME } from "@/lib/demo";
import { DESIGNS, designShot } from "@/lib/designs";
import { THEMES } from "@/lib/themes";
import { photo } from "@/lib/photos";

const TEMPLATE_COUNT = THEMES.length + DESIGNS.length;

const PROMISES = ["Free to publish", "No coding", "Phone + desktop layouts"];

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as React.CSSProperties;
const pan = (to: string, startAt = 0) => ({ "--pan": to, "--delay": `${startAt}s` }) as React.CSSProperties;

/** Two real templates on a laptop-size browser and a phone, with a WhatsApp order coming in. */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[640px] lg:max-w-none" aria-hidden>
      {/* Soft colour behind the devices */}
      <div className="absolute -inset-x-10 -inset-y-12 -z-10 rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_22%,transparent),transparent)] dark:opacity-70" />

      {/* Browser: Pattu Silks template */}
      <div className="ml-[9%] overflow-hidden rounded-2xl bg-zinc-900 shadow-[0_40px_80px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/10 dark:shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] dark:ring-white/15">
        <div className="flex h-8 items-center gap-3 px-3 sm:h-9 sm:px-4">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <div className="mx-auto flex min-w-0 items-center gap-1.5 rounded-md bg-white/[0.08] px-2.5 py-1 font-mono text-[10px] text-zinc-300 sm:px-3 sm:text-[11px]">
            <Lock className="h-2.5 w-2.5 shrink-0 text-zinc-400" />
            <span className="truncate">
              minisites.codelove.in/<span className="text-white">pattusilks</span>
            </span>
          </div>
          <span className="hidden w-[42px] sm:block" />
        </div>
        <div className="relative aspect-[16/10.5] overflow-hidden bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={designShot("pattu-silks", "desktop")}
            alt=""
            fetchPriority="high"
            draggable={false}
            className="shot-pan absolute inset-x-0 top-0 h-auto w-full"
            style={pan("-36%", 1)}
          />
        </div>
      </div>

      {/* Phone: Degree Coffee template */}
      <div className="absolute -bottom-10 left-0 w-[29%] rounded-[2rem] bg-zinc-950 p-[2.2%] shadow-[0_30px_60px_-20px_rgba(15,23,42,0.55)] ring-1 ring-black/20 sm:-bottom-12 sm:rounded-[2.4rem] dark:ring-white/20">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[1.7rem] bg-white sm:rounded-[2.05rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={designShot("filter-coffee", "phone")}
            alt=""
            draggable={false}
            className="shot-pan absolute inset-x-0 top-0 h-auto w-full"
            style={pan("-28%", 6)}
          />
          <span className="absolute left-1/2 top-[1.6%] h-[3%] w-[30%] -translate-x-1/2 rounded-full bg-zinc-950" />
        </div>
      </div>

      {/* WhatsApp order */}
      <div className="float-y absolute -right-1 top-[30%] flex w-[48%] max-w-[250px] items-center gap-2.5 rounded-2xl border border-border bg-card/95 p-2 pr-3 shadow-xl shadow-black/10 backdrop-blur sm:-right-5 sm:gap-3 sm:p-2.5 sm:pr-4 dark:shadow-black/50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo("silk-border")} alt="" className="h-9 w-9 shrink-0 rounded-xl object-cover sm:h-11 sm:w-11" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-[10px] font-semibold text-[#128c4b] sm:text-[11px] dark:text-[#25d366]">
            <MessageCircle className="h-3 w-3 shrink-0" /> <span className="truncate">New WhatsApp order</span>
          </p>
          <p className="truncate text-xs font-semibold text-foreground sm:text-[13px]">Manjal Butta silk</p>
          <p className="text-[10px] text-muted-foreground sm:text-[11px]">1 saree · ₹14,800</p>
        </div>
      </div>

      {/* Live address */}
      <div
        className="float-y absolute -bottom-4 right-[4%] flex items-center gap-2 rounded-full border border-border bg-card/95 py-1.5 pl-2 pr-3.5 text-[11px] shadow-xl shadow-black/10 backdrop-blur sm:-bottom-5 sm:text-xs dark:shadow-black/50"
        style={delay(3)}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <span className="font-semibold text-foreground">Live</span>
        <span className="font-mono text-muted-foreground">/degreecoffee</span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-24 pt-10 sm:pb-28 sm:pt-14 lg:pb-28 lg:pt-20">
      <div className="hero-glow" />
      <div className="grid-fade" />
      <Container className="grid items-center gap-16 lg:max-w-7xl lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-12 xl:gap-16">
        <div className="text-center lg:text-left">
          <p className="fade-up inline-flex items-center gap-2 rounded-full border border-border bg-card/80 py-1 pl-1 pr-3.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">Free</span>
            Free website maker · {TEMPLATE_COUNT} templates
          </p>

          <h1
            className="fade-up font-display mt-6 text-balance text-[2.4rem] font-bold leading-[1.05] tracking-tight sm:text-[3.4rem] lg:text-[3.5rem] xl:text-[3.9rem]"
            style={delay(0.05)}
          >
            Free Website Builder for <span className="headline-gradient">Small Businesses</span>
          </h1>

          <p
            className="fade-up mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0"
            style={delay(0.12)}
          >
            Make a free website for your shop, café, salon, clinic or portfolio in minutes. Pick a template with real photos, add your products and prices, and take orders on WhatsApp. No coding, made for phones and computers, live at <span className="font-semibold text-foreground">minisites.codelove.in/yourname</span>.
          </p>

          <div className="fade-up mt-8" style={delay(0.18)}>
            <ClaimForm id="hero-username" className="mx-auto max-w-lg lg:mx-0" />
          </div>

          <div
            className="fade-up mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start"
            style={delay(0.24)}
          >
            {PROMISES.map((promise) => (
              <span key={promise} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" strokeWidth={2.5} />
                {promise}
              </span>
            ))}
          </div>

          <div className="fade-up mx-auto mt-8 flex max-w-lg flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border pt-6 lg:mx-0 lg:justify-start" style={delay(0.3)}>
            <Link
              href="/templates"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Browse all {TEMPLATE_COUNT} templates
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <span className="hidden h-4 w-px bg-border sm:block" />
            <Link
              href={`/${DEMO_USERNAME}`}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Open a live demo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="fade-up lg:-mr-4 xl:-mr-10" style={delay(0.15)}>
          <HeroVisual />
        </div>
      </Container>
    </section>
  );
}
