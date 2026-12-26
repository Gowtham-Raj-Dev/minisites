import { BUSINESS_LANDING_PAGES } from "./landing-pages-business";

/** Keyword landing pages tailored for small website creation use cases. */

export interface LandingSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface LandingPage {
  slug: string;
  label: string;
  keyword: string;
  alsoFor: string[];
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: LandingSection[];
  steps: string[];
  faqs: { question: string; answer: string }[];
  related: string[];
  /** Template ids made for this kind of site; the first one is the hero preview. */
  templates?: string[];
  /** Photo name for the card on the home page. */
  photo?: string;
}

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: "free-mini-website-builder",
    label: "Free mini website builder",
    keyword: "free mini website builder",
    alsoFor: ["small website builder", "free micro website", "one page website"],
    title: "Free Mini Website Builder: Publish a Small Site in Minutes",
    description:
      "Build a complete multi-section mini website for free with products, story sections, photo galleries, reviews, FAQs and 61 ready-made website templates.",
    h1: "A free mini website builder that feels crafted for your brand",
    intro:
      "You don't need bulky drag-and-drop templates or monthly hosting subscriptions to have a clean website on the web. MiniSites gives you 8 modular website sections and 61 complete website templates that fit phones and desktops at minisites.codelove.in/yourname.",
    sections: [
      {
        heading: "What your small website includes",
        body: [
          "Unlike simple link lists, a MiniSite lets you build an actual web presence. Share your origin story, showcase products with photos and ₹ pricing, display visual photo galleries, answer buyer doubts in an FAQ block, and route visitors straight to WhatsApp or booking links.",
        ],
        bullets: [
          "8 modular website sections: Words, Products, Gallery, Banner, Stats, Reviews, FAQ & Contact CTA",
          "61 website templates across 10 categories, built for phone and desktop",
          "Your own brand colour, font and hero picture on any template",
          "Clean direct web address at minisites.codelove.in/yourname plus printable QR code",
          "Live site visit and interaction analytics",
        ],
      },
      {
        heading: "Zero maintenance and free forever",
        body: [
          "No plugins to update, no hosting renewal fees, and no branding paywalls. Edit from your phone or laptop anytime and updates publish immediately.",
        ],
      },
    ],
    steps: [
      "Sign in with Google or email to reserve minisites.codelove.in/yourname.",
      "Add your brand identity plus Story, Products, Gallery, FAQ or Review sections.",
      "Pick a website template, set your brand colour and publish.",
    ],
    faqs: [
      {
        question: "Is MiniSites really free?",
        answer: "Yes — all 8 website blocks, 61 templates, QR codes and analytics are included for ₹0.",
      },
      {
        question: "Do I need coding or design skills?",
        answer: "None at all. Every block snaps cleanly into your chosen template on phone and desktop automatically.",
      },
    ],
    related: ["small-business-mini-site", "portfolio-mini-website", "product-catalog-website"],
  },
  {
    slug: "small-business-mini-site",
    label: "Small business mini website",
    keyword: "small business mini website",
    alsoFor: ["local shop website free", "bakery website builder", "clinic micro website"],
    title: "Small Business Mini Website: Menu, Store & WhatsApp Orders",
    description:
      "Give your local shop, cafe, bakery, salon or studio a fast small website with menus, product prices, Google Maps, testimonials and WhatsApp orders.",
    h1: "Turn local visitors into customers with a clean small business website",
    intro:
      "Local shops and home businesses rarely need a 15-page corporate site. Customers want four answers right away: what you sell, how much it costs, customer proof, and how to order or visit. MiniSites organizes all four in under five minutes.",
    sections: [
      {
        heading: "Built for local conversion",
        body: [
          "Put a Storefront Product Grid right below your headline banner so shoppers can browse items, check prices, and tap straight into a pre-filled WhatsApp chat.",
        ],
        bullets: [
          "Highlight seasonal offers or Festive Hampers with a Promo Hero Banner",
          "Display real customer testimonials and ratings prominently",
          "Add Google Maps, opening hours, and FAQ answers to cut repetitive calls",
          "Download your site QR code for menus, storefronts, billing counters and packaging",
        ],
      },
    ],
    steps: [
      "Claim a memorable short name like minisites.codelove.in/meerabakes.",
      "Add a Products section with item photos, ₹ prices and WhatsApp order links.",
      "Include your story, customer reviews and location CTA, then print your QR code.",
    ],
    faqs: [
      {
        question: "Does MiniSites charge commission on WhatsApp orders?",
        answer: "Zero commission. Visitors message your WhatsApp number or checkout URL directly.",
      },
      {
        question: "Can I update sold-out items quickly from my phone?",
        answer: "Yes. Log into the studio on any phone browser to pause, reorder or update products instantly.",
      },
    ],
    related: ["whatsapp-store-website", "product-catalog-website", "mini-website-builder-india"],
  },
  {
    slug: "portfolio-mini-website",
    label: "Portfolio mini website",
    keyword: "portfolio mini website",
    alsoFor: ["developer portfolio maker", "designer one page site", "resume website"],
    title: "Portfolio Mini Website: Showcase Work, Metrics & Hire CTA",
    description:
      "Build a sharp portfolio website for developers, designers and photographers with case study cards, metrics, visual galleries and booking links.",
    h1: "Ship a fast portfolio website that highlights your best work",
    intro:
      "Recruiters and clients decide within 15 seconds. Instead of sending PDFs or cluttered folders, send minisites.codelove.in/yourname featuring shipped projects, measurable outcomes, screenshots, and an instant contact button.",
    sections: [
      {
        heading: "What makes a high-impact mini portfolio",
        body: [
          "Pair a Key Metrics strip (shipped apps, years of experience, client outcomes) with a Gallery Showcase and Story section explaining your stack and strengths.",
        ],
        bullets: [
          "Templates that spread into wide grids on laptops and stack neatly on phones",
          "Project cards with thumbnails, tags and live demo/GitHub links",
          "Client endorsement quotes and downloadable résumé links",
        ],
      },
    ],
    steps: [
      "Claim your name URL and choose the Developer, Resume or Studio Mono template.",
      "Add Metrics, About Words, Project Gallery & Work Experience cards.",
      "Add a Steps / Timeline block for your experience and share the link on GitHub, LinkedIn and résumés.",
    ],
    faqs: [
      {
        question: "Does my portfolio use the full width on desktop?",
        answer: "Yes — templates like Developer and Creator spread into sidebars and multi-column grids on desktop and stack neatly on phones.",
      },
    ],
    related: ["freelancer-one-page-site", "photography-gallery-site", "free-mini-website-builder"],
  },
  {
    slug: "product-catalog-website",
    label: "Product catalog website",
    keyword: "product catalog website",
    alsoFor: ["mini ecommerce catalog", "digital product storefront", "sell online free"],
    title: "Product Catalog Website: Share Items, Prices & Buy Links",
    description:
      "Create a clean 2 or 3-column online product catalog at no cost. Great for handmade shops, merch drops, ebooks, presets and digital kits.",
    h1: "Showcase your products cleanly without monthly e-commerce fees",
    intro:
      "Many creators and small brands only sell 4 to 20 signature items or digital packs. Setting up heavy store software is overkill. With MiniSites, build a crisp product grid with photos, prices, badges and buy buttons in minutes.",
    sections: [
      {
        heading: "Flexible 1, 2 or 3-column product grids",
        body: [
          "Choose how many columns fit each offer, tag items as Bestseller or New Drop, and point buttons to Razorpay/UPI payment pages, Gumroad, Instagram DM or WhatsApp.",
        ],
        bullets: [
          "Announcement Promo Banner at top for limited-time discounts",
          "Buyers can read Product FAQs right on the same page before tapping Buy",
          "Track which product gets the most clicks inside Analytics",
        ],
      },
    ],
    steps: [
      "Open Dashboard → Page Blocks and insert a Products Grid.",
      "Upload or link product photos, set prices and attach your checkout or WhatsApp link.",
      "Add an FAQ section for shipping/delivery details and share your catalog URL.",
    ],
    faqs: [
      {
        question: "How many products can I list?",
        answer: "Add as many product cards as you need across multiple product sections for free.",
      },
    ],
    related: ["whatsapp-store-website", "small-business-mini-site", "free-mini-website-builder"],
  },
  {
    slug: "whatsapp-store-website",
    label: "WhatsApp store website",
    keyword: "whatsapp store website",
    alsoFor: ["whatsapp catalog website", "whatsapp order page", "chat storefront"],
    title: "WhatsApp Store Website: Browse Catalog & Order in One Tap",
    description:
      "Build a mobile-friendly WhatsApp storefront with product cards, photos, prices, FAQs and instant wa.me order buttons.",
    h1: "Turn catalog browsing straight into WhatsApp orders",
    intro:
      "For Indian shops, bakeries, boutiques and service providers, most sales close on WhatsApp. A clean MiniSites store lets buyers inspect product prices, gallery photos and reviews first — so they message you ready to buy.",
    sections: [
      {
        heading: "Less back-and-forth messaging",
        body: [
          "Instead of sending 15 photos one by one to every new inquiry, keep one live MiniSite URL pinned in your Instagram, WhatsApp Business profile and Google listing.",
        ],
        bullets: [
          "Product cards with clear INR (₹) pricing and delivery tags",
          "Direct WhatsApp CTA card + floating social shortcut",
          "Frequently Asked Questions section answers timings & COD questions automatically",
        ],
      },
    ],
    steps: [
      "Add your business WhatsApp link (`https://wa.me/91...`) under Social Bar & Contact CTA.",
      "Create your Products Catalog with item photos and prices.",
      "Pin `minisites.codelove.in/yourshop` on your WhatsApp Business profile and status.",
    ],
    faqs: [
      {
        question: "Works with standard WhatsApp and WhatsApp Business?",
        answer: "Yes — any valid wa.me number link opens directly in both WhatsApp apps.",
      },
    ],
    related: ["small-business-mini-site", "product-catalog-website", "mini-website-builder-india"],
  },
  {
    slug: "creator-micro-website",
    label: "Creator micro website",
    keyword: "creator micro website",
    alsoFor: ["youtuber website", "podcast website maker", "influencer media kit"],
    title: "Creator Micro Website: Videos, Media Kit & Merch in One Site",
    description:
      "Give fans and sponsors a proper creator website with playable YouTube & Spotify embeds, merch store cards, brand story and collab inquiries.",
    h1: "A creator home base built for fans and brand sponsors",
    intro:
      "Treat your creative work like an independent studio. Combine playable latest videos, digital downloads or LUT packs, audience metrics for sponsors, and direct collaboration inquiries in one fast website.",
    sections: [
      {
        heading: "Built-in sponsor pitch & fan storefront",
        body: [
          "Add a Stats row showcasing subscriber reach, a Story block explaining your audience niche, playable YouTube/Spotify embeds, and a Work With Me Contact card for brands.",
        ],
      },
    ],
    steps: [
      "Claim your creator handle at minisites.codelove.in/yourname.",
      "Add Audience Stats, Featured Media Links, Merch Products and Collab CTA.",
      "Style it with the Musician, Party Night or Creator template.",
    ],
    faqs: [
      {
        question: "Can visitors play YouTube videos and Spotify tracks directly?",
        answer: "Yes, video and track links render playable embeds cleanly right inside your website.",
      },
    ],
    related: ["photography-gallery-site", "freelancer-one-page-site", "free-mini-website-builder"],
  },
  {
    slug: "photography-gallery-site",
    label: "Photography & art website",
    keyword: "photography gallery website",
    alsoFor: ["visual portfolio site", "artist showcase page", "photographer mini site"],
    title: "Photography & Art Mini Website: Full Galleries & Booking",
    description:
      "Showcase curated photo galleries with square, portrait or landscape framing, studio rates, client reviews and booking enquiries.",
    h1: "Present your visual portfolio without heavy website builders",
    intro:
      "Let your images lead. MiniSites lets photographers, illustrators and studios publish fast-loading photo galleries alongside package rates, client testimonials and direct booking buttons.",
    sections: [
      {
        heading: "Gallery grids with clean aspect control",
        body: [
          "Switch gallery frames between Landscape, Square and Portrait proportions with custom captions, paired with the Photographer or Artist template.",
        ],
      },
    ],
    steps: [
      "Select the Photographer, Filmmaker or Artist template.",
      "Add a Gallery section with your curated shots and captions.",
      "Include service packages and a WhatsApp / email booking CTA.",
    ],
    faqs: [
      {
        question: "Do gallery images adapt across phones and monitors?",
        answer: "Yes — galleries automatically reflow between responsive multi-column desktop grids and crisp mobile tiles.",
      },
    ],
    related: ["portfolio-mini-website", "creator-micro-website", "freelancer-one-page-site"],
  },
  {
    slug: "freelancer-one-page-site",
    label: "Freelancer & coach website",
    keyword: "freelancer one page website",
    alsoFor: ["consultant mini site", "fitness coach website", "tutor booking page"],
    title: "Freelancer & Coach One-Page Website: Services, Proof & Calls",
    description:
      "Attract better clients with a structured small website displaying coaching/freelance packages, results metrics, client reviews and FAQs.",
    h1: "Look established from day one with a clear one-page service site",
    intro:
      "Clients hire trust and clarity. Present your packages with transparent pricing, past client testimonials, key outcome stats and an instant intro-call link on a custom desktop and mobile site.",
    sections: [
      {
        heading: "Everything needed to book more calls",
        body: [
          "Structure your page logically: Intro Hero → Metrics Strip → Coaching / Freelance Packages → Client Testimonials → FAQ Accordion → Direct Contact CTA.",
        ],
      },
    ],
    steps: [
      "Set up your headline bio, location and availability badge.",
      "Add Packages using Products cards plus Client Reviews and FAQs.",
      "Link Calendly, Topmate or WhatsApp for one-tap call booking.",
    ],
    faqs: [
      {
        question: "Can I collect enquiries directly via WhatsApp or email?",
        answer: "Yes, use the Contact CTA block to display both Email and WhatsApp action buttons cleanly.",
      },
    ],
    related: ["portfolio-mini-website", "small-business-mini-site", "free-mini-website-builder"],
  },
  {
    slug: "mini-website-builder-india",
    label: "Mini website builder India",
    keyword: "mini website builder india",
    alsoFor: ["free website maker india", "indian small business site", "codelove minisites"],
    title: "Free Mini Website Builder in India (No Coding)",
    description:
      "Built in India for Indian shops, creators, coaches & developers. Free forever with ₹ pricing cards, WhatsApp order integration & fast mobile performance.",
    h1: "A fast, free mini website builder designed for Indian creators & shops",
    intro:
      "From local bakeries in Chennai to developers in Bengaluru and educators across India — publish a lightweight, mobile-first and desktop-ready website at minisites.codelove.in/yourname with zero rupee hosting cost.",
    sections: [
      {
        heading: "Fast on every network & made for WhatsApp + UPI workflows",
        body: [
          "Static-edge delivery keeps load times crisp even on mobile data, while ₹ pricing cards and native WhatsApp CTAs fit how Indian businesses actually sell.",
        ],
      },
    ],
    steps: [
      "Reserve your handle at minisites.codelove.in/yourname.",
      "Add products in ₹, photo galleries, testimonials and WhatsApp links.",
      "Share your site link and printed QR code across shops, flyers & socials.",
    ],
    faqs: [
      {
        question: "Do I need an international credit card?",
        answer: "No — sign in with Google or email and launch completely free.",
      },
    ],
    related: ["whatsapp-store-website", "small-business-mini-site", "free-mini-website-builder"],
  },
  ...BUSINESS_LANDING_PAGES,
];

export function getLandingPage(slug: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.slug === slug);
}
