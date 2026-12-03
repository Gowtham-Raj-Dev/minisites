import { BrandIcon } from "@/components/brand/brand-icon";
import { Container } from "@/components/ui/section";
import { SOCIAL_PLATFORMS } from "@/lib/constants";

export function Platforms() {
  return (
    <section
      aria-label="Integrated channels and platforms"
      className="border-y border-border bg-card/40 py-8"
    >
      <Container>
        <p className="text-center text-sm font-medium text-muted-foreground">
          Connect every social channel, WhatsApp number, video embed &amp; store destination
        </p>
        <div className="marquee mt-5 overflow-hidden">
          <div className="marquee-track flex w-max">
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1}
                className="flex shrink-0 items-center gap-3 pr-3"
              >
                {SOCIAL_PLATFORMS.map((platform) => (
                  <li
                    key={platform.key}
                    className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-4 text-sm font-medium"
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-white ring-1 ring-white/15"
                      style={{ background: platform.color }}
                    >
                      <BrandIcon name={platform.key} className="h-3.5 w-3.5" />
                    </span>
                    {platform.label}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
