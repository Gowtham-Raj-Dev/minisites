import type { TemplateCategory } from "./themes";
import type { AppData, LinkItem, MiniSiteSection } from "./types";

/** Sample content used to show templates (template gallery, marketing pages).
 *  It is clearly example content and never shown on a real user's site. */

interface SampleSpec {
  name: string;
  username: string;
  bio: string;
  location: string;
  website: string;
  badge: string;
  heading: string;
  cta: string;
  links: [string, string][];
  aboutTitle: string;
  about: string;
  productsTitle: string;
  products: [string, string, string][];
  stats?: [string, string][];
  contactTitle: string;
}

const SPECS: Record<TemplateCategory, SampleSpec> = {
  business: {
    name: "Northwind Partners",
    username: "northwind",
    bio: "Accounting, GST filing and business advisory for growing companies across Tamil Nadu.",
    location: "Chennai, India",
    website: "northwind.in",
    badge: "Since 2012",
    heading: "Clear numbers for confident decisions",
    cta: "Book a consultation",
    links: [
      ["Book a consultation", "Calendar"],
      ["Download our brochure", "FileText"],
      ["Chat on WhatsApp", "WhatsApp"],
      ["Find our office", "MapPin"],
    ],
    aboutTitle: "About the firm",
    about:
      "We are a small team of chartered accountants and advisors. We keep your books clean, your filings on time and your plans grounded in real numbers.",
    productsTitle: "Services",
    products: [
      ["GST & Tax Filing", "From ₹1,999/mo", "Monthly returns, reconciliation and notices handled for you."],
      ["Bookkeeping", "From ₹2,499/mo", "Accurate books every month with simple reports."],
      ["Startup Setup", "₹9,999", "Company registration, PAN, TAN and bank account help."],
    ],
    stats: [
      ["12+", "Years in practice"],
      ["300+", "Clients served"],
      ["24h", "Reply time"],
    ],
    contactTitle: "Let's talk about your business",
  },
  food: {
    name: "Meera's Kitchen",
    username: "meeraskitchen",
    bio: "Home-style South Indian meals, filter coffee and fresh evening snacks.",
    location: "Mylapore, Chennai",
    website: "meeraskitchen.in",
    badge: "Open 7am – 10pm",
    heading: "Fresh meals, made the way amma makes them",
    cta: "Order on WhatsApp",
    links: [
      ["Order on WhatsApp", "WhatsApp"],
      ["See today's menu", "UtensilsCrossed"],
      ["Reserve a table", "Calendar"],
      ["Get directions", "MapPin"],
    ],
    aboutTitle: "Our story",
    about:
      "We started with six tables and one recipe book. Everything is cooked fresh every morning with cold-pressed oils and vegetables from local farms.",
    productsTitle: "Today's menu",
    products: [
      ["Mini Tiffin", "₹120", "Idli, mini dosa, pongal, vada with three chutneys."],
      ["Meals Thali", "₹180", "Rice, sambar, rasam, two poriyals, kootu and payasam."],
      ["Filter Coffee", "₹40", "Strong decoction, frothy milk, served in a davara."],
      ["Evening Bajji Plate", "₹70", "Banana and chilli bajji with coconut chutney."],
    ],
    contactTitle: "Hungry? We deliver nearby",
  },
  shop: {
    name: "Loom & Thread",
    username: "loomandthread",
    bio: "Handwoven cotton sarees and kurtas, made by weaver families in Kanchipuram.",
    location: "Kanchipuram, India",
    website: "loomandthread.in",
    badge: "New festive collection",
    heading: "Handwoven pieces you will wear for years",
    cta: "Shop the collection",
    links: [
      ["Shop the collection", "ShoppingBag"],
      ["Order on WhatsApp", "WhatsApp"],
      ["Instagram lookbook", "Instagram"],
      ["Shipping & returns", "Truck"],
    ],
    aboutTitle: "Made by hand",
    about:
      "Every saree takes three to five days on the loom. We work directly with weavers and pay fair prices, so you get honest quality without middlemen.",
    productsTitle: "Best sellers",
    products: [
      ["Kanchi Cotton Saree", "₹3,450", "Soft cotton with a contrast zari border."],
      ["Indigo Kurta", "₹1,290", "Hand-block printed, breathable for daily wear."],
      ["Temple Border Dupatta", "₹890", "Light handloom dupatta with temple motifs."],
    ],
    contactTitle: "Need help choosing?",
  },
  creative: {
    name: "Arjun Ravi",
    username: "arjunravi",
    bio: "Photographer and visual storyteller. Weddings, portraits and brand stories.",
    location: "Coimbatore, India",
    website: "arjunravi.studio",
    badge: "Photographer",
    heading: "Stories told in light and colour",
    cta: "View portfolio",
    links: [
      ["View portfolio", "Camera"],
      ["Wedding packages", "Heart"],
      ["Instagram", "Instagram"],
      ["Book a shoot", "Calendar"],
    ],
    aboutTitle: "About me",
    about:
      "I have spent ten years chasing honest moments. My work is quiet, natural and full of real emotion — no stiff poses, just people being themselves.",
    productsTitle: "Packages",
    products: [
      ["Portrait Session", "₹6,000", "One hour, two locations, 25 edited photos."],
      ["Brand Story", "₹18,000", "Half-day shoot for your product or team."],
      ["Wedding Day", "From ₹55,000", "Full-day coverage with an album."],
    ],
    contactTitle: "Have a story to tell?",
  },
  personal: {
    name: "Priya Sharma",
    username: "priyasharma",
    bio: "Frontend developer who loves clean interfaces, accessibility and good coffee.",
    location: "Bengaluru, India",
    website: "priya.dev",
    badge: "Frontend Developer",
    heading: "I build fast, friendly web apps",
    cta: "Download resume",
    links: [
      ["Download resume", "FileText"],
      ["GitHub projects", "Github"],
      ["LinkedIn", "Linkedin"],
      ["Read my blog", "BookOpen"],
    ],
    aboutTitle: "About",
    about:
      "Five years building products with React, TypeScript and design systems. I care about performance, inclusive design and teams that ship with care.",
    productsTitle: "Selected work",
    products: [
      ["Payments Dashboard", "2025", "Rebuilt a fintech dashboard; load time cut in half."],
      ["Design System", "2024", "Component library used across four product teams."],
      ["Open Source", "Ongoing", "Maintainer of a small accessibility toolkit."],
    ],
    contactTitle: "Open to new roles",
  },
  beauty: {
    name: "Glow Studio",
    username: "glowstudio",
    bio: "Hair, skin and bridal makeup studio for women. Calm space, gentle hands.",
    location: "Anna Nagar, Chennai",
    website: "glowstudio.in",
    badge: "Appointments open",
    heading: "Look good, feel calm, leave glowing",
    cta: "Book an appointment",
    links: [
      ["Book an appointment", "Calendar"],
      ["Chat on WhatsApp", "WhatsApp"],
      ["See our work", "Instagram"],
      ["Find the studio", "MapPin"],
    ],
    aboutTitle: "Our studio",
    about:
      "A quiet studio with trained stylists and products that are kind to your skin and hair. Every visit starts with a short chat about what you want.",
    productsTitle: "Services",
    products: [
      ["Haircut & Styling", "₹650", "Consultation, wash, cut and blow-dry."],
      ["Hydra Facial", "₹2,200", "Deep cleanse, exfoliation and hydration."],
      ["Bridal Makeup", "From ₹15,000", "Trial session plus wedding-day look."],
      ["Manicure & Pedicure", "₹900", "Relaxing care with long-lasting polish."],
    ],
    contactTitle: "Ready for your glow?",
  },
  events: {
    name: "Kavya & Rahul",
    username: "kavyarahul",
    bio: "We are getting married! Join us for two days of music, food and family.",
    location: "Madurai, India",
    website: "kavyarahul.love",
    badge: "14 · 15 February",
    heading: "Together with our families",
    cta: "RSVP now",
    links: [
      ["RSVP now", "Mail"],
      ["Venue on Google Maps", "MapPin"],
      ["Wedding schedule", "Calendar"],
      ["Live stream", "Video"],
    ],
    aboutTitle: "Our story",
    about:
      "We met at a friend's birthday and argued about filter coffee for an hour. Six years later, we still argue about it — and we would love you to be there as we say yes.",
    productsTitle: "Schedule",
    products: [
      ["Mehendi & Sangeet", "14 Feb · 5pm", "Music, dance and dinner at the garden lawn."],
      ["Muhurtham", "15 Feb · 7am", "Wedding ceremony at the main hall."],
      ["Reception", "15 Feb · 7pm", "Dinner and celebration with everyone."],
    ],
    contactTitle: "Questions about travel or stay?",
  },
  tech: {
    name: "Taskly",
    username: "taskly",
    bio: "The simple task manager for small teams. Plan, assign and ship — without the clutter.",
    location: "Remote team",
    website: "taskly.app",
    badge: "Now in public beta",
    heading: "Ship work, not status updates",
    cta: "Start free",
    links: [
      ["Start free", "Rocket"],
      ["Watch the demo", "Play"],
      ["Read the docs", "BookOpen"],
      ["Join our Discord", "MessageCircle"],
    ],
    aboutTitle: "Why Taskly",
    about:
      "Most tools are built for big companies. Taskly is built for teams of 2 to 20: one board, clear owners, gentle reminders and nothing you have to configure for a week.",
    productsTitle: "Pricing",
    products: [
      ["Free", "₹0", "Up to 5 members and 3 boards."],
      ["Team", "₹299/user", "Unlimited boards, automations and guests."],
      ["Business", "₹599/user", "Admin controls, SSO and priority support."],
    ],
    stats: [
      ["2 min", "Setup time"],
      ["40%", "Fewer meetings"],
      ["99.9%", "Uptime"],
    ],
    contactTitle: "Questions? Talk to a human",
  },
  education: {
    name: "Bright Minds Academy",
    username: "brightminds",
    bio: "Maths and science coaching for classes 6–12 with small batches and weekly tests.",
    location: "Tiruchirappalli, India",
    website: "brightminds.edu.in",
    badge: "Admissions open",
    heading: "Understand concepts, not just answers",
    cta: "Book a free demo class",
    links: [
      ["Book a free demo class", "GraduationCap"],
      ["Batch timings", "Clock"],
      ["Chat on WhatsApp", "WhatsApp"],
      ["Study materials", "BookOpen"],
    ],
    aboutTitle: "How we teach",
    about:
      "Batches of 12 students, doubt-clearing every day and a weekly test with a report for parents. Our teachers explain the why behind every formula.",
    productsTitle: "Courses",
    products: [
      ["Foundation (6–8)", "₹2,000/mo", "Strong basics in maths and science."],
      ["Board Prep (9–10)", "₹2,800/mo", "Full syllabus, model tests and revision."],
      ["JEE / NEET (11–12)", "₹4,500/mo", "Concept classes plus practice papers."],
    ],
    contactTitle: "Talk to a counsellor",
  },
  local: {
    name: "FixRight Home Services",
    username: "fixright",
    bio: "Electricians, plumbers and AC service at your doorstep. Verified technicians, fair prices.",
    location: "Velachery, Chennai",
    website: "fixright.in",
    badge: "Same-day service",
    heading: "Home repairs done right, the same day",
    cta: "Call a technician",
    links: [
      ["Call a technician", "Phone"],
      ["Book on WhatsApp", "WhatsApp"],
      ["Service areas", "MapPin"],
      ["Price list", "FileText"],
    ],
    aboutTitle: "Why FixRight",
    about:
      "Every technician is background-checked and trained. You get a clear price before work starts, and a 30-day guarantee on every job.",
    productsTitle: "Services",
    products: [
      ["AC Service", "₹499", "Filter clean, gas check and cooling test."],
      ["Plumbing Visit", "₹299", "Leaks, taps, tanks and fittings."],
      ["Electrical Repair", "₹249", "Switches, wiring, fans and lights."],
    ],
    contactTitle: "Need help at home today?",
  },
};

