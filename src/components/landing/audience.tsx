/* eslint-disable @next/next/no-img-element */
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
import { photo } from "@/lib/photos";

const ICONS: Record<string, LucideIcon> = {
  Camera,
  Clapperboard,
  Store,
  Briefcase,
  GraduationCap,
  Music,
};

/** A real photo for each kind of website owner. */
const PHOTOS: Record<string, string> = {
  Store: "shop-interior",
  Camera: "camera-hands",
  Briefcase: "cowork-loft",
  GraduationCap: "code-monitor",
  Clapperboard: "studio-mics",
  Music: "concert-lights",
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
                className="reveal lift-card group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={photo(PHOTOS[audience.icon] ?? "desk-plant")}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span
                    className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-lg"
                    style={{ background: audience.accent }}
                  >
                    <AudienceIcon className="h-5 w-5" />
                  </span>
                  <span className="absolute right-4 top-4 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-800">
                    Template ready
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-semibold tracking-tight">{audience.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{audience.description}</p>
                  <ul aria-label="Website blocks included" className="mt-5 flex flex-wrap gap-1.5 border-t border-border/70 pt-4">
                    {audience.links.map((block) => (
                      <li key={block} className="rounded-lg bg-muted/70 px-2.5 py-1 text-[11px] font-semibold text-foreground/85">
                        {block}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
