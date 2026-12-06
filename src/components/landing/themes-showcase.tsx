import { Container, SectionHeading } from "@/components/ui/section";
import { ThemeCarousel } from "@/components/landing/theme-carousel";
import { TEMPLATE_CATEGORIES, THEMES } from "@/lib/themes";

export function ThemesShowcase() {
  return (
    <section id="themes" className="overflow-hidden border-t border-border bg-card/40 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Website Templates"
          title="Real website designs for every kind of business"
          subtitle={`Pick from ${THEMES.length} complete templates across ${TEMPLATE_CATEGORIES.length} categories — cafés, shops, salons, studios, resumes, weddings and more. Each one has its own navigation, hero, layout, fonts and colours.`}
        />
      </Container>
      <ThemeCarousel />
    </section>
  );
}
