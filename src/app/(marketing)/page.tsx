import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { FeaturedWebsites } from "@/components/landing/featured-websites";
import { Features } from "@/components/landing/features";
import { ThemesShowcase } from "@/components/landing/themes-showcase";
import { Audience } from "@/components/landing/audience";
import { AnalyticsSection } from "@/components/landing/analytics-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Platforms } from "@/components/landing/platforms";
import { UseCases } from "@/components/landing/use-cases";
import { Faq } from "@/components/landing/faq";
import { Guides } from "@/components/landing/guides";
import { Cta } from "@/components/landing/cta";
import { HOME_JSON_LD } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedWebsites />
      <Features />
      <ThemesShowcase />
      <Audience />
      <AnalyticsSection />
      <HowItWorks />
      <Platforms />
      <UseCases />
      <Faq />
      <Guides />
      <Cta />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
    </>
  );
}