export function sampleData(category: TemplateCategory, themeId: string): AppData {
  const s = SPECS[category];
  const links: LinkItem[] = s.links.map(([title, icon], i) => ({
    id: `s-l${i}`,
    title,
    icon,
    url: i === 0 ? `https://${s.website}` : `https://${s.website}/${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  }));
  const sections: MiniSiteSection[] = [
    {
      id: "s-hero",
      type: "hero_banner",
      title: "Welcome",
      enabled: true,
      badge: s.badge,
      heading: s.heading,
      body: s.bio,
      ctaLabel: s.cta,
      ctaUrl: `https://${s.website}`,
    },
    {
      id: "s-about",
      type: "words",
      title: s.aboutTitle,
      enabled: true,
      heading: s.aboutTitle,
      body: s.about,
      align: "left",
    },
    {
      id: "s-products",
      type: "products",
      title: s.productsTitle,
      enabled: true,
      products: s.products.map(([name, price, description], i) => ({
        id: `s-p${i}`,
        name,
        price,
        description,
        url: `https://${s.website}`,
      })),
    },
    ...(s.stats
      ? [
          {
            id: "s-stats",
            type: "stats" as const,
            title: "In numbers",
            enabled: true,
            stats: s.stats.map(([value, label], i) => ({ id: `s-st${i}`, value, label })),
          },
        ]
      : []),
    {
      id: "s-contact",
      type: "cta_contact",
      title: "Contact",
      enabled: true,
      heading: s.contactTitle,
      body: "Send a message and we will get back to you soon.",
      contactWhatsapp: "https://wa.me/910000000000",
      contactEmail: `hello@${s.website}`,
    },
  ];
  return {
    profile: {
      avatar: "",
      displayName: s.name,
      username: s.username,
      bio: s.bio,
      location: s.location,
      website: s.website,
      sectionsOrder: "before_links",
    },
    links,
    sections,
    socials: { instagram: "https://instagram.com", whatsapp: "https://wa.me/910000000000" },
    themeId,
    settings: { showPrivacyBadge: false, showSocialIcons: true, openLinksInNewTab: true },
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}
