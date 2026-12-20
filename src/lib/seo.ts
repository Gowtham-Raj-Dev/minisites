import type { Metadata } from "next";
import { BRAND, FAQS } from "./constants";
import { DESIGNS } from "./designs";
import { THEMES } from "./themes";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? BRAND.url;

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${BRAND.name} by CodeLove: free mini website builder`,
};

export const KEYWORDS = [
  "small website builder",
  "mini website maker",
  "free micro website builder",
  "minisites",
  "minisites codelove",
  "one page website builder free",
  "portfolio website builder India",
  "product catalog website maker",
  "WhatsApp store website",
  "CodeLove MiniSites",
];

export function fitTitle(title: string): string {
  const candidates = [`${title} · MiniSites by CodeLove`, `${title} | CodeLove`];
  return candidates.find((t) => t.length <= 60) ?? title;
}

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = `${title} · ${BRAND.name} by CodeLove`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: BRAND.name,
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

const ORGANIZATION_ID = "https://codelove.in/#organization";
const PERSON_ID = "https://gowtham.codelove.in/#person";

export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: BRAND.founder,
      alternateName: ["Gowthamraj", "Gowtham Raj"],
      url: BRAND.founderUrl,
    },
    {
      "@type": "WebSite",
      "@id": `${BRAND.url}/#website`,
      url: BRAND.url,
      name: BRAND.name,
      alternateName: ["MiniSites", "Free Mini Website Builder", `${BRAND.name} by CodeLove`],
      description: BRAND.description,
      inLanguage: "en-IN",
      publisher: { "@id": ORGANIZATION_ID },
      creator: { "@id": PERSON_ID },
    },
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "CodeLove",
      url: "https://codelove.in",
      logo: `${BRAND.url}/icon-192.png`,
      founder: { "@id": PERSON_ID },
    },
  ],
};

export const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${BRAND.url}/#app`,
      name: "MiniSites by CodeLove",
      alternateName: ["MiniSites", "Free Mini Website Builder", "CodeLove MiniSites"],
      url: BRAND.url,
      description: BRAND.description,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript and a modern web browser.",
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      image: `${BRAND.url}${OG_IMAGE.url}`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      featureList: [
        "Website Builder with 20 Section Blocks (Products, Pricing, Team, Map & Hours, Video, Enquiry Form, Gallery, Reviews, FAQ and more)",
        `${THEMES.length + DESIGNS.length} Website Templates in 10 Categories`,
        "Starter Pages, Brand Colour, Fonts & Live Phone/Desktop Preview",
        "Real-time View & Click Analytics",
      ],
      audience: {
        "@type": "Audience",
        audienceType: "Creators, small businesses, freelancers, stores and developers",
      },
      author: { "@id": PERSON_ID },
      creator: { "@id": PERSON_ID },
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "FAQPage",
      "@id": `${BRAND.url}/#faq`,
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export function breadcrumbJsonLd(name: string, path: string, parent?: { name: string; path: string }) {
  const trail = [{ name: "Home", item: BRAND.url }];
  if (parent) trail.push({ name: parent.name, item: `${BRAND.url}${parent.path}` });
  trail.push({ name, item: `${BRAND.url}${path}` });
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: t.item })),
  };
}
