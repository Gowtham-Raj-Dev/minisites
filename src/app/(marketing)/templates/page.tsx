import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import { TemplateGallery } from "@/components/designs/template-gallery";
import { DESIGNS } from "@/lib/designs";
import { THEMES } from "@/lib/themes";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const TOTAL = DESIGNS.length + THEMES.length;

export const metadata: Metadata = pageMetadata({
  title: "Free Website Templates",
  description: `${TOTAL} free website templates for cafés, shops, salons, clinics, weddings, portfolios and résumés. See each one on desktop and phone, then use it in minutes.`,
  path: "/templates",
});

export default function TemplatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd("Website Templates", "/templates")) }}
      />
      <section className="border-b border-border">
        <Container className="max-w-7xl py-12 sm:py-16">
          <h1 className="font-display max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-6xl">
            {TOTAL} website templates, shown on desktop and phone
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Pick the one that looks like your business. All of them are free, and you can change every word.
          </p>
        </Container>
      </section>
      <TemplateGallery />
    </>
  );
}
