import Link from "next/link";
import { ArrowRight, Check, Layers } from "lucide-react";
import { Container } from "@/components/ui/section";
import { ClaimForm } from "@/components/landing/claim-form";
import { MiniSiteStudioPreview } from "@/components/landing/minisite-studio-preview";
import { DEMO_USERNAME } from "@/lib/demo";
import { photo } from "@/lib/photos";

/** Real sample sites around the headline: photo, name and address. */
const SAMPLE_SITES: { img: string; name: string; path: string; cls: string }[] = [
  { img: "dosa", name: "Meera's Kitchen", path: "meeraskitchen", cls: "left-[2%] top-10 -rotate-6" },
  { img: "salon-dryer", name: "Rose Atelier", path: "roseatelier", cls: "left-[6%] top-[19rem] rotate-3" },
  { img: "saree-red", name: "Loom & Thread", path: "loomandthread", cls: "right-[2%] top-8 rotate-6" },
  { img: "house-white", name: "Coastline Homes", path: "coastlinehomes", cls: "right-[6%] top-[19rem] -rotate-3" },
];
const MOBILE_SITES = ["dosa", "saree-red", "salon-dryer", "house-white", "wedding-bouquet", "pottery-wheel"];

function SiteCard({ img, name, path }: { img: string; name: string; path: string }) {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo(img)} alt={name} className="aspect-[4/3] w-full object-cover" />
      <div className="px-3 py-2.5 text-left">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="truncate font-mono text-[10px] text-muted-foreground">/{path}</p>
      </div>
    </div>
  );
}

const PROMISES = [
  "Separate Mobile & Desktop layouts",
  "Products, Galleries, Story & FAQs",
  "₹0 Free · Publish in minutes",
];

const delay = (seconds: number) =>
  ({ "--delay": `${seconds}s` }) as React.CSSProperties;

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pb-20 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
      <div className="hero-glow" />
      <div className="grid-fade" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[34rem] xl:block">
        {SAMPLE_SITES.map((s) => (
          <div key={s.path} className={`fade-up absolute w-44 2xl:w-52 ${s.cls}`}>
            <SiteCard {...s} />
          </div>
        ))}
      </div>
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="fade-up inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.08] px-3.5 py-1.5 text-xs font-semibold text-primary">
            <Layers className="h-3.5 w-3.5" />
            Small Website Studio · Built for Mobile &amp; Desktop
          </p>

          <h1
            className="fade-up font-display mt-5 text-balance text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-[4.1rem]"
            style={delay(0.05)}
          >
            Create a real{" "}
            <span className="headline-gradient">small website</span>{" "}
            that stands on its own
          </h1>

          <p
            className="fade-up mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            style={delay(0.12)}
          >
            Publish a full multi-section mini website at{" "}
            <span className="font-semibold text-foreground">minisites.codelove.in/yourname</span>{" "}
            with product catalogs, story blocks, photo galleries, customer reviews,
            FAQs and WhatsApp order buttons — designed separately for phones and desktops.
          </p>

          <div className="fade-up mt-8" style={delay(0.18)}>
            <ClaimForm id="hero-username" className="mx-auto max-w-lg" />
          </div>

          <div
            className="fade-up mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground sm:text-sm"
            style={delay(0.24)}
          >
            {PROMISES.map((promise) => (
              <span key={promise} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" />
                {promise}
              </span>
            ))}
            <Link
              href={`/${DEMO_USERNAME}`}
              className="group inline-flex items-center gap-1 font-semibold text-accent underline-offset-4 hover:underline"
            >
              Inspect live demo website
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div aria-hidden className="no-scrollbar -mx-5 mt-10 flex gap-3 overflow-x-auto px-5 xl:hidden">
          {MOBILE_SITES.map((img) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={img} src={photo(img)} alt="" className="aspect-[4/5] w-32 shrink-0 rounded-2xl object-cover shadow-lg sm:w-40" />
          ))}
        </div>

        <MiniSiteStudioPreview />
      </Container>
    </section>
  );
}
