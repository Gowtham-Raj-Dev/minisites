import Link from "next/link";
import { ArrowRight, Check, Layers } from "lucide-react";
import { Container } from "@/components/ui/section";
import { ClaimForm } from "@/components/landing/claim-form";
import { MiniSiteStudioPreview } from "@/components/landing/minisite-studio-preview";
import { DEMO_USERNAME } from "@/lib/demo";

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

        <MiniSiteStudioPreview />
      </Container>
    </section>
  );
}
