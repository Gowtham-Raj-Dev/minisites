import type { SocialPlatform } from "./types";

export const BRAND = {
  name: "MiniSites",
  tagline: "Launch a Real Small Website in Minutes.",
  developedBy: "CodeLove.in",
  founder: "Gowtham",
  founderUrl: "https://gowtham.codelove.in",
  url: "https://minisites.codelove.in",
  seoTitle: "Free Website Builder for Small Business | CodeLove",
  description:
    "Create your own custom small website at minisites.codelove.in/yourname for free. Build product catalogs, story & about sections, photo galleries, reviews, FAQs & socials using 61 ready-made website templates.",
};

export const CONTACT_EMAIL = "support@codelove.in";

export const CODELOVE_NETWORK = [
  { label: "CodeLove", href: "https://codelove.in", description: "The CodeLove home page" },
  { label: "Gowtham", href: "https://gowtham.codelove.in", description: "Gowtham — Developer portfolio" },
  { label: "Free 3D Models", href: "https://models.codelove.in", description: "Free 3D model library" },
  { label: "Free 3D Games", href: "https://games.codelove.in", description: "Free 3D games in your browser" },
  { label: "VOLTARC Arcade", href: "https://voltarc.codelove.in", description: "Play 3,100+ instant HTML5 & 3D browser games" },
  { label: "Insta Downloader", href: "https://downloader.codelove.in", description: "Free Instagram Reels, video & photo downloader" },
  { label: "Video Cut", href: "https://videocut.codelove.in", description: "Free video shorts cutter & splitter" },
  { label: "Free AI Video Maker", href: "https://videomaker.codelove.in", description: "Free AI video maker studio" },
  { label: "Video to GIF", href: "https://videotogif.codelove.in", description: "Turn videos into GIFs" },
  { label: "Video to Images", href: "https://videotoimages.codelove.in", description: "Extract frames and compress videos" },
  { label: "Free YouTube Automation", href: "https://utubeflow.codelove.in", description: "Bulk upload & schedule YouTube videos" },
  { label: "Free Java Games", href: "https://javaplay.codelove.in", description: "Play Java J2ME games in browser" },
  { label: "Toolkit – Free Online Tools", href: "https://toolkit.codelove.in", description: "Free online file & image converters" },
  { label: "Webly – Website Tools", href: "https://webly.codelove.in", description: "Free website tools: analytics, SEO audit & site checks" },
  { label: "Noise Remover", href: "https://noiseremover.codelove.in", description: "Free AI noise remover & audio tools" },
  { label: "Audio to Text", href: "https://audiototext.codelove.in", description: "Free audio & video to text with timestamps: Tamil, Tanglish, English" },
  { label: "Audio Translator", href: "https://audiotranslator.codelove.in", description: "Free Tamil audio & video to English text, subtitles and voice" },
];

export const CODELOVE_GUIDES = [
  {
    label: "How small websites help creators & brands convert",
    href: "https://codelove.in/learn/guide/how-link-in-bio-pages-boost-your-presence",
  },
  {
    label: "Essential blocks to put on a one-page website",
    href: "https://codelove.in/learn/guide/what-to-put-on-your-link-in-bio-page",
  },
];

export const PRIVACY_NOTICE =
  "Your small website belongs to you. MiniSites stores your sections, product cards, photo galleries, layouts and analytics securely in your Firebase project, synced cleanly across your devices.";

export const COMING_SOON = [
  "61 Website Templates (Phone & Desktop)",
  "Product Catalog with Prices",
  "Photo Gallery Grids",
  "Rich Story & Words Blocks",
  "Brand Colour, Font & Hero Image",
  "WhatsApp Order & Booking CTA",
  "Clean /yourname Web Addresses",
  "100% Free Forever",
];

