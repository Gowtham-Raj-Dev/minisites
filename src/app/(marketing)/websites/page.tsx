import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/prose";
import { PublicWebsitesDirectory } from "@/components/websites/public-websites-directory";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Built with MiniSites: Live Websites Directory",
  description:
    "Browse live small websites created with MiniSites by CodeLove, featuring product catalogs, portfolios, galleries, and real-time visitor counts.",
  path: "/websites",
});

export default function WebsitesDirectoryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd("Built with MiniSites", "/websites")),
        }}
      />
      <PageHero
        eyebrow="Built with MiniSites"
        title="Real websites built with MiniSites"
        subtitle="Explore public websites launched by creators, shops, studios, and developers — with real-time visitor counts and instant previews."
      />
      <PublicWebsitesDirectory />
    </>
  );
}
