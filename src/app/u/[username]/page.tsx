import type { Metadata } from "next";
import { PublicProfileClient } from "./client-page";
import { OG_IMAGE } from "@/lib/seo";
import { siteDescription, siteFavicon, siteName, siteTitle, verificationCode } from "@/lib/site-seo";
import {
  DEMO_USERNAMES,
  getIndexableSite,
  getIndexableSites,
  localBusinessJsonLd,
  siteImage,
} from "@/lib/public-sites";

// Static export: every indexable user site is pre-rendered at build time with its
// real text, so search engines get a 200 page with content. Other usernames are
// served by the 404.html fallback (not-found.tsx) exactly as before, and stay out
// of search results.
export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { params: Promise<{ username: string }> };

export async function generateStaticParams() {
  const sites = await getIndexableSites();
  const names = new Set([...DEMO_USERNAMES, ...sites.map((s) => s.username)]);
  return [...names].map((username) => ({ username }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const site = await getIndexableSite(username);
  if (!site) return { robots: { index: false, follow: true } };

  const title = siteTitle(site.data);
  const description = siteDescription(site.data);
  const name = siteName(site.data);
  const image = siteImage(site.data);
  const favicon = siteFavicon(site.data);
  const google = verificationCode(site.data.settings.googleVerification);
  const bing = verificationCode(site.data.settings.bingVerification);
  return {
    ...(favicon ? { icons: { icon: [{ url: favicon }], apple: [{ url: favicon }] } } : {}),
    ...(google || bing ? { verification: { ...(google ? { google } : {}), ...(bing ? { other: { "msvalidate.01": bing } } : {}) } } : {}),
    title: { absolute: title },
    description,
    keywords: null,
    authors: [{ name }],
    creator: name,
    alternates: { canonical: site.url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: name,
      url: site.url,
      title,
      description,
      images: image ? [{ url: image, alt: name }] : [OG_IMAGE],
    },
    twitter: {
      card: image ? "summary" : "summary_large_image",
      title,
      description,
      images: [image ?? OG_IMAGE.url],
    },
  };
}

export default async function PublicProfilePage({ params }: Params) {
  const { username } = await params;
  const site = await getIndexableSite(username);
  const jsonLd = site ? localBusinessJsonLd(site) : null;
  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <PublicProfileClient username={username} initialData={site?.data} />
    </>
  );
}