export const AUDIENCES = [
  {
    icon: "Store",
    title: "Small shops & D2C brands",
    description:
      "Showcase products with photos and prices, add direct WhatsApp order buttons, FAQs and testimonials — without paying Shopify fees.",
    links: ["Products Grid", "WhatsApp CTA", "Gallery"],
    accent: "#10b981",
  },
  {
    icon: "Camera",
    title: "Creators, filmmakers & photographers",
    description:
      "Display high-res photo galleries, YouTube/Spotify embeds, your creative story, and brand collaboration enquiries on one clean site.",
    links: ["Image Gallery", "Story Words", "Book a Call"],
    accent: "#0ea5e9",
  },
  {
    icon: "Briefcase",
    title: "Freelancers, agencies & coaches",
    description:
      "Present metrics, client testimonials, service packages, FAQs and instant booking links in a polished desktop & mobile website.",
    links: ["Stats Row", "Testimonials", "Service Cards"],
    accent: "#6366f1",
  },
  {
    icon: "GraduationCap",
    title: "Developers & portfolio makers",
    description:
      "Ship a personal mini-site at minisites.codelove.in/yourname with project cards, screenshots, GitHub links and custom developer themes.",
    links: ["Project Showcase", "GitHub", "Contact Card"],
    accent: "#22c55e",
  },
  {
    icon: "Clapperboard",
    title: "YouTubers & podcasters",
    description:
      "Highlight your latest video banner, sponsor kit, merch store, community updates and social handles.",
    links: ["Promo Banner", "Merch Store", "All Socials"],
    accent: "#ef4444",
  },
  {
    icon: "Music",
    title: "Musicians, artists & local studios",
    description:
      "Combine Spotify/YouTube tracks, event banners, artwork galleries and ticket links inside a custom-styled mini website.",
    links: ["Art Gallery", "Music Embed", "Tickets"],
    accent: "#f59e0b",
  },
];

export const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Claim your clean site URL",
    description:
      "Sign in with Google or email and claim minisites.codelove.in/yourname in seconds.",
    icon: "UserPlus",
  },
  {
    step: 2,
    title: "Build with Sections & Themes",
    description:
      "Add Words, Products, Galleries, Banners, Stats, Reviews & FAQs — then pick one of 61 website templates.",
    icon: "ListPlus",
  },
  {
    step: 3,
    title: "Share your MiniSite live",
    description:
      "Publish instantly with built-in QR code, SEO metadata and real-time visitor & click analytics.",
    icon: "Share2",
  },
];

export const ROADMAP = [
  {
    phase: "Phase 1",
    title: "Modular Section Builder",
    description: "Add Words, Products, Photo Galleries, Stats, Reviews & FAQ blocks freely.",
    status: "live" as const,
  },
  {
    phase: "Phase 2",
    title: "61 Website Templates",
    description: "Complete designs for cafés, shops, salons, studios, resumes, weddings and more — each fits phones and desktops.",
    status: "live" as const,
  },
  {
    phase: "Phase 3",
    title: "Brand Colour, Font & Hero Image",
    description: "Make any template yours with your colour, a font from 20 choices and your own hero picture.",
    status: "live" as const,
  },
  {
    phase: "Phase 4",
    title: "Real-Time Analytics & Community",
    description: "Track views, clicks, and gather community messages seamlessly.",
    status: "live" as const,
  },
];

