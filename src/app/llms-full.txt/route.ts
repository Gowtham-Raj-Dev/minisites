import { BLOG_POSTS } from "@/lib/blog";
import { BRAND, CODELOVE_NETWORK } from "@/lib/constants";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { TEMPLATE_CATEGORIES, THEMES } from "@/lib/themes";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${BRAND.name} (${BRAND.url}) — Full AI Reference`,
    "",
    `> ${BRAND.description} Built by ${BRAND.founder} (${BRAND.founderUrl}) at ${BRAND.developedBy}. 100% free with zero paywalls.`,
    "",
    `Overview: ${BRAND.url}/llms.txt · Sitemap: ${BRAND.url}/sitemap.xml`,
    "",
    "## Key Capabilities",
    `- Clean direct URLs at ${BRAND.url}/<yourname> with printable QR codes and live visit/click analytics`,
    `- ${THEMES.length} complete website templates across ${TEMPLATE_CATEGORIES.length} categories`,
    "- 22 modular section blocks: About/Words, Products Store, Gallery, Hero Banner, Stats, Testimonials, FAQ, Contact CTA, Links, Features, Image+Text, Pricing, Team, Steps, Client Logos, Location/Map & Hours, Video, CTA Banner, Columns, Quote, Enquiry, Custom HTML/CSS/JS",
    "- Custom brand accent colors, 20 Google Fonts, user-controlled Google search indexing toggle, and user-controlled CodeLove floater toggle",
    "",
    `## Template Categories (${TEMPLATE_CATEGORIES.length})`,
    ...TEMPLATE_CATEGORIES.map((c) => `- **${c.label}** (\`${c.id}\`): ${THEMES.filter((t) => t.category === c.id).length} templates`),
    "",
    `## All Website Templates (${THEMES.length})`,
    ...THEMES.map((t) => `- **${t.name}** (\`${t.id}\`, ${t.category}, ${t.tag}, ${t.hero} hero): ${t.description}`),
    "",
    "## Use-Case Guides & FAQs",
    ...LANDING_PAGES.flatMap((p) => [
      `### ${p.title} (${BRAND.url}/${p.slug})`,
      p.intro,
      ...p.faqs.map((f) => `- Q: ${f.question} A: ${f.answer}`),
      "",
    ]),
    "## Blog Articles",
    ...BLOG_POSTS.map((b) => `- [${b.title}](${BRAND.url}/blog/${b.slug}) (${b.readingTime}): ${b.description}`),
    "",
    "## CodeLove Network",
    ...CODELOVE_NETWORK.map((n) => `- [${n.label}](${n.href}): ${n.description}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
