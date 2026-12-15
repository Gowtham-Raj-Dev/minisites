import type { Metadata } from "next";
import { FeaturesPage } from "@/components/features/features-page";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Features: Templates, Products, Galleries & WhatsApp Orders",
  description:
    "Everything in MiniSites: 61 website templates with real photos, 20 ready sections, products with WhatsApp orders, photo galleries, your own HTML/CSS code and visitor numbers. Free.",
  path: "/features",
});

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd("Features", "/features")) }}
      />
      <FeaturesPage />
    </>
  );
}
