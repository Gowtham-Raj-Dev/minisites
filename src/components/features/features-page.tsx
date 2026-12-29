/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  ClipboardList,
  Code2,
  Columns3,
  Eye,
  FileText,
  FolderUp,
  Footprints,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutTemplate,
  ListChecks,
  MapPin,
  Megaphone,
  MessageCircle,
  MousePointerClick,
  PlayCircle,
  Quote,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Tags,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Container, Eyebrow } from "@/components/ui/section";
import { HelpCta } from "@/components/marketing/help-cta";
import { DESIGNS, designShot } from "@/lib/designs";
import { photo } from "@/lib/photos";
import { THEMES } from "@/lib/themes";
import { cn } from "@/lib/utils";

const TEMPLATE_COUNT = THEMES.length + DESIGNS.length;

/* ------------------------------------------------------------------ parts */

function Browser({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-zinc-900 shadow-2xl shadow-black/25 ring-1 ring-black/10 dark:ring-white/10", className)}>
      <div className="flex h-6 items-center gap-1.5 px-3" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 rounded-full bg-zinc-600" />
        ))}
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-white">
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
      </div>
    </div>
  );
}

function Phone({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn("rounded-[2rem] bg-zinc-900 p-1.5 shadow-2xl shadow-black/30 ring-1 ring-black/10 dark:ring-white/10", className)}>
      <div className="relative aspect-[9/19] overflow-hidden rounded-[1.6rem] bg-white">
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
      </div>
    </div>
  );
}

function Photo({ name, alt, className }: { name: string; alt: string; className?: string }) {
  return <img src={photo(name)} alt={alt} loading="lazy" className={cn("h-full w-full object-cover", className)} />;
}

/** One feature: words on one side, a picture made of real photos on the other. */
function FeatureRow({
  eyebrow,
  icon: Icon,
  title,
  text,
  points,
  visual,
  flip = false,
  link,
}: {
  eyebrow: string;
  icon: LucideIcon;
  title: string;
  text: string;
  points: string[];
  visual: ReactNode;
  flip?: boolean;
  link?: { href: string; label: string };
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={cn("reveal", flip && "lg:order-2")}>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="h-4.5 w-4.5" />
          </span>
          {eyebrow}
        </span>
        <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{text}</p>
        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {points.map((p) => (
            <li key={p} className="flex gap-2.5 text-sm font-medium">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {p}
            </li>
          ))}
        </ul>
        {link && (
          <Link href={link.href} className="group mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            {link.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      <div className={cn("reveal relative", flip && "lg:order-1")}>{visual}</div>
    </div>
  );
}

/* --------------------------------------------------------------- visuals */

const builderVisual = (
  <div className="relative">
    <div className="relative aspect-[4/3.3] overflow-hidden rounded-3xl">
      <Photo name="cafe-room" alt="A café website hero photo" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute bottom-5 left-5 right-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Hero banner</p>
        <p className="font-display mt-1 text-2xl font-bold sm:text-3xl">Fresh coffee, poured a metre high</p>
      </div>
    </div>
    <div className="absolute -right-3 top-6 w-52 rounded-2xl border border-border bg-card p-3 shadow-xl sm:-right-6">
      <p className="px-1 text-xs font-semibold text-muted-foreground">Your sections</p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {[
          ["Hero banner", LayoutTemplate],
          ["Picture + text", ImageIcon],
          ["Menu & prices", ShoppingBag],
          ["Photo gallery", Columns3],
          ["Reviews", Star],
          ["Map & hours", MapPin],
        ].map(([label, Icon], i) => {
          const I = Icon as LucideIcon;
          return (
            <li key={label as string} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5", i === 2 ? "bg-primary text-primary-foreground" : "bg-muted/60")}>
              <I className="h-3.5 w-3.5" />
              {label as string}
            </li>
          );
        })}
      </ul>
    </div>
  </div>
);

const templatesVisual = (
  <div className="relative pb-10 pr-10">
    <Browser src={designShot("filter-coffee", "desktop")} alt="Degree Coffee template on a desktop" />
    <Phone src={designShot("rose-comb", "phone")} alt="Rose and Comb template on a phone" className="absolute bottom-0 right-0 w-[30%]" />
  </div>
);

const productsVisual = (
  <div className="rounded-3xl border border-border bg-card p-4 shadow-xl sm:p-5">
    <div className="flex items-center justify-between px-1">
      <p className="font-display text-lg font-bold">Today&apos;s menu</p>
      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">Open now</span>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {[
        ["dosa", "Ghee roast dosa", "₹95"],
        ["idli", "Idli, two pieces", "₹45"],
        ["biryani", "Chicken biryani", "₹220"],
      ].map(([img, name, price], i) => (
        <div key={img} className={cn("overflow-hidden rounded-2xl border border-border bg-background", i === 2 && "hidden sm:block")}>
          <div className="aspect-square overflow-hidden">
            <Photo name={img} alt={name} />
          </div>
          <div className="p-3">
            <p className="truncate text-sm font-semibold">{name}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-bold text-primary">{price}</span>
              <span className="rounded-lg bg-[#25D366] px-2 py-1 text-[11px] font-semibold text-white">Order</span>
            </div>
          </div>
        </div>
      ))}
    </div>
    <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#25D366]/10 p-3 text-sm">
      <MessageCircle className="h-5 w-5 shrink-0 text-[#1fa855]" />
      <span>
        <b>New order on WhatsApp:</b> 2 × Ghee roast dosa, 1 × Idli
      </span>
    </div>
  </div>
);

