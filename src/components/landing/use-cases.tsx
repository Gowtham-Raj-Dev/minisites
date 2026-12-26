/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { photo } from "@/lib/photos";

/** A photo for each guide page; unknown slugs fall back to a café. */
const PHOTOS: Record<string, string> = {
  "free-mini-website-builder": "desk-plant",
  "small-business-mini-site": "cafe-room",
  "portfolio-mini-website": "painter-studio",
  "product-catalog-website": "pottery-vase",
  "whatsapp-store-website": "saree-plum",
  "creator-micro-website": "camera-hands",
  "photography-gallery-site": "couple-lake",
  "freelancer-one-page-site": "cowork-loft",
  "mini-website-builder-india": "temple",
};

export function UseCases() {
  return (
    <section id="use-cases" className="border-t border-border py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Small Website Templates & Guides"
          title="Built for every type of mini website"
          subtitle="Explore step-by-step setups for product stores, portfolios, local shops, coaches and creator studios."
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_PAGES.map((page) => (
            <li key={page.slug}>
              <Link
                href={`/${page.slug}`}
                className="group flex h-full gap-4 rounded-2xl border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
              >
                <img
                  src={photo(page.photo ?? PHOTOS[page.slug] ?? "cafe-room")}
                  alt=""
                  loading="lazy"
                  className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
                />
                <span className="flex min-w-0 flex-col py-1 pr-1">
                  <span className="flex items-center justify-between gap-2 font-semibold">
                    {page.label}
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  </span>
                  <span className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{page.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
