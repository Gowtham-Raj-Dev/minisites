import { Check, Eye, MousePointerClick } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/section";

const STATS = [
  { label: "Website visits", value: "3,840", icon: Eye },
  { label: "Product & CTA clicks", value: "1,492", icon: MousePointerClick },
];

const BLOCK_STATS = [
  { label: "Order on WhatsApp CTA", clicks: 418 },
  { label: "Belgian Truffle Box (₹640)", clicks: 265 },
  { label: "View Full Gallery", clicks: 142 },
  { label: "Book Strategy Call", clicks: 94 },
];

const POINTS = [
  "Live visitor counter synced in Firebase",
  "Total clicks across website CTAs and product cards",
  "Per-button click insights so top offers stay prominent",
];

const MAX_CLICKS = Math.max(...BLOCK_STATS.map((item) => item.clicks));

export function AnalyticsSection() {
  return (
    <section id="analytics" className="border-y border-border bg-card/40 py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="reveal">
            <Eyebrow>Built-In Site Analytics</Eyebrow>
            <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">
              See which offers and sections convert best
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Every MiniSite tracks real visits and interactions across your action
              buttons and store links — without cookie banners or complicated external scripts.
            </p>
            <ul className="mt-7 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div
            role="img"
            aria-label="Sample MiniSites analytics panel showing website visits and CTA clicks"
            className="reveal relative mx-auto w-full max-w-lg"
          >
            <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-primary/10 blur-3xl" />
            <div className="rounded-3xl border border-border bg-card p-6 shadow-2xl shadow-primary/10 sm:p-8">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs font-semibold text-primary">
                  minisites.codelove.in/meerabakes
                </p>
                <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  Sample telemetry
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border bg-background p-4"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <stat.icon className="h-4 w-4" />
                    </span>
                    <p className="font-display mt-3 text-2xl font-bold tabular-nums sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                {BLOCK_STATS.map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="truncate font-medium">{item.label}</span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {item.clicks} clicks
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="brand-gradient h-full rounded-full"
                        style={{ width: `${(item.clicks / MAX_CLICKS) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