export const FAQS = [
  {
    question: "What is MiniSites?",
    answer:
      "MiniSites is a free small-website builder that lets you publish a complete multi-section website at a short URL like minisites.codelove.in/yourname — with story & about blocks, product cards, photo galleries, testimonials, FAQs, action links and social icons.",
  },
  {
    question: "What sections can I add to my small website?",
    answer:
      "You can combine 8 modular website blocks: Words & Story, Products Catalog (with photos, prices and WhatsApp/buy buttons), Photo Gallery Grids, Promo Hero Banners, Key Stats, Client Testimonials, Expandable FAQs, and Direct Contact CTA cards.",
  },
  {
    question: "Is MiniSites free?",
    answer:
      "Yes — 100% free with unlimited sections, unlimited links, 61 website templates, custom brand colour and font, QR codes, and real-time analytics.",
  },
  {
    question: "Will my website look good on phones and desktops?",
    answer:
      "Yes. Every one of the 61 templates is built to fit both: menus fold into a phone menu, grids stack into one column, and you can check both views in the live preview before sharing.",
  },
  {
    question: "Do I need coding or hosting setup?",
    answer:
      "Not at all. Everything runs visually in your MiniSites studio dashboard and publishes immediately to minisites.codelove.in/yourname with built-in SEO metadata and cloud sync.",
  },
  {
    question: "Can I upload my own multi-page website?",
    answer:
      "Yes. In Website Builder choose Upload folder and pick a folder or ZIP with index.html and your other HTML and CSS pages. A site can have up to 20 pages, 40 images and 3 MB. Script files, Next.js, React, PHP and databases are not supported. In Chrome or Edge on a computer you can also connect the folder so that saved changes update the live site while the Website Builder is open.",
  },
  {
    question: "Can an AI build my website? What is Connect AI (MCP)?",
    answer:
      "Yes. In Website Builder, open Upload folder and choose Make my AI address. Add that address as a custom connector (MCP) in an AI app that supports it, such as Claude, then ask for your website or a change. The AI writes HTML and CSS pages, and they go live on their own, with links to the changed pages. You can undo the last change. Pasting the address into a normal chat message does not work, and some AI apps allow connectors only on paid plans. Keep the address secret: anyone who has it can change your website.",
  },
  {
    question: "What will my public website address look like?",
    answer:
      "Your published small website is accessible cleanly at minisites.codelove.in/yourname.",
  },
];

export interface SocialMeta {
  key: SocialPlatform;
  label: string;
  icon: string;
  placeholder: string;
  color: string;
}

export const SOCIAL_PLATFORMS: SocialMeta[] = [
  { key: "instagram", label: "Instagram", icon: "Instagram", placeholder: "https://instagram.com/yourhandle", color: "#E1306C" },
  { key: "youtube", label: "YouTube", icon: "Youtube", placeholder: "https://youtube.com/@yourchannel", color: "#FF0000" },
  { key: "whatsapp", label: "WhatsApp", icon: "WhatsApp", placeholder: "https://wa.me/919876543210", color: "#25D366" },
  { key: "facebook", label: "Facebook", icon: "Facebook", placeholder: "https://facebook.com/yourpage", color: "#1877F2" },
  { key: "linkedin", label: "LinkedIn", icon: "Linkedin", placeholder: "https://linkedin.com/in/yourname", color: "#0A66C2" },
  { key: "github", label: "GitHub", icon: "Github", placeholder: "https://github.com/yourname", color: "#181717" },
  { key: "threads", label: "Threads", icon: "AtSign", placeholder: "https://threads.net/@yourhandle", color: "#000000" },
  { key: "telegram", label: "Telegram", icon: "Telegram", placeholder: "https://t.me/yourhandle", color: "#26A5E4" },
  { key: "tiktok", label: "TikTok", icon: "Music2", placeholder: "https://tiktok.com/@yourhandle", color: "#010101" },
  { key: "x", label: "X", icon: "Twitter", placeholder: "https://x.com/yourhandle", color: "#000000" },
];

export const BRAND_ICON_NAMES = [
  "Youtube", "Instagram", "WhatsApp", "Facebook", "Twitter", "Linkedin", "Github", "TikTok", "Threads", "Telegram",
];

export const LINK_ICONS = [
  "Link2", "Globe", "Mail", "ShoppingBag", "Music", "Video", "FileText", "Camera", "Briefcase", "Calendar", "Heart", "Star", "Rss", "Gift", "Coffee", "BookOpen",
  ...BRAND_ICON_NAMES,
];

export const NAV_LINKS: { label: string; href: string; highlight?: boolean; wideOnly?: boolean }[] = [
  { label: "Features", href: "/features" },
  { label: "Templates", href: "/templates" },
  { label: "Built with MiniSites", href: "/websites", highlight: true },
  { label: "Founder Sites", href: "/showcase", wideOnly: true },
  { label: "How it works", href: "/#how-it-works", wideOnly: true },
  { label: "Blog", href: "/blog" },
  { label: "Get help", href: "/help" },
];