const galleryVisual = (
  <div className="grid aspect-[4/3.2] grid-cols-6 grid-rows-6 gap-3">
    <div className="col-span-4 row-span-4 overflow-hidden rounded-3xl"><Photo name="mandap" alt="Wedding hall decorated with flowers" /></div>
    <div className="col-span-2 row-span-3 overflow-hidden rounded-3xl"><Photo name="saree-red" alt="Red silk saree" /></div>
    <div className="col-span-2 row-span-3 overflow-hidden rounded-3xl"><Photo name="blowdry" alt="Hair being styled in a salon" /></div>
    <div className="col-span-2 row-span-2 overflow-hidden rounded-3xl"><Photo name="house-dusk" alt="A house at dusk" /></div>
    <div className="col-span-2 row-span-2 overflow-hidden rounded-3xl"><Photo name="prawn-curry" alt="Prawn curry" /></div>
  </div>
);

const codeVisual = (
  <div className="relative">
    <div className="aspect-[4/3] overflow-hidden rounded-3xl">
      <Photo name="desk-plant" alt="A developer's desk with a laptop" />
    </div>
    <div className="absolute -bottom-6 left-4 right-4 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/95 font-mono text-[12px] leading-relaxed text-zinc-300 shadow-2xl backdrop-blur sm:left-8 sm:right-auto sm:w-[78%]">
      <div className="flex gap-1 border-b border-white/10 px-3 py-2 text-[11px]">
        {["HTML", "CSS", "Tailwind", "React", "Markdown"].map((t, i) => (
          <span key={t} className={cn("rounded px-2 py-0.5", i === 0 ? "bg-sky-400 text-zinc-950" : "text-zinc-400")}>
            {t}
          </span>
        ))}
      </div>
      <pre className="overflow-hidden p-4">
        <span className="text-pink-400">&lt;section</span> <span className="text-sky-300">class</span>=<span className="text-amber-300">&quot;hero&quot;</span>
        <span className="text-pink-400">&gt;</span>
        {"\n  "}
        <span className="text-pink-400">&lt;h1&gt;</span>Coffee, poured a metre high<span className="text-pink-400">&lt;/h1&gt;</span>
        {"\n  "}
        <span className="text-pink-400">&lt;img</span> <span className="text-sky-300">src</span>=<span className="text-amber-300">&quot;/img/coffee.webp&quot;</span>
        <span className="text-pink-400">&gt;</span>
        {"\n"}
        <span className="text-pink-400">&lt;/section&gt;</span>
      </pre>
    </div>
  </div>
);

