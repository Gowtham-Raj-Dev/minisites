import {
  Bot,
  FileText,
  FolderUp,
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
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";
import { designShot } from "@/lib/designs";
import { photo } from "@/lib/photos";
import { cn } from "@/lib/utils";

const CARD =
  "reveal lift-card relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-7";

export function Features() {
  return (
    <section id="features" className="border-t border-border bg-card/45 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="20 Website Sections"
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
                { name: "Ghee roast dosa", price: "₹95", badge: "Bestseller", img: "dosa" },
                { name: "Kanchi silk saree", price: "₹12,450", badge: "New", img: "saree-red" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-border bg-background p-3.5 shadow-sm"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo(item.img)} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute right-2 top-2 rounded-full bg-card px-2 py-0.5 text-[10px] font-bold shadow-sm">
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 truncate text-sm font-semibold">{item.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-bold text-primary">{item.price}</span>
                    <span className="rounded-lg bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Order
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
              Fits Phone &amp; Desktop
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              61 Website Templates
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Cafés, shops, salons, studios, resumes and weddings — every design fits phones and widescreens.
            </p>
            <div className="mt-6 grid flex-1 grid-cols-[1fr_32%] items-end gap-3">
              <div className="overflow-hidden rounded-xl border border-border bg-zinc-900">
                <div className="flex h-4 items-center gap-1 px-2" aria-hidden>
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={designShot("kurinji-house", "desktop")} alt="Homestay template on a desktop" loading="lazy" className="aspect-[16/11] w-full object-cover object-top" />
              </div>
              <div className="overflow-hidden rounded-[1.1rem] border-[3px] border-zinc-900 bg-zinc-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={designShot("rose-comb", "phone")} alt="Salon template on a phone" loading="lazy" className="aspect-[9/17] w-full rounded-[0.8rem] object-cover object-top" />
              </div>
            </div>
            <div className="mt-3 flex gap-4 text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Laptop className="h-3.5 w-3.5 text-primary" /> Desktop</span>
              <span className="inline-flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5 text-primary" /> Phone</span>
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
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo("pottery-wheel")} alt="A potter at the wheel" loading="lazy" className="aspect-[16/8] w-full object-cover" />
              <div className="p-4">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                Our Story
              </span>
              <p className="mt-2 text-xs font-semibold">Hand-crafted since 2021</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Every visitor sees your mission, offer and trust proof clearly right on page load.
              </p>
              </div>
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
              {["mandap", "temple", "couple-lake"].map((g) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={g} src={photo(g)} alt="" loading="lazy" className="h-24 w-full rounded-xl border border-border object-cover" />
              ))}
            </div>
          </article>

          <article className={cn(CARD, "lg:col-span-4")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Wand2 className="h-3.5 w-3.5" />
              Your Brand Style
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Craft your own visual identity
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Pick your brand colour, swap the font and add your own hero picture — the template keeps its layout.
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

          {/* Upload a folder */}
          <article className={cn(CARD, "md:col-span-2 lg:col-span-12")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <FolderUp className="h-3.5 w-3.5" />
              Upload a Folder
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Bring your own multi-page website
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Upload a folder or ZIP of HTML and CSS pages, up to 20 pages, and the links between them keep working. Connect
              the folder in Chrome or Edge and saved changes go live while the Website Builder is open.
            </p>
          </article>

          {/* Connect AI */}
          <article className={cn(CARD, "md:col-span-2 lg:col-span-12")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <Bot className="h-3.5 w-3.5" />
              Connect AI · MCP
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold tracking-tight">
              Let your AI app build your website
            </h3>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Add your private MiniSites MCP address as a connector in an AI app such as Claude and ask for what you want. It
              writes the HTML and CSS pages, and they go live while the Website Builder is open.
            </p>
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
        <div className="mt-10 text-center">
          <Link href="/features" className={buttonVariants({ size: "lg", variant: "outline" })}>
            See every feature
          </Link>
        </div>
      </Container>
    </section>
  );
}
