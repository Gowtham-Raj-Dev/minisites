import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { Check } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import { BRAND } from "@/lib/constants";
import { TEMPLATE_GUIDES, guideFaqs } from "@/lib/template-guides";
import type { TemplateCategory } from "@/lib/themes";
import type { AppData } from "@/lib/types";

/** Readable text of a designer template (public/designs/<id>.html), read at build time. */
export function designText(id: string): { headings: string[]; paragraphs: string[] } {
  try {
    const html = fs.readFileSync(path.join(process.cwd(), "public", "designs", `${id}.html`), "utf8")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ");
    const clean = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
    const headings = [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((m) => clean(m[1])).filter((t) => t.length > 2);
    const paragraphs = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => clean(m[1]))
      .filter((t) => t.length >= 50 && !/98765|example\.com/.test(t));
    return { headings: [...new Set(headings)].slice(0, 14), paragraphs: [...new Set(paragraphs)].slice(0, 4) };
  } catch {
    return { headings: [], paragraphs: [] };
  }
}

function SampleContent({ sample }: { sample: AppData }) {
  const secs = sample.sections ?? [];
  const hero = secs.find((s) => s.type === "hero_banner");
  const about = secs.find((s) => s.type === "image_text");
  const products = secs.find((s) => s.type === "products");
  const stats = secs.find((s) => s.type === "stats");
  const reviews = secs.find((s) => s.type === "testimonials");
  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      <p>
        The preview above is filled in for <strong>{sample.profile.displayName}</strong>
        {sample.profile.location ? `, a made-up business in ${sample.profile.location}` : ""}, so you can see how a finished site reads.
        {hero?.heading ? <> Its headline says <em>“{hero.heading}”</em>.</> : null} {sample.profile.bio}
      </p>
      {about?.heading && (
        <p>
          The {about.title?.toLowerCase() || "about"} section opens with <em>“{about.heading}”</em> and explains: {about.body}
        </p>
      )}
      {products?.products && products.products.length > 0 && (
        <div>
          <p className="font-semibold">{products.title} in the sample</p>
          <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
            {products.products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-2.5">
                <span>
                  <span className="font-medium">{p.name}</span>
                  {p.description ? <span className="text-muted-foreground"> — {p.description}</span> : null}
                </span>
                {p.price ? <span className="font-medium tabular-nums">{p.price}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
      {stats?.stats && stats.stats.length > 0 && (
        <p>
          A numbers strip shows {stats.stats.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(", ")}.
          {reviews?.testimonials?.[0] ? <> A review reads: <em>“{reviews.testimonials[0].quote}”</em></> : null}
        </p>
      )}
      <p className="text-sm text-muted-foreground">All names, prices and reviews in the sample are examples. When you use the template, you replace them with your own.</p>
    </div>
  );
}

/**
 * Written part of a template page: what the sample contains, who it suits, what to put in each
 * section, tips and FAQs (with FAQPage JSON-LD). Rendered on the server, so it is in the HTML.
 */
export function TemplateGuideBlock({
  name,
  category,
  kind,
  sample,
  design,
}: {
  name: string;
  category: TemplateCategory;
  kind: string;
  sample?: AppData;
  design?: { headings: string[]; paragraphs: string[] };
}) {
  const g = TEMPLATE_GUIDES[category];
  const faqs = guideFaqs(category, name);
  const posts = g.blog.map((slug) => BLOG_POSTS.find((p) => p.slug === slug)).filter((p) => p !== undefined);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <section className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="space-y-12">
        {sample && (
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">What the {name} sample looks like</h2>
            <div className="mt-4">
              <SampleContent sample={sample} />
            </div>
          </div>
        )}
        {design && (design.headings.length > 0 || design.paragraphs.length > 0) && (
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">What is written in {name}</h2>
            {design.paragraphs.map((p) => (
              <p key={p} className="mt-3 text-[15px] leading-relaxed">{p}</p>
            ))}
            {design.headings.length > 0 && (
              <>
                <p className="mt-4 font-semibold">Headings on the page, top to bottom</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px]">
                  {design.headings.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ol>
              </>
            )}
            <p className="mt-3 text-sm text-muted-foreground">The words are sample text. Applying the design copies its HTML into your Single File code mode, where every line can be changed.</p>
          </div>
        )}

        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">What to put on {g.noun} website</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {name} is a {kind.toLowerCase()} template. These are the sections that matter most on this kind of site, and what to write in each.
          </p>
          <dl className="mt-4 divide-y divide-border rounded-2xl border border-border">
            {g.include.map(([title, text]) => (
              <div key={title} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-semibold">{title}</dt>
                <dd className="text-[15px] text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">Make it yours in four steps</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed">
            <li>Sign in with Google or email and pick your address: minisites.codelove.in/yourname.</li>
            <li>Choose {name} and replace the sample name, headline and about text with your own.</li>
            <li>Upload your own photos (JPG or WebP under 20 KB; our free <a className="underline underline-offset-2" href="https://toolkit.codelove.in/tools/image-tools/image-compressor/">image compressor</a> shrinks them).</li>
            <li>Check the phone and desktop preview, then share the link on WhatsApp, Instagram and your Google Business Profile.</li>
          </ol>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">Questions about {name}</h2>
          <div className="mt-4 divide-y divide-border rounded-2xl border border-border">
            {faqs.map(([q, a]) => (
              <details key={q} className="group px-4 py-3" open>
                <summary className="cursor-pointer font-semibold">{q}</summary>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-8 self-start">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Good fit for</h2>
          <ul className="mt-3 space-y-2 text-[15px]">
            {g.who.map((w) => (
              <li key={w} className="flex gap-2.5">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" /> {w}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Tips before you publish</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-muted-foreground">
            {g.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Read next</h2>
          <ul className="mt-3 space-y-2 text-[15px]">
            <li>
              <Link href={`/${g.landing.slug}`} className="underline underline-offset-2 hover:text-primary">{g.landing.label}</Link>
            </li>
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="underline underline-offset-2 hover:text-primary">{p.title}</Link>
              </li>
            ))}
            <li>
              <Link href="/help" className="underline underline-offset-2 hover:text-primary">Short on time? We'll build it for you</Link>
            </li>
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">{BRAND.name} is a free website builder by CodeLove.</p>
        </div>
      </aside>
    </section>
  );
}
