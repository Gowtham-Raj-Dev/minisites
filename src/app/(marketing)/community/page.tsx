import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import CommunityBoard from "@/components/CommunityBoard";
import { pageMetadata } from "@/lib/seo";

// The board is loaded in the browser and has little text of its own, so it is kept out of
// Google (and out of the sitemap), as on codelove.in and the other CodeLove sites.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Community Messages — Section Ideas & Feedback",
    description:
      "Share feedback, request new mini website themes or section blocks, or report bugs for MiniSites.",
    path: "/community",
  }),
  robots: { index: false, follow: true },
};

export default function CommunityPage() {
  return (
    <Container className="pt-28 pb-16 sm:pt-32">
      <CommunityBoard
        site="minisites.codelove.in"
        siteName="MiniSites"
        subtitle="Request new mini website themes, product/gallery sections, analytics features, or report editor issues. Replies from Gowtham appear right here."
        topics={["New Themes", "Sections Builder", "Product Cards", "Analytics", "Bug Report"]}
        placeholder="What section, theme, or improvement would make your MiniSite better?"
        theme="auto"
        accent="#10b981"
        accentInk="#ffffff"
      />
    </Container>
  );
}
