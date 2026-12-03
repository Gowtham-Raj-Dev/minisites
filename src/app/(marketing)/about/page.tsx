import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/section";
import { PageHero, Prose } from "@/components/marketing/prose";
import { BRAND } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Learn the story behind MiniSites, a free small website builder from CodeLove.in, and how it stores your site blocks, products, layouts and analytics cleanly.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About MiniSites"
        title="Small websites that feel hand-crafted"
        subtitle="Built by CodeLove.in so anyone can publish a multi-section website without complex builders or monthly hosting bills."
      />
      <Container className="py-16">
        <Prose>
          <p>
            MiniSites started with a practical observation: creators, shops,
            freelancers and developers rarely need 20 heavy pages or expensive SaaS
            subscriptions, yet single-link tools feel cramped and unbranded. We
            wanted to make building a real, multi-section small website feel as quick
            as writing a post.
          </p>

          <h2>Who we are</h2>
          <p>
            MiniSites is built by{" "}
            <a href="https://codelove.in">{BRAND.developedBy}</a>, an independent
            product studio led by founder <strong>{BRAND.founder}</strong>. Every
            decision focuses on speed, crisp design across mobile and desktop monitors,
            and zero unnecessary clutter.
          </p>

          <h2>What we focus on</h2>
          <p>
            First, genuine website control. Assemble your site from 8 modular blocks —
            Words &amp; Story, Product Catalogs, Photo Galleries, Metrics, Reviews,
            Promo Banners, FAQs and Contact CTAs — and style Mobile and Desktop layouts
            independently.
          </p>
          <p>
            Second, speed and ownership. Your site lives cleanly at{" "}
            <code>minisites.codelove.in/yourname</code> with built-in SEO metadata, QR
            codes and live Firebase cloud sync.
          </p>

          <h2>Get in touch</h2>
          <p>
            Have ideas for new website blocks or themes? Share feedback anytime on our{" "}
            <Link href="/community">community board</Link> or through the{" "}
            <Link href="/contact">contact page</Link>.
          </p>
        </Prose>
      </Container>
    </>
  );
}
