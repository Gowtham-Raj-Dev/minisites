import {
  Briefcase,
  Camera,
  Clapperboard,
  GraduationCap,
  Music,
  Store,
  type LucideIcon,
} from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { AUDIENCES } from "@/lib/constants";

const ICONS: Record<string, LucideIcon> = {
  Camera,
  Clapperboard,
  Store,
  Briefcase,
  GraduationCap,
  Music,
};

export function Audience() {
  return (
    <section id="who-its-for" className="border-t border-border py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Built for Real Small Websites"
          title="Every niche gets its own kind of mini website"
          subtitle="Stop squeezing a business, portfolio or storefront into a plain list. Pick the blocks you need and publish a complete site in minutes."
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {AUDIENCES.map((audience) => {
            const AudienceIcon = ICONS[audience.icon];
            return (
              <li
                key={audience.title}
                className="reveal lift-card group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: audience.accent }}
                />
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{
                      background: `color-mix(in srgb, ${audience.accent} 14%, transparent)`,
                      color: audience.accent,
                    }}
                  >
                    <AudienceIcon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Template Ready
                  </span>
                </div>
                <h3 className="font-display mt-5 text-xl font-semibold tracking-tight">
                  {audience.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {audience.description}
                </p>
                <ul
                  aria-label="Website blocks included"
                  className="mt-5 flex flex-wrap gap-1.5 border-t border-border/70 pt-4"
                >
                  {audience.links.map((block) => (
                    <li
                      key={block}
                      className="rounded-lg bg-muted/70 px-2.5 py-1 text-[11px] font-semibold text-foreground/85"
                    >
                      {block}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
