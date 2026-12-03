import { Container, SectionHeading } from "@/components/ui/section";
import { ThemeCarousel } from "@/components/landing/theme-carousel";
import { THEMES } from "@/lib/themes";

export function ThemesShowcase() {
  return (
    <section id="themes" className="overflow-hidden border-t border-border bg-card/40 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Layouts & Themes"
          title="Different layouts built into one sleek mobile frame"
          subtitle={`Choose from ${THEMES.length} solid & pure-black themes paired with Storefront, Bento, Editorial, Gallery, Metrics, Menu & Booking layouts.`}
        />
      </Container>
      <ThemeCarousel />
    </section>
  );
}
