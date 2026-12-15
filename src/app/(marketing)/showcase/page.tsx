import type { Metadata } from "next";
import { GowthamShowcase } from "@/components/showcase/gowtham-showcase";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Founder Sites: 24 Live CodeLove Websites by Gowtham",
  description:
    "See all 24 live websites Gowtham built for the CodeLove network: video tools, 3D model libraries, browser games, creator pages and MiniSites, with live HTML/CSS/JS demos.",
  path: "/showcase",
});

export default function ShowcasePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd("Founder Sites", "/showcase")),
        }}
      />
      <GowthamShowcase />
    </>
  );
}
