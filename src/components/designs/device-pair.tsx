import type { ReactNode } from "react";
import { designShot, type SiteDesign } from "@/lib/designs";
import { cn } from "@/lib/utils";

/** A browser window and a phone side by side, both showing the same website. */
export function DevicePair({
  desktop,
  phone,
  className,
}: {
  desktop: ReactNode;
  phone: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)_22%] items-end gap-[3.5%]", className)}>
      <div className="overflow-hidden rounded-lg bg-zinc-900 shadow-lg shadow-black/20 ring-1 ring-black/10 dark:ring-white/15">
        <div className="flex h-4 items-center gap-1 px-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
          ))}
        </div>
        <div className="relative aspect-[16/11] overflow-hidden bg-white">{desktop}</div>
      </div>
      <div className="overflow-hidden rounded-[13%/6.5%] bg-zinc-900 p-[4.5%] shadow-lg shadow-black/25 ring-1 ring-black/10 dark:ring-white/15">
        <div className="relative aspect-[9/18.6] overflow-hidden rounded-[10%/5%] bg-white">{phone}</div>
      </div>
    </div>
  );
}

/** Tall page pictures: the page scrolls inside its screen while the pointer is on the card (`group`). */
const SHOT =
  "absolute inset-0 h-full w-full object-cover object-top transition-[object-position] duration-700 ease-out motion-safe:group-hover:object-bottom motion-safe:group-hover:duration-[7s] motion-safe:group-hover:ease-in-out";

export function DesignShots({ design, className }: { design: SiteDesign; className?: string }) {
  return (
    <DevicePair
      className={className}
      desktop={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={designShot(design.id, "desktop")} alt={`${design.name} website template on a desktop`} loading="lazy" draggable={false} className={SHOT} />
      }
      phone={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={designShot(design.id, "phone")} alt={`${design.name} website template on a phone`} loading="lazy" draggable={false} className={SHOT} />
      }
    />
  );
}
