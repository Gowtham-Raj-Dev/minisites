import {
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Laptop,
  Megaphone,
  MessageCircle,
  QrCode,
  ShoppingBag,
  Smartphone,
  Star,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { cn } from "@/lib/utils";

const CARD =
  "reveal lift-card relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-7";

export function Features() {
  return (
    <section id="features" className="border-t border-border bg-card/45 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="8 Modular Website Blocks"
          title="Assemble your small website section by section"
          subtitle="Mix words, product catalogs, photo galleries, testimonials, FAQs, stats and WhatsApp order buttons — in any order you want."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
          {/* Products Storefront Card */}
          <article className={cn(CARD, "lg:col-span-7")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <ShoppingBag className="h-3.5 w-3.5" />
                Products &amp; Services Grid
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                Images · Prices · Direct Checkout/WhatsApp
              </span>
            </div>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Sell products &amp; services without platform fees
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Add product photos, ₹ pricing, badges and custom action buttons in 1, 2 or 3-column grids.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { name: "Starter Design Pack", price: "₹799", badge: "Bestseller", tint: "bg-primary/15" },
                { name: "1-on-1 Strategy Call", price: "₹1,499", badge: "Booking", tint: "bg-muted" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-border bg-background p-3.5 shadow-sm"
                >
                  <div className={cn("flex h-16 items-start justify-end rounded-xl p-2", item.tint)}>
                    <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-bold shadow-sm">
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 truncate text-sm font-semibold">{item.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-bold text-primary">{item.price}</span>
                    <span className="rounded-lg bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Buy Now
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Dual Mobile + Desktop Card */}
          <article className={cn(CARD, "lg:col-span-5")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400">
              <Laptop className="h-3.5 w-3.5" />
              Separate Mobile &amp; Desktop
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              12 Mobile + 12 Desktop Layouts
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Show a Bento Grid or Split Hero on widescreen monitors, and a sleek Card Deck on phones.
            </p>
            <div className="mt-6 grid flex-1 grid-cols-2 gap-3">
              <div className="flex flex-col justify-between rounded-2xl border border-border bg-background p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Laptop className="h-3.5 w-3.5" /> Desktop
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1">
                  <span className="col-span-2 h-8 rounded bg-primary/20" />
                  <span className="h-8 rounded bg-accent/25" />
                  <span className="h-5 rounded bg-muted" />
                  <span className="col-span-2 h-5 rounded bg-muted" />
                </div>
                <p className="mt-2 text-[10px] text-muted-foreground">Split / Bento / Magazine</p>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-border bg-background p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                  <Smartphone className="h-3.5 w-3.5" /> Mobile
                </div>
                <div className="mx-auto mt-3 w-12 space-y-1 rounded-lg border border-border p-1">
                  <span className="block h-3 rounded bg-accent/25" />
                  <span className="block h-2.5 rounded bg-muted" />
                  <span className="block h-2.5 rounded bg-muted" />
                </div>
                <p className="mt-2 text-[10px] text-muted-foreground">Stack / Dock / Editorial</p>
              </div>
            </div>
          </article>

          {/* Words & Story + Gallery */}
          <article className={cn(CARD, "lg:col-span-4")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <FileText className="h-3.5 w-3.5" />
              Words &amp; Story Blocks
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Tell your brand story properly
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Add rich headings, paragraphs, badges and highlighted pull-quotes anywhere on your site.
            </p>
            <div className="mt-5 rounded-2xl border border-border bg-background p-4">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                Our Story
              </span>
              <p className="mt-2 text-xs font-semibold">Hand-crafted since 2021</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Every visitor sees your mission, offer and trust proof clearly right on page load.
              </p>
            </div>
          </article>

          <article className={cn(CARD, "lg:col-span-4")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
              <ImageIcon className="h-3.5 w-3.5" />
              Photo Gallery Grids
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Showcase portfolio &amp; product photos
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Upload photos or pick clean aspect ratios (Square, Portrait, Landscape) with captions.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                "bg-primary/25",
                "bg-primary/45",
                "bg-primary/70",
              ].map((g, idx) => (
                <div
                  key={idx}
                  className={cn("h-20 rounded-xl border border-border", g)}
                />
              ))}
            </div>
          </article>

          <article className={cn(CARD, "lg:col-span-4")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Wand2 className="h-3.5 w-3.5" />
              Custom Theme Studio
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Craft your own visual identity
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Tune gradients, dot/grid patterns, surface glass opacity, fonts, corners and accent hues live.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["#4f46e5", "#f97316", "#0ea5e9", "#10b981", "#ec4899"].map((c) => (
                <span
                  key={c}
                  className="h-8 w-8 rounded-xl border border-white/20 shadow-sm"
                  style={{ background: c }}
                />
              ))}
            </div>
          </article>

          {/* Compact Utility Strip: Stats, Testimonials, Banner, FAQ, Contact, QR */}
          <article className={cn(CARD, "md:col-span-2 lg:col-span-12")}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { icon: TrendingUp, title: "Key Metrics", desc: "Bold KPI numbers row" },
                { icon: Star, title: "Testimonials", desc: "Starred customer quotes" },
                { icon: Megaphone, title: "Promo Banners", desc: "Launch or offer alerts" },
                { icon: HelpCircle, title: "FAQ Accordions", desc: "Answer buyer doubts" },
                { icon: MessageCircle, title: "WhatsApp & QR", desc: "Direct chat & print QR" },
              ].map((b) => (
                <div
                  key={b.title}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-background/80 p-3.5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <b.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{b.title}</p>
                    <p className="text-xs text-muted-foreground">{b.desc}</p>
                  </div>
                </div>
              ))}
              <div className="hidden" aria-hidden="true">
                <QrCode className="h-4 w-4" />
              </div>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