const analyticsVisual = (
  <div className="relative">
    <div className="aspect-[4/3] overflow-hidden rounded-3xl">
      <Photo name="salon-chairs" alt="Salon interior" />
    </div>
    <div className="absolute -bottom-6 -left-2 w-[72%] rounded-2xl border border-border bg-card p-4 shadow-2xl sm:-left-6">
      <div className="grid grid-cols-2 gap-3">
        {[
          [Eye, "Visits this week", "1,284"],
          [MousePointerClick, "Button clicks", "362"],
        ].map(([Icon, label, value]) => {
          const I = Icon as LucideIcon;
          return (
            <div key={label as string} className="rounded-xl bg-muted/60 p-3">
              <I className="h-4 w-4 text-primary" />
              <p className="mt-1.5 text-xl font-bold">{value as string}</p>
              <p className="text-[11px] text-muted-foreground">{label as string}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-3 space-y-2">
        {[
          ["Book on WhatsApp", 92],
          ["Bridal makeup", 61],
          ["See our work", 38],
        ].map(([label, pct]) => (
          <div key={label as string}>
            <div className="flex justify-between text-xs font-medium">
              <span>{label}</span>
              <span className="text-muted-foreground">{pct}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-muted">
              <div className="h-1.5 rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const googleVisual = (
  <div className="relative">
    <div className="aspect-[4/3] overflow-hidden rounded-3xl">
      <Photo name="clinic-room" alt="Dental clinic room" />
    </div>
    <div className="absolute -bottom-6 right-0 w-[86%] rounded-2xl border border-border bg-card p-4 shadow-2xl sm:-right-6">
      <div className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm text-muted-foreground">
        <Search className="h-4 w-4" /> dentist near anna nagar
      </div>
      <div className="mt-3 space-y-0.5">
        <p className="text-xs text-muted-foreground">minisites.codelove.in › pearlstreet</p>
        <p className="text-base font-semibold text-[#1a0dab] dark:text-sky-400">Pearl Street Dental · Anna Nagar, Chennai</p>
        <p className="text-xs leading-relaxed text-muted-foreground">Painless root canal, braces and cleaning. See prices and book a time on WhatsApp.</p>
      </div>
    </div>
  </div>
);

const formsVisual = (
  <div className="relative">
    <div className="aspect-[4/3] overflow-hidden rounded-3xl">
      <Photo name="salon-chairs" alt="Salon with styling chairs" />
    </div>
    <div className="absolute -bottom-6 left-0 w-[78%] rounded-2xl border border-border bg-card p-4 shadow-2xl sm:-left-6">
      <p className="font-display text-base font-bold">Book an appointment</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <span className="rounded-lg border border-border px-2.5 py-2 text-muted-foreground">Priya S</span>
        <span className="rounded-lg border border-border px-2.5 py-2 text-muted-foreground">98765 43210</span>
        <span className="col-span-2 rounded-lg border border-border px-2.5 py-2 text-muted-foreground">Haircut &amp; styling · Sat 10:30</span>
      </div>
      <span className="mt-3 flex h-9 items-center justify-center rounded-lg bg-[#db2777] text-xs font-bold text-white">Request booking</span>
    </div>
    <div className="absolute -top-4 right-0 w-56 rounded-2xl border border-border bg-card p-3 shadow-xl sm:-right-6">
      <p className="flex items-center justify-between text-xs font-semibold">
        Entries <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">3 new</span>
      </p>
      {["Priya S · Booking", "Arun K · Enquiry", "Divya M · Feedback ★★★★★"].map((t) => (
        <p key={t} className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 shrink-0 rounded-full bg-primary" /> {t}
        </p>
      ))}
    </div>
  </div>
);

const folderVisual = (
  <div className="relative pb-8">
    <Browser src={designShot("kurinji-house", "desktop")} alt="A website uploaded from a folder" />
    <div className="absolute bottom-0 left-0 w-60 rounded-2xl border border-border bg-card p-4 font-mono text-xs shadow-2xl sm:-left-6">
      <p className="font-sans text-sm font-bold">my-website</p>
      {["index.html", "rooms.html", "contact.html", "style.css", "photos/"].map((name) => (
        <p key={name} className="mt-2 flex items-center gap-2 text-muted-foreground">
          <FileText className="h-3.5 w-3.5 shrink-0 text-primary" /> {name}
        </p>
      ))}
    </div>
  </div>
);

const aiVisual = (
  <div className="relative pb-8">
    <Browser src={designShot("kurinji-house", "desktop")} alt="A website written by an AI app" />
    <div className="absolute bottom-0 right-0 w-64 rounded-2xl border border-border bg-card p-4 text-xs shadow-2xl sm:-right-4">
      <p className="rounded-xl bg-primary/10 px-3 py-2 font-medium">Change my website to a dark theme</p>
      <p className="mt-2 flex items-center gap-2 text-muted-foreground">
        <Bot className="h-4 w-4 shrink-0 text-primary" /> Updated style.css. It is live now.
      </p>
    </div>
  </div>
);

/* ----------------------------------------------------------------- lists */

const BLOCK_LIST: [LucideIcon, string, string][] = [
  [LayoutTemplate, "Hero banner", "Big headline, photo and buttons"],
  [ImageIcon, "Picture + text", "Photo beside or behind your words"],
  [ShoppingBag, "Products & menu", "Photo, price and a buy button"],
  [Columns3, "Photo gallery", "Grid, masonry, strip or mosaic"],
  [Tags, "Pricing plans", "Packages with what is included"],
  [Sparkles, "Services", "Icon cards for what you offer"],
  [Users, "Team", "People with photo and role"],
  [Footprints, "Steps & timeline", "How it works or your schedule"],
  [Star, "Reviews", "What customers say"],
  [TrendingUp, "Numbers", "Years, clients and ratings"],
  [HelpCircle, "FAQ", "Answers that open on tap"],
  [MessageCircle, "Enquiry form", "Messages to WhatsApp or email"],
  [MapPin, "Map & hours", "Address, map and opening times"],
  [PlayCircle, "Video", "YouTube, wide or beside text"],
  [Quote, "Big quote", "A motto with a photo"],
  [Megaphone, "Call to action", "A bold strip with buttons"],
  [FileText, "Text block", "Headings and paragraphs"],
  [ListChecks, "Text columns", "Two to four columns"],
  [Globe, "Clients & logos", "Partners and press"],
  [Code2, "Your own code", "HTML, CSS and JavaScript"],
];

const MADE_FOR: [string, string, string][] = [
  ["cafe-room", "Cafés & restaurants", "Menus, timings and orders"],
  ["salon-chairs", "Salons & spas", "Services and bookings"],
  ["saree-plum", "Shops & boutiques", "Products with prices"],
  ["clinic-chair", "Clinics", "Treatments and appointments"],
  ["mandap", "Weddings & events", "Invites and RSVP"],
  ["deadlift", "Gyms & coaches", "Classes and plans"],
  ["house-white", "Architects & builders", "Projects and enquiries"],
  ["camera-hands", "Photographers", "Portfolio and packages"],
];

/* ------------------------------------------------------------------ page */

export function FeaturesPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <div className="hero-glow" />
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:max-w-7xl lg:grid-cols-[1fr_1.1fr]">
          <div>
            <Eyebrow>Features</Eyebrow>
            <h1 className="font-display mt-5 text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Everything a <span className="headline-gradient">real small website</span> needs
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {TEMPLATE_COUNT} templates, 20 ready sections, products with WhatsApp orders, photo galleries, your own code and visitor
              numbers. Free, at minisites.codelove.in/yourname.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login?tab=signup" className={buttonVariants({ size: "lg" })}>
                Build my website free
              </Link>
              <Link href="/templates" className={buttonVariants({ size: "lg", variant: "outline" })}>
                See {TEMPLATE_COUNT} templates
              </Link>
            </div>
          </div>
          <div className="relative min-h-[360px] sm:min-h-[460px]">
            <div className="absolute left-0 top-0 w-[78%]">
              <Browser src={designShot("kurinji-house", "desktop")} alt="Kurinji House homestay template" />
            </div>
            <div className="absolute bottom-0 right-[22%] w-[42%] overflow-hidden rounded-2xl border-4 border-background shadow-2xl">
              <div className="aspect-[4/3]">
                <Photo name="dosa" alt="Dosa on a plate" />
              </div>
            </div>
            <Phone src={designShot("pattu-silks", "phone")} alt="Pattu Silks shop template on a phone" className="absolute bottom-2 right-0 w-[24%]" />
            <div className="absolute left-[4%] top-[62%] hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-xl sm:block">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live at /meeraskitchen
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">Published in 4 minutes</p>
            </div>
          </div>
        </Container>
        <div className="border-t border-border bg-card/50">
          <Container className="grid grid-cols-2 gap-6 py-8 text-center sm:grid-cols-4 lg:max-w-7xl">
            {[
              [`${TEMPLATE_COUNT}`, "Website templates"],
              ["20", "Ready sections"],
              ["20", "Photos per account"],
              ["₹0", "Free to publish"],
            ].map(([v, l]) => (
              <div key={l}>
                <p className="font-display text-3xl font-bold sm:text-4xl">{v}</p>
                <p className="mt-1 text-sm text-muted-foreground">{l}</p>
              </div>
            ))}
          </Container>
        </div>
      </section>

      {/* Feature rows */}
      <section className="py-20 sm:py-28">
        <Container className="space-y-24 sm:space-y-32 lg:max-w-7xl">
          <FeatureRow
            eyebrow="Website builder"
            icon={LayoutTemplate}
            title="Build page by page with 20 ready sections"
            text="Add a hero, your story, a menu, a gallery, reviews and a map. Drag them into any order, choose a layout for each and see it live on a phone and a desktop."
            points={["Drag to reorder", "Layout choice per section", "Separate phone preview", "Starter pages for 10 kinds of business"]}
            visual={builderVisual}
          />
          <FeatureRow
            flip
            eyebrow="Templates"
            icon={Sparkles}
            title={`${TEMPLATE_COUNT} templates that look like real websites`}
            text="Pick a section template and switch looks any time, or start from a designer template written in HTML and CSS: a coffee house, a silk shop, a dental clinic, a wedding invite and more."
            points={["Real photos in every template", "Fits phones and wide screens", "Your name and number filled in", "Change every word and colour"]}
            visual={templatesVisual}
            link={{ href: "/templates", label: "Browse all templates" }}
          />
          <FeatureRow
            eyebrow="Products & orders"
            icon={ShoppingBag}
            title="Show what you sell and take orders on WhatsApp"
            text="Products, menu items and services with a photo, price and badge. Visitors tap Order and the message lands on your WhatsApp, with no shop fees."
            points={["Prices in ₹ or any currency", "Badges like Best seller", "1, 2 or 3 columns", "Order, call or buy-link buttons"]}
            visual={productsVisual}
          />
          <FeatureRow
            flip
            eyebrow="Photos"
            icon={ImageIcon}
            title="Galleries that make your work look its best"
            text="Grid, masonry, sliding strip or mosaic. Upload up to 20 photos to your own library and use them in any section."
            points={["4 gallery layouts", "Square, portrait or wide", "Captions on photos", "Free image compressor link"]}
            visual={galleryVisual}
          />
          <FeatureRow
            eyebrow="Own code studio"
            icon={Code2}
            title="Write your own HTML, CSS, Tailwind or React"
            text="Developers get a full code studio. Each mode keeps its own files, finds text with Ctrl+F and uses your uploaded photos by link. Nothing changes on your site until you press Make live."
            points={["HTML + CSS + JS", "Single file, Tailwind, React", "Markdown pages", "Live preview while you type"]}
            visual={codeVisual}
          />
          <FeatureRow
            flip
            eyebrow="Upload a folder"
            icon={FolderUp}
            title="Already have a website folder? Upload it"
            text="Upload a folder or ZIP of HTML and CSS pages and it becomes your website, with links between pages working. In Chrome or Edge on a computer you can connect the folder, so saving a file updates the live site while the Website Builder is open. Script files, Next.js, React and PHP are not supported."
            points={["Up to 20 pages", "40 images, 3 MB in all", "Folder or ZIP upload and download", "Connect a folder for live updates"]}
            visual={folderVisual}
          />
          <FeatureRow
            eyebrow="Connect AI · MCP"
            icon={Bot}
            title="Ask your AI app to build and change your website"
            text="MiniSites has an MCP server. Add your private address as a custom connector in an AI app that supports it, such as Claude, then ask in your own words. The AI writes HTML and CSS pages, they go live on their own and it gives you the links."
            points={["Your own private MCP address", "Writes and edits multi-page sites", "Goes live without opening MiniSites", "Undo the last change"]}
            visual={aiVisual}
          />
          <FeatureRow
            flip
            eyebrow="Visitor numbers"
            icon={BarChart3}
            title="See who visits and which buttons they tap"
            text="Every site counts its visits and clicks without cookie banners. Find out which product or button brings the most enquiries."
            points={["Visits and clicks", "Per-button numbers", "Most viewed products", "No extra scripts"]}
            visual={analyticsVisual}
          />
          <FeatureRow
            eyebrow="Forms & entries"
            icon={ClipboardList}
            title="Forms that save every enquiry, on any website"
            text="Pick a ready contact, enquiry, booking or feedback form, or build your own with 14 kinds of fields. Show it on your MiniSite, or copy one line of code into any other website, or let AI fit it into your design. Every answer lands in your Entries tab under that form's ID."
            points={["Ready forms in one click", "Embed code for any website", "Entries with reply by WhatsApp", "Export to Excel / Sheets"]}
            visual={formsVisual}
            link={{ href: "/blog/collect-enquiries-with-minisites-forms", label: "How forms work" }}
          />
          <FeatureRow
            flip
            eyebrow="Found on Google"
            icon={Search}
            title="A website people can find on Google"
            text="Set your own favicon, title and description. Connect Google Search Console in four guided steps to submit your site and see which searches bring visitors, and add your own Google Analytics to track every visit."
            points={["Own favicon (tab icon)", "Google Search Console verification", "Your own Google Analytics", "Listed in the sitemap"]}
            visual={googleVisual}
            link={{ href: "/blog/get-your-minisite-on-google", label: "Guide: get your site on Google" }}
          />
        </Container>
      </section>

      {/* All blocks */}
      <section className="border-y border-border bg-card/45 py-20 sm:py-28">
        <Container className="lg:max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>20 sections</Eyebrow>
            <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">
              Every section a small business website uses
            </h2>
          </div>
          <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BLOCK_LIST.map(([Icon, title, text]) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl border border-border bg-background p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Made for */}
      <section className="py-20 sm:py-28">
        <Container className="lg:max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Eyebrow>Made for</Eyebrow>
              <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">
                A template for your kind of business
              </h2>
            </div>
            <Link href="/templates" className={buttonVariants({ variant: "outline" })}>
              All templates <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {MADE_FOR.map(([img, title, text]) => (
              <li key={title}>
                <Link href="/templates" className="group relative block aspect-[4/5] overflow-hidden rounded-3xl">
                  <Photo name={img} alt={title} className="transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 text-white">
                    <p className="font-display text-lg font-bold leading-tight sm:text-xl">{title}</p>
                    <p className="mt-0.5 text-xs text-white/80 sm:text-sm">{text}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Phone + desktop */}
      <section className="border-y border-border bg-card/45 py-20 sm:py-28">
        <Container className="grid items-center gap-12 lg:max-w-7xl lg:grid-cols-2">
          <div className="relative mx-auto flex w-full max-w-md items-end justify-center gap-4">
            <Phone src={designShot("kadal-kitchen", "phone")} alt="Kadal Kitchen template on a phone" className="w-[46%]" />
            <Phone src={designShot("iron-yard", "phone")} alt="Iron Yard gym template on a phone" className="mb-10 w-[46%]" />
          </div>
          <div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <Smartphone className="h-4 w-4" /> Phone first
            </span>
            <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">Most visitors come on a phone. Every template is made for it.</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Big buttons, readable text and photos that fit the screen. On a laptop the same site spreads out into a full desktop layout.
            </p>
            <ul className="mt-6 space-y-2.5">
              {["Tap to call, WhatsApp and directions", "Fast pages with WebP photos", "Menus that open on small screens", "QR code for your shop counter"].map((p) => (
                <li key={p} className="flex gap-2.5 font-medium">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Done for you */}
      <HelpCta wide className="pb-0 pt-20 sm:pb-0 sm:pt-28" />

      {/* CTA */}
      <section className="py-20 sm:py-28">
        <Container className="lg:max-w-7xl">
          <div className="relative isolate overflow-hidden rounded-[2rem] px-6 py-16 text-center text-white sm:px-16 sm:py-24">
            <Photo name="restaurant-hall" alt="" className="absolute inset-0 -z-20" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black/80 via-black/60 to-primary/60" />
            <h2 className="font-display mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">Your website can be live in the next ten minutes</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/85 sm:text-lg">Claim your name, pick a template, add your photos and share the link.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/login?tab=signup" className={buttonVariants({ size: "lg" })}>
                Start free
              </Link>
              <Link href="/websites" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white")}>
                <Globe className="h-4 w-4" /> See sites built with MiniSites
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
