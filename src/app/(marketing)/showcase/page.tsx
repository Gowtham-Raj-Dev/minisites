import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/prose";
import { GowthamShowcase } from "@/components/showcase/gowtham-showcase";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Gowtham HTML/CSS/JS CodeLove Showcase",
  description:
    "See what Gowtham & CodeLove built across 24 live web apps using modern HTML, CSS, and JavaScript — complete with interactive sandboxes inside MiniSites.",
  path: "/showcase",
});

export default function ShowcasePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd("CodeLove Showcase", "/showcase")),
        }}
      />
      <PageHero
        eyebrow="Founder Showcase · @gowtham"
        title="Built with HTML, CSS & JavaScript"
        subtitle="Interactive MiniSites custom code modules and the complete 24-website CodeLove directory built by Gowtham."
      />
      <GowthamShowcase />
    </>
  );
}
