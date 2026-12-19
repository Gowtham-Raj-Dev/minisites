import type { Metadata } from "next";
import { Globe, Link2, MessageCircle, PenLine, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/components/marketing/prose";
import { HelpRequestForm } from "@/components/marketing/help-request-form";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "We'll build it for you",
  description:
    "Stuck making your website? Tell us what you need and we'll create your MiniSites website or Link in Bio page for you, then reply on WhatsApp or email.",
  path: "/help",
});

const STEPS = [
  {
    icon: PenLine,
    title: "Tell us what you need",
    text: "Your name, your business and what you want people to see. A few lines is enough.",
  },
  {
    icon: MessageCircle,
    title: "We reply on WhatsApp or email",
    text: "We ask for your photos, prices, address or links, and anything else your page should show.",
  },
  {
    icon: Sparkles,
    title: "We create it for you",
    text: "We make your MiniSites website and/or Link in Bio page and share it with you. You can change it yourself any time.",
  },
];

export default function HelpPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd("We'll build it for you", "/help")) }} />
      <PageHero
        eyebrow="Need help?"
        title="We'll build it for you"
        subtitle="Not sure where to start, or simply short on time? Tell us what you need and we'll create your MiniSites website and/or Link in Bio page for you."
      />
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-10">
          <div className="min-w-0 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">How it works</h2>
              <ol className="mt-5 space-y-4">
                {STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="brand-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md shadow-primary/25">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">
                        <span className="mr-1.5 font-mono text-xs text-muted-foreground">0{i + 1}</span>
                        {step.title}
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <Card className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Globe className="h-5 w-5" />
                </span>
                <p className="mt-3 font-semibold">A MiniSites website</p>
                <p className="mt-1 text-sm [overflow-wrap:anywhere] text-muted-foreground">
                  Your own small website at minisites.codelove.in/yourname, with your story, products, photos and contact buttons.
                </p>
              </Card>
              <Card className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Link2 className="h-5 w-5" />
                </span>
                <p className="mt-3 font-semibold">A Link in Bio page</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  One page with all your links for Instagram, YouTube or WhatsApp, made on linkinbio.codelove.in.
                </p>
              </Card>
            </div>
          </div>

          <Card className="min-w-0 p-5 sm:p-8">
            <HelpRequestForm />
          </Card>
        </div>
      </Container>
    </>
  );
}
