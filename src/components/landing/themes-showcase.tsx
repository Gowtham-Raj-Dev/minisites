import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";
import { ThemeCarousel } from "@/components/landing/theme-carousel";
import { DESIGNS } from "@/lib/designs";
import { THEMES } from "@/lib/themes";

export function ThemesShowcase() {
  return (
    <section id="themes" className="overflow-hidden border-t border-border bg-card/40 py-20 sm:py-28">
      <Container>
        <SectionHeading
          title="Website templates for desktop and phone"
          subtitle={`${THEMES.length + DESIGNS.length} templates for cafés, shops, salons, clinics, weddings and résumés. Open one to try it live, then make it yours.`}
        />
      </Container>
      <ThemeCarousel />
      <div className="mt-8 text-center">
        <Link href="/templates" className={buttonVariants({ size: "lg" })}>
          See all {THEMES.length + DESIGNS.length} templates
        </Link>
      </div>
    </section>
  );
}
