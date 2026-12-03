export interface BlogPost {
  slug: string;
  title: string;
  seoTitle?: string;
  description: string;
  date: string;
  readingTime: string;
  category: string;
  content: string[];
  image?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-launch-a-small-website-in-10-minutes",
    title: "How to Launch a Complete Small Website in Under 10 Minutes",
    description:
      "Step-by-step guide to structuring a modern micro-website with headline positioning, product cards, social proof and dual desktop/mobile design.",
    date: "2026-10-18",
    readingTime: "4 min read",
    category: "Guide",
    content: [
      "You don't need weeks of wireframing or expensive SaaS subscriptions just to establish a trustworthy web presence. Most small brands, solo developers and local businesses get better results from a focused one-page small website than from a slow multi-page template.",
      "## Start with a crystal-clear first fold",
      "Visitors should understand who you are, what you offer, and who you help within three seconds. Combine a short brand headline with your location or availability badge and one primary CTA button.",
      "## Replace plain lists with modular website blocks",
      "A real small website guides the visitor smoothly from curiosity to confidence. Add a concise Story block explaining your approach, a 2-column Products or Services Grid with clear prices, and 2–3 real testimonials.",
      "## Design separately for phones and desktop monitors",
      "Visitors opening your URL from Instagram or WhatsApp browse vertically with one thumb, while laptop visitors scan across a widescreen. MiniSites lets you pair a Bento or Split Hero desktop layout with a clean mobile Card Stack automatically.",
      "## Test your CTAs and share everywhere",
      "Once published at minisites.codelove.in/yourname, download your QR code for offline packaging or business cards and monitor real visit and click counts inside your studio dashboard.",
    ],
  },
  {
    slug: "small-business-storefront-checklist",
    title: "Small Business Micro-Website Checklist: What Actually Converts",
    description:
      "The 5 website blocks every local shop, home bakery, studio or freelance business needs on its mini website to drive enquiries and WhatsApp orders.",
    date: "2026-10-25",
    readingTime: "5 min read",
    category: "Ideas",
    content: [
      "When a small business builds its first web page, it is tempting to write long paragraphs or upload dozens of blurry flyers. Instead, high-converting small websites follow five simple building blocks.",
      "## 1. Clear Offer & Location Header",
      "State your city, delivery zone or online availability right beside your brand name so buyers immediately know you serve them.",
      "## 2. Visual Product Catalog with Clear Pricing",
      "Hiding prices creates friction. Show your top 2 to 6 flagship products or packages with photos, badges like Bestseller, INR pricing and direct Order buttons.",
      "## 3. Photo Gallery Proof",
      "Three crisp real photos of your finished work or kitchen build far more trust than generic stock banners.",
      "## 4. Short Customer Reviews & FAQ Accordion",
      "Place 2–3 short customer quotes next to an expandable FAQ covering delivery time, custom orders and payment options — saving hours of repetitive DM replies.",
      "## 5. Direct WhatsApp & Print QR Action",
      "Make messaging or booking effortless with a dedicated Contact CTA section at the bottom of your site.",
    ],
  },
  {
    slug: "why-separate-mobile-and-desktop-layouts-matter",
    title: "Why Separate Mobile & Desktop Layouts Make Small Websites Feel Custom",
    seoTitle: "Mobile vs Desktop Layouts for Small Websites",
    description:
      "Learn how splitting widescreen desktop layouts (Bento, Split Hero) from vertical mobile stacks makes a single micro-site feel handcrafted on every screen.",
    date: "2026-11-02",
    readingTime: "4 min read",
    category: "Design",
    content: [
      "Many lightweight page builders only design a skinny 400px phone strip and center it on huge desktop monitors with empty walls on both sides. On laptops, that immediately feels cramped and unfinished.",
      "## Desktop monitors reward spatial grids",
      "Using Bento Grids, Split Hero headers or 2-column Magazine cards on widescreen screens lets visitors inspect your products, story and gallery together without endless scrolling.",
      "## Phones reward focused vertical rhythm",
      "On phones, multi-column sidebars shrink text uncomfortably. Switching Mobile layout to Card Deck, Floating Pill Dock or Editorial keeps typography readable and buttons easy to tap.",
      "## Dual preview while editing",
      "Inside MiniSites Design & Layouts → Advanced, you can toggle Mobile and Desktop independently and preview both live before publishing changes.",
    ],
  },
  {
    slug: "designing-a-clean-portfolio-website",
    title: "How Developers & Designers Can Build a High-Signal Mini Portfolio",
    seoTitle: "Build a High-Signal Developer & Designer Portfolio",
    description:
      "What hiring managers and freelance clients look for on a portfolio website — metrics, shipped screenshots, tech stack clarity and fast load times.",
    date: "2026-11-10",
    readingTime: "4 min read",
    category: "Design",
    content: [
      "Most portfolio sites never ship because developers over-engineer the framework before writing a single case study. A crisp small website published today beats a half-finished custom site stuck in local dev.",
      "## Lead with shipped proof and metrics",
      "Use a Key Metrics strip (shipped apps, performance scores, years building) above a clean Gallery of screenshots and project cards.",
      "## Include clear engagement options",
      "Whether you're open to full-time roles or weekend consulting sprints, list your services or availability transparently with direct GitHub, LinkedIn and Email/WhatsApp actions.",
    ],
  },
  {
    slug: "custom-theme-studio-color-and-typography",
    title: "Customizing Website Colors, Surface Glass & Fonts Without Overdoing It",
    seoTitle: "Color, Surface & Typography Guide for Mini Websites",
    description:
      "Practical rules for picking backgrounds, card opacity, dot/grid textures and readable font pairings inside the MiniSites Custom Theme Studio.",
    date: "2026-11-18",
    readingTime: "4 min read",
    category: "Design",
    content: [
      "Having full creative freedom over gradients, patterns and fonts is exciting — until low contrast makes your site hard to read. Follow three quick studio rules to keep custom themes looking designer-made.",
      "## Pair one neutral surface with one bold accent",
      "Let warm ivory or deep obsidian carry 80% of the canvas, and save your electric indigo or coral orange purely for prices, tags and primary action buttons.",
      "## Keep card opacity high enough for crisp text",
      "If using frosted glass cards over a vivid gradient or dot pattern, keep card opacity around 70%–90% so paragraphs stay effortless to scan.",
    ],
  },
  {
    slug: "cloud-sync-and-firebase-ownership",
    title: "Your Website Data, Securely Synced Across Devices",
    seoTitle: "Cloud Sync & Data Control on MiniSites",
    description:
      "How MiniSites keeps your sections, products, layouts and live analytics synchronized cleanly across mobile and desktop using Firebase.",
    date: "2026-11-26",
    readingTime: "3 min read",
    category: "Product",
    content: [
      "You should be able to tweak a product price from your phone in the morning and refine your desktop Bento layout from a laptop in the evening — without losing work or juggling manual exports.",
      "## Owner-only writes, instant public delivery",
      "Every edit inside the MiniSites Studio validates your authenticated Google or email session via Firestore security rules, while public visitors read a fast cached view of your published website.",
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
