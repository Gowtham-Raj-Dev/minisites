import { CODE_SNIPPETS } from "./code-snippets";
import { photo } from "./photos";
import type { TemplateCategory } from "./themes";
import type { BlockItem, MiniSiteSection, SectionType } from "./types";

/** Website-builder block catalog: what each section type is, its layouts, its editable fields
 *  and the default content it starts with. Shared by the builder (editor) and starter pages. */

export function uid(prefix = "b"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export type BlockGroupId = "intro" | "about" | "services" | "shop" | "media" | "trust" | "contact" | "custom";

export const BLOCK_GROUPS: { id: BlockGroupId; label: string }[] = [
  { id: "intro", label: "Banners & calls to action" },
  { id: "about", label: "About & story" },
  { id: "services", label: "Services & pricing" },
  { id: "shop", label: "Products & menu" },
  { id: "media", label: "Photos & video" },
  { id: "trust", label: "Reviews & trust" },
  { id: "contact", label: "Contact & location" },
  { id: "custom", label: "Custom code" },
];

export type FieldKind = "text" | "textarea" | "image" | "url" | "icon" | "toggle" | "form";

export type SectionKey =
  | "title"
  | "subtitle"
  | "badge"
  | "heading"
  | "body"
  | "quote"
  | "bannerImage"
  | "ctaLabel"
  | "ctaUrl"
  | "contactButtonLabel"
  | "contactButtonUrl"
  | "contactWhatsapp"
  | "contactEmail"
  | "address"
  | "phone"
  | "mapQuery"
  | "videoUrl"
  | "formId";

export type ItemKey = "title" | "text" | "icon" | "image" | "value" | "meta" | "url" | "cta" | "highlight";

export interface FieldDef<K extends string> {
  key: K;
  label: string;
  kind?: FieldKind;
  placeholder?: string;
  /** Takes the full row in the editor grid. */
  wide?: boolean;
}

export interface LayoutOption {
  id: string;
  label: string;
}

export interface BlockDef {
  type: SectionType;
  label: string;
  desc: string;
  group: BlockGroupId;
  icon: string;
  layouts: LayoutOption[];
  fields: FieldDef<SectionKey>[];
  items?: { label: string; fields: FieldDef<ItemKey>[]; blank: () => Omit<BlockItem, "id"> };
  /** Section types with their own list editor in the builder. */
  special?: "products" | "gallery" | "stats" | "testimonials" | "faq" | "code";
  /** Only one of this block per page. */
  single?: boolean;
  create: () => Partial<MiniSiteSection>;
}

const AUTO: LayoutOption = { id: "auto", label: "Template style" };

const F = {
  title: { key: "title", label: "Section title" } as FieldDef<SectionKey>,
  subtitle: { key: "subtitle", label: "Short intro line", wide: true } as FieldDef<SectionKey>,
  badge: { key: "badge", label: "Small label (badge)", placeholder: "New · Since 2015 · Offer" } as FieldDef<SectionKey>,
  heading: { key: "heading", label: "Heading", wide: true } as FieldDef<SectionKey>,
  body: { key: "body", label: "Text", kind: "textarea", wide: true } as FieldDef<SectionKey>,
  image: { key: "bannerImage", label: "Image", kind: "image", wide: true } as FieldDef<SectionKey>,
  ctaLabel: { key: "ctaLabel", label: "Button text" } as FieldDef<SectionKey>,
  ctaUrl: { key: "ctaUrl", label: "Button link", kind: "url", placeholder: "https://… or #contact" } as FieldDef<SectionKey>,
  btn2Label: { key: "contactButtonLabel", label: "Second button text" } as FieldDef<SectionKey>,
  btn2Url: { key: "contactButtonUrl", label: "Second button link", kind: "url" } as FieldDef<SectionKey>,
  whatsapp: { key: "contactWhatsapp", label: "WhatsApp number or link", placeholder: "+91 98765 43210" } as FieldDef<SectionKey>,
  email: { key: "contactEmail", label: "Email", placeholder: "hello@yourbrand.in" } as FieldDef<SectionKey>,
  phone: { key: "phone", label: "Phone", placeholder: "+91 98765 43210" } as FieldDef<SectionKey>,
};

const I = {
  icon: { key: "icon", label: "Icon", kind: "icon" } as FieldDef<ItemKey>,
  title: { key: "title", label: "Title" } as FieldDef<ItemKey>,
  text: { key: "text", label: "Text", kind: "textarea", wide: true } as FieldDef<ItemKey>,
  image: { key: "image", label: "Photo", kind: "image", wide: true } as FieldDef<ItemKey>,
};

/** Icons offered in the builder's icon picker (Lucide names). */
export const ICON_CHOICES = [
  "Sparkles", "Star", "Heart", "ShieldCheck", "Zap", "Rocket", "Clock", "Truck", "Leaf", "Award",
  "Users", "Smile", "ThumbsUp", "Target", "TrendingUp", "ChartColumn", "Briefcase", "Camera", "Palette", "PenTool",
  "Code", "Laptop", "Smartphone", "Wifi", "Coffee", "UtensilsCrossed", "ChefHat", "Cake", "ShoppingBag", "Gift",
  "Tag", "CreditCard", "Wallet", "Scissors", "Flower2", "Dumbbell", "Stethoscope", "GraduationCap", "BookOpen", "Music",
  "Mic", "Video", "House", "Wrench", "Hammer", "Car", "Plane", "MapPin", "Phone", "Mail",
  "MessageCircle", "Calendar", "Globe", "Lock", "Recycle", "Sun", "PawPrint", "Baby", "HeartHandshake", "RotateCcw",
];

/** Sample photos come from the shared library in public/designs/img. */

export const BLOCKS: BlockDef[] = [
  /* ---------------- banners */
  {
    type: "hero_banner",
    label: "Hero / Promo banner",
    desc: "Big headline with picture and button. The first one becomes your page's hero.",
    group: "intro",
    icon: "Sparkles",
    layouts: [
      { id: "split", label: "Picture beside text" },
      { id: "overlay", label: "Text on picture" },
    ],
    fields: [F.badge, F.heading, F.body, F.image, F.ctaLabel, F.ctaUrl],
    create: () => ({
      title: "Welcome",
      badge: "New",
      heading: "A short, clear promise for your visitors",
      body: "One or two lines on what you offer and who it is for.",
      bannerImage: photo("cafe-room"),
      ctaLabel: "Get started",
      ctaUrl: "#contact",
    }),
  },
  {
    type: "cta_banner",
    label: "Call to action strip",
    desc: "A bold strip with a heading and one or two buttons.",
    group: "intro",
    icon: "Megaphone",
    layouts: [
      { id: "band", label: "Full-width colour band" },
      { id: "box", label: "Centered box" },
      { id: "split", label: "Big heading + buttons" },
    ],
    fields: [F.heading, F.body, F.ctaLabel, F.ctaUrl, F.btn2Label, F.btn2Url],
    create: () => ({
      title: "Get started",
      heading: "Ready to get started?",
      body: "Message us today. We usually reply within an hour.",
      ctaLabel: "Message on WhatsApp",
      ctaUrl: "https://wa.me/919876543210",
      contactButtonLabel: "See pricing",
      contactButtonUrl: "#pricing",
    }),
  },

  /* ---------------- about */
  {
    type: "image_text",
    label: "Picture + text",
    desc: "Mixed section: photo beside text, text on photo or a wide photo.",
    group: "about",
    icon: "PanelsTopLeft",
    layouts: [
      { id: "image-left", label: "Picture left" },
      { id: "image-right", label: "Picture right" },
      { id: "overlay", label: "Text on picture" },
      { id: "stacked", label: "Wide picture on top" },
    ],
    fields: [F.title, F.badge, F.heading, F.body, F.image, F.ctaLabel, F.ctaUrl, F.btn2Label, F.btn2Url],
    create: () => ({
      title: "About us",
      badge: "Our story",
      heading: "Built with care, one customer at a time",
      body: "Tell visitors how you started, what you believe in and what makes your work different.",
      bannerImage: photo("desk-plant"),
      ctaLabel: "Talk to us",
      ctaUrl: "#contact",
    }),
  },
  {
    type: "words",
    label: "Text block",
    desc: "Heading, paragraphs and an optional highlighted quote.",
    group: "about",
    icon: "Type",
    layouts: [AUTO, { id: "split", label: "Heading left, text right" }, { id: "centered", label: "Centered" }, { id: "boxed", label: "In a box" }],
    fields: [F.title, F.badge, F.heading, F.body, { key: "quote", label: "Highlighted quote", wide: true }],
    create: () => ({
      title: "About",
      badge: "About",
      heading: "Hello, welcome to our website",
      body: "Share your story, your services or your mission here in short, readable paragraphs.",
      align: "left",
    }),
  },
  {
    type: "columns",
    label: "Text columns",
    desc: "Two to four columns of text, with optional icons and links.",
    group: "about",
    icon: "Columns3",
    layouts: [
      { id: "plain", label: "Plain columns" },
      { id: "boxed", label: "Boxed columns" },
    ],
    fields: [F.title, F.subtitle],
    items: {
      label: "Column",
      fields: [I.icon, I.title, I.text, { key: "cta", label: "Link text" }, { key: "url", label: "Link", kind: "url" }],
      blank: () => ({ title: "New column", text: "A few lines about this point." }),
    },
    create: () => ({
      title: "What we believe",
      items: [
        it("Honest work", "Clear prices and no hidden charges, ever.", { icon: "ShieldCheck" }),
        it("Real quality", "We only offer what we would use ourselves.", { icon: "Award" }),
        it("People first", "Friendly help before and after you buy.", { icon: "HeartHandshake" }),
      ],
    }),
  },
  {
    type: "team",
    label: "Team",
    desc: "People with photo, role and a short bio.",
    group: "about",
    icon: "Users",
    layouts: [
      { id: "cards", label: "Photo cards" },
      { id: "round", label: "Round photos" },
      { id: "list", label: "List with bios" },
    ],
    fields: [F.title, F.subtitle],
    items: {
      label: "Person",
      fields: [I.image, { key: "title", label: "Name" }, { key: "meta", label: "Role" }, { key: "text", label: "Short bio", kind: "textarea", wide: true }],
      blank: () => ({ title: "New member", meta: "Role" }),
    },
    create: () => ({
      title: "Meet the team",
      subtitle: "The people behind the work.",
      items: [
        it("Anitha R", "Ten years of experience and a love for detail.", { meta: "Founder" }),
        it("Karthik S", "Makes sure every order goes out on time.", { meta: "Operations" }),
        it("Divya M", "Your first point of contact for any question.", { meta: "Customer care" }),
      ],
    }),
  },
  {
    type: "quote",
    label: "Big quote",
    desc: "A large quote or motto, with an optional photo.",
    group: "about",
    icon: "Quote",
    layouts: [
      { id: "big", label: "Large centered" },
      { id: "side", label: "With photo" },
    ],
    fields: [
      { key: "quote", label: "Quote", kind: "textarea", wide: true },
      { key: "heading", label: "Who said it" },
      { key: "subtitle", label: "Their role" },
      F.image,
    ],
    create: () => ({
      title: "Quote",
      quote: "We do not just sell products. We build relationships that last for years.",
      heading: "Anitha R",
      subtitle: "Founder",
    }),
  },

  /* ---------------- services */
  {
    type: "features",
    label: "Features / Services",
    desc: "Icon cards for services, benefits or reasons to choose you.",
    group: "services",
    icon: "LayoutGrid",
    layouts: [
      { id: "grid", label: "Icon cards" },
      { id: "list", label: "Icon list" },
      { id: "split", label: "Heading left, list right" },
      { id: "numbered", label: "Numbered" },
    ],
    fields: [F.title, F.subtitle, F.badge, F.ctaLabel, F.ctaUrl],
    items: {
      label: "Feature",
      fields: [I.icon, I.title, I.text],
      blank: () => ({ title: "New feature", text: "Explain the benefit in one line.", icon: "Star" }),
    },
    create: () => ({
      title: "What we offer",
      subtitle: "Everything you need, in one place.",
      items: [
        it("Fast delivery", "Orders packed and shipped within 24 hours.", { icon: "Truck" }),
        it("Trusted quality", "Every item checked by hand before it leaves.", { icon: "ShieldCheck" }),
        it("Friendly support", "Real people answer your messages, 7 days a week.", { icon: "MessageCircle" }),
      ],
    }),
  },
  {
    type: "steps",
    label: "Steps / Timeline",
    desc: "How it works, a process, a schedule or your journey.",
    group: "services",
    icon: "ListOrdered",
    layouts: [
      { id: "row", label: "Numbered steps" },
      { id: "timeline", label: "Vertical timeline" },
    ],
    fields: [F.title, F.subtitle],
    items: {
      label: "Step",
      fields: [I.title, { key: "meta", label: "Small label (time, year)" }, I.text],
      blank: () => ({ title: "New step", text: "What happens in this step." }),
    },
    create: () => ({
      title: "How it works",
      subtitle: "Simple, from first message to final delivery.",
      items: [
        it("Send a message", "Tell us what you need on WhatsApp or the form."),
        it("Get a clear quote", "We reply with the price and timeline. No surprises."),
        it("Relax, it's done", "We deliver on time and check you are happy."),
      ],
    }),
  },
  {
    type: "pricing",
    label: "Pricing plans",
    desc: "Plans or packages with price, features and a button.",
    group: "services",
    icon: "BadgeIndianRupee",
    layouts: [
      { id: "cards", label: "Plan cards" },
      { id: "rows", label: "Plan rows" },
    ],
    fields: [F.title, F.subtitle],
    items: {
      label: "Plan",
      fields: [
        { key: "title", label: "Plan name" },
        { key: "value", label: "Price", placeholder: "₹999" },
        { key: "meta", label: "Per", placeholder: "/month" },
        { key: "highlight", label: "Mark as popular", kind: "toggle" },
        { key: "text", label: "Features (one per line)", kind: "textarea", wide: true },
        { key: "cta", label: "Button text" },
        { key: "url", label: "Button link", kind: "url" },
      ],
      blank: () => ({ title: "New plan", value: "₹999", meta: "/month", text: "Feature one\nFeature two", cta: "Choose", url: "#contact" }),
    },
    create: () => ({
      title: "Pricing",
      subtitle: "Simple plans. Pick what fits you.",
      items: [
        it("Basic", "1 service visit\nWhatsApp support\nEmail invoice", { value: "₹499", meta: "/visit", cta: "Choose Basic", url: "#contact" }),
        it("Standard", "3 service visits\nPriority support\nFree spare check", { value: "₹1,299", meta: "/quarter", cta: "Choose Standard", url: "#contact", highlight: true }),
        it("Premium", "Unlimited visits\nSame-day support\nDedicated expert", { value: "₹3,999", meta: "/year", cta: "Choose Premium", url: "#contact" }),
      ],
    }),
  },

  /* ---------------- shop */
  {
    type: "products",
    label: "Products showcase",
    desc: "Products, menu items or services with photo, price and buy button.",
    group: "shop",
    icon: "ShoppingBag",
    special: "products",
    layouts: [AUTO, { id: "cards", label: "Product cards" }, { id: "showcase", label: "Featured + grid" }, { id: "list", label: "List" }, { id: "menu", label: "Menu (dotted prices)" }],
    fields: [F.title, F.subtitle],
    create: () => ({
      title: "Our products",
      subtitle: "Fresh picks, ready to order.",
      productCols: 3,
      products: [
        { id: uid("p"), name: "Signature pack", price: "₹499", badge: "Best seller", image: photo("pottery-vase"), description: "Our most loved product, made in small batches.", url: "#contact", ctaLabel: "Order now" },
        { id: uid("p"), name: "Gift box", price: "₹899", image: photo("candle-jars"), description: "A neat box of favourites, ready to gift.", url: "#contact", ctaLabel: "Order now" },
        { id: uid("p"), name: "Starter kit", price: "₹299", image: photo("clay-pots"), description: "A simple way to try us for the first time.", url: "#contact", ctaLabel: "Order now" },
      ],
    }),
  },

  /* ---------------- media */
  {
    type: "gallery",
    label: "Photo gallery",
    desc: "Grid, masonry, sliding strip or mosaic of photos.",
    group: "media",
    icon: "Images",
    special: "gallery",
    layouts: [AUTO, { id: "grid", label: "Grid" }, { id: "masonry", label: "Masonry" }, { id: "strip", label: "Sliding strip" }, { id: "mosaic", label: "Mosaic" }],
    fields: [F.title, F.subtitle],
    create: () => ({
      title: "Gallery",
      subtitle: "A look at our recent work.",
      galleryAspect: "landscape",
      images: ["cafe-room", "house-dusk", "saree-red", "peaks"].map((n) => ({ id: uid("g"), url: photo(n), caption: "" })),
    }),
  },
  {
    type: "video",
    label: "Video",
    desc: "YouTube video, full width or beside text.",
    group: "media",
    icon: "Youtube",
    layouts: [
      { id: "wide", label: "Full width" },
      { id: "split", label: "Text + video" },
    ],
    fields: [F.title, F.subtitle, { key: "videoUrl", label: "YouTube link", kind: "url", placeholder: "https://youtube.com/watch?v=…", wide: true }, F.heading, F.body, F.ctaLabel, F.ctaUrl],
    create: () => ({
      title: "Watch",
      subtitle: "See how we work in two minutes.",
      videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
      heading: "See it in action",
      body: "A quick look behind the scenes.",
    }),
  },

  /* ---------------- trust */
  {
    type: "testimonials",
    label: "Reviews",
    desc: "Customer quotes with name and role.",
    group: "trust",
    icon: "MessageSquareHeart",
    special: "testimonials",
    layouts: [AUTO, { id: "cards", label: "Cards" }, { id: "big", label: "Large quotes" }],
    fields: [F.title, F.subtitle],
    create: () => ({
      title: "What customers say",
      testimonials: [
        { id: uid("t"), quote: "Quick replies, honest prices and great quality. Highly recommended!", author: "Priya K.", role: "Customer" },
        { id: uid("t"), quote: "They understood exactly what I needed and delivered before the date.", author: "Rahul M.", role: "Business owner" },
      ],
    }),
  },
  {
    type: "stats",
    label: "Numbers",
    desc: "2–4 big numbers: years, clients, ratings.",
    group: "trust",
    icon: "TrendingUp",
    special: "stats",
    layouts: [AUTO, { id: "boxes", label: "Boxes" }, { id: "line", label: "Lined row" }],
    fields: [F.title, F.subtitle],
    create: () => ({
      title: "In numbers",
      stats: [
        { id: uid("st"), value: "10+", label: "Years of experience" },
        { id: uid("st"), value: "2,000+", label: "Happy customers" },
        { id: uid("st"), value: "4.9★", label: "Google rating" },
      ],
    }),
  },
  {
    type: "logos",
    label: "Clients / logos",
    desc: "Names or logos of clients, partners or press.",
    group: "trust",
    icon: "Building2",
    layouts: [
      { id: "row", label: "Row" },
      { id: "marquee", label: "Moving strip" },
    ],
    fields: [{ key: "title", label: "Small heading", placeholder: "Trusted by" }],
    items: {
      label: "Logo",
      fields: [{ key: "title", label: "Name" }, { key: "image", label: "Logo image (optional)", kind: "image", wide: true }],
      blank: () => ({ title: "Brand" }),
    },
    create: () => ({
      title: "Trusted by",
      items: ["Zenith", "Northstar", "Bluepeak", "Kavi & Co", "Urbanleaf"].map((n) => it(n)),
    }),
  },
  {
    type: "faq",
    label: "FAQ",
    desc: "Questions and answers that open on tap.",
    group: "trust",
    icon: "CircleQuestionMark",
    special: "faq",
    layouts: [AUTO, { id: "boxed", label: "Boxed" }, { id: "lines", label: "Lines" }],
    fields: [F.title, F.subtitle],
    create: () => ({
      title: "Questions",
      faqs: [
        { id: uid("f"), question: "How do I order?", answer: "Tap any Order or WhatsApp button and send us a message." },
        { id: uid("f"), question: "Do you deliver?", answer: "Yes, across the city. Delivery charges depend on distance." },
      ],
    }),
  },

  /* ---------------- contact */
  {
    type: "form",
    label: "Your form (saves entries)",
    desc: "A form you made in Forms & Entries. Every answer is saved and shown under Entries.",
    group: "contact",
    icon: "ClipboardList",
    layouts: [
      { id: "split", label: "Text + form" },
      { id: "centered", label: "Centered form" },
    ],
    fields: [
      { key: "formId", label: "Form to show", kind: "form", wide: true },
      F.title,
      { ...F.heading, label: "Heading (optional)" },
      { ...F.body, label: "Text (optional)" },
      F.whatsapp,
      F.email,
      F.phone,
    ],
    create: () => ({
      title: "Contact",
      heading: "Send us a message",
      body: "Fill in the form and we will get back to you soon.",
    }),
  },
  {
    type: "enquiry",
    label: "Quick enquiry (WhatsApp / email)",
    desc: "A form that opens WhatsApp or email with the visitor's message. Nothing is saved.",
    group: "contact",
    icon: "Send",
    layouts: [
      { id: "split", label: "Text + form" },
      { id: "centered", label: "Centered form" },
    ],
    fields: [F.title, F.heading, F.body, F.whatsapp, F.email, F.phone, { key: "ctaLabel", label: "Send button text" }],
    items: {
      label: "Topic option",
      fields: [{ key: "title", label: "Option" }],
      blank: () => ({ title: "New option" }),
    },
    create: () => ({
      title: "Contact",
      heading: "Send us a message",
      body: "Fill in the form and it opens WhatsApp with your message ready. We reply fast.",
      contactWhatsapp: "+91 98765 43210",
      contactEmail: "hello@yourbrand.in",
      items: [it("General enquiry"), it("Order / booking"), it("Business partnership")],
    }),
  },
  {
    type: "location",
    label: "Map & opening hours",
    desc: "Google map, address, phone and your opening hours.",
    group: "contact",
    icon: "MapPinned",
    layouts: [
      { id: "split", label: "Details + map" },
      { id: "wide", label: "Wide map" },
    ],
    fields: [
      F.title,
      F.subtitle,
      { key: "address", label: "Address", kind: "textarea", wide: true },
      { key: "mapQuery", label: "Map search (optional)", placeholder: "Shop name, area, city" },
      F.phone,
      F.email,
    ],
    items: {
      label: "Hours row",
      fields: [{ key: "title", label: "Day(s)" }, { key: "value", label: "Time" }],
      blank: () => ({ title: "Sunday", value: "Closed" }),
    },
    create: () => ({
      title: "Visit us",
      address: "12, Gandhi Street, T. Nagar\nChennai 600017",
      mapQuery: "T. Nagar, Chennai",
      phone: "+91 98765 43210",
      items: [it("Mon – Fri", undefined, { value: "9:00 am – 8:00 pm" }), it("Saturday", undefined, { value: "10:00 am – 6:00 pm" }), it("Sunday", undefined, { value: "Closed" })],
    }),
  },
  {
    type: "cta_contact",
    label: "Contact card",
    desc: "WhatsApp, email and one extra button in a bold card.",
    group: "contact",
    icon: "Layers",
    layouts: [AUTO],
    fields: [F.title, F.heading, F.body, F.whatsapp, F.email, F.btn2Label, F.btn2Url],
    create: () => ({
      title: "Contact",
      heading: "Let's work together",
      body: "Message us on WhatsApp or email for orders and questions.",
      contactWhatsapp: "https://wa.me/919876543210",
      contactEmail: "hello@yourbrand.in",
    }),
  },
  /* ---------------- custom code */
  {
    type: "code",
    label: "Custom code (HTML / CSS / JS)",
    desc: "Write your own HTML, CSS and JavaScript, or start from a ready snippet. Runs in a safe sandbox.",
    group: "custom",
    icon: "CodeXml",
    special: "code",
    layouts: [
      { id: "contained", label: "Page width" },
      { id: "narrow", label: "Narrow (centered)" },
      { id: "full", label: "Full width, edge to edge" },
    ],
    fields: [
      { key: "heading", label: "Heading above the code (optional)" },
      { key: "subtitle", label: "Intro line (optional)", wide: true },
    ],
    create: () => {
      const s = CODE_SNIPPETS[0];
      return { title: "Custom code", html: s.html, css: s.css, js: s.js };
    },
  },
  {
    type: "links",
    label: "Links block",
    desc: "Your links (from the Links page) placed exactly here.",
    group: "contact",
    icon: "Link2",
    single: true,
    layouts: [AUTO, { id: "tiles", label: "Tiles" }, { id: "rows", label: "Big rows" }, { id: "buttons", label: "Buttons" }, { id: "chips", label: "Chips" }, { id: "menu", label: "Menu list" }],
    fields: [F.title, F.subtitle],
    create: () => ({ title: "" }),
  },
];

export const BLOCK_BY_TYPE = Object.fromEntries(BLOCKS.map((b) => [b.type, b])) as Record<SectionType, BlockDef>;

function it(title: string, text?: string, extra?: Partial<BlockItem>): BlockItem {
  return { id: uid("i"), title, text, ...extra };
}

/** A new section of a type with its default content (fresh ids), merged with overrides. */
export function newSection(type: SectionType, overrides: Partial<MiniSiteSection> = {}): MiniSiteSection {
  const def = BLOCK_BY_TYPE[type];
  const base = def.create();
  return {
    title: def.label,
    ...base,
    layout: def.layouts[0]?.id,
    ...overrides,
    id: uid("sec"),
    type,
    enabled: true,
  } as MiniSiteSection;
}

/** Copy of a section with new ids for it and its rows. */
export function cloneSection(s: MiniSiteSection): MiniSiteSection {
  const re = <T extends { id: string }>(arr?: T[]) => arr?.map((x) => ({ ...x, id: uid("i") }));
  return {
    ...s,
    id: uid("sec"),
    title: s.title ? `${s.title} (copy)` : s.title,
    items: re(s.items),
    products: re(s.products),
    images: re(s.images),
    stats: re(s.stats),
    testimonials: re(s.testimonials),
    faqs: re(s.faqs),
  };
}

/* ================================================================ starter pages */

export interface StarterPage {
  id: TemplateCategory;
  label: string;
  desc: string;
  build: () => MiniSiteSection[];
}

const S = newSection;
const items = (rows: [string, string?, Partial<BlockItem>?][]) => rows.map(([a, b, c]) => it(a, b, c));
const prods = (rows: [string, string, string, string?, string?][], cta = "Order now") =>
  rows.map(([name, price, description, pic, badge]) => ({ id: uid("p"), name, price, description, image: pic ? photo(pic) : undefined, badge, url: "#contact", ctaLabel: cta }));
const pics = (names: string[]) => names.map((n) => ({ id: uid("g"), url: photo(n), caption: "" }));
const reviews = (rows: [string, string, string][]) => rows.map(([quote, author, role]) => ({ id: uid("t"), quote, author, role }));
const faqs = (rows: [string, string][]) => rows.map(([question, answer]) => ({ id: uid("f"), question, answer }));
const stats = (rows: [string, string][]) => rows.map(([value, label]) => ({ id: uid("st"), value, label }));
const hours = (rows: [string, string][]) => rows.map(([title, value]) => it(title, undefined, { value }));

export const STARTER_PAGES: StarterPage[] = [
  {
    id: "business",
    label: "Business / Consultant",
    desc: "Hero, services, about, numbers, process, reviews, pricing, FAQ, enquiry form.",
    build: () => [
      S("hero_banner", { badge: "Trusted advisors", heading: "Grow your business with clear, honest advice", body: "Strategy, finance and compliance support for small and growing companies.", ctaLabel: "Book a free call", ctaUrl: "#contact", bannerImage: photo("meeting-white") }),
      S("features", { title: "What we do", subtitle: "Practical help that moves the numbers.", items: items([["Business strategy", "Plans you can act on, built from your real numbers.", { icon: "Target" }], ["Finance & tax", "Bookkeeping, GST and filings handled on time.", { icon: "ChartColumn" }], ["Compliance", "Registrations, licences and notices, sorted.", { icon: "ShieldCheck" }]]) }),
      S("image_text", { layout: "image-right", title: "About us", badge: "Since 2012", heading: "A small team that treats your business like our own", body: "We are chartered accountants and advisors who believe good advice should be simple, honest and on time.", bannerImage: photo("desk-typing"), ctaLabel: "Meet the team", ctaUrl: "#contact" }),
      S("stats", { title: "In numbers", stats: stats([["12+", "Years in practice"], ["300+", "Clients served"], ["24h", "Average reply time"]]) }),
      S("steps", { title: "How we work" }),
      S("testimonials", { layout: "cards" }),
      S("pricing", { tone: "soft" }),
      S("faq", { faqs: faqs([["Do you work with startups?", "Yes. Many of our clients are first-time founders."], ["Can we meet online?", "Yes, we work over video calls and WhatsApp across India."], ["How do you charge?", "Simple monthly plans or a fixed fee per project."]]) }),
      S("enquiry", { heading: "Tell us about your business", items: items([["Free consultation"], ["Tax & GST"], ["Company registration"], ["Something else"]]) }),
    ],
  },
  {
    id: "food",
    label: "Restaurant / Café",
    desc: "Hero, menu with prices, kitchen story, photos, reviews, hours & map, order strip.",
    build: () => [
      S("hero_banner", { badge: "Open 7am – 10pm", heading: "Fresh food, cooked the way home tastes", body: "Breakfast, meals and evening snacks, made fresh every day.", ctaLabel: "Order on WhatsApp", ctaUrl: "https://wa.me/919876543210", bannerImage: photo("dosa") }),
      S("products", { layout: "menu", title: "Our menu", subtitle: "Prices include taxes.", products: prods([["Mini Tiffin", "₹120", "Idli, mini dosa, pongal and vada with chutneys.", "tiffin", "Popular"], ["Idli plate", "₹60", "Three soft idlis, coconut chutney and sambar.", "idli"], ["Masala Dosa", "₹90", "Crisp dosa with potato masala.", "dosa"], ["Filter Coffee", "₹40", "Strong decoction, frothy milk.", "latte-art"], ["Chicken biryani", "₹220", "Seeraga samba rice, slow cooked on dum.", "biryani"], ["Sweet of the day", "₹60", "Ask us what's fresh today.", "cake-slice"]], "Order") }),
      S("image_text", { layout: "image-right", title: "Our kitchen", badge: "Our story", heading: "Six tables, one recipe book and a lot of love", body: "Everything is cooked fresh each morning with cold-pressed oils and vegetables from nearby farms.", bannerImage: photo("kitchen-pass") }),
      S("gallery", { layout: "mosaic", title: "From our kitchen", subtitle: "", images: pics(["cafe-room", "chef-plating", "spice-bowls", "curry-bowls", "latte-art"]) }),
      S("testimonials", { title: "What guests say", testimonials: reviews([["Best filter coffee in the area. The thali tastes like home!", "Lakshmi", "Regular guest"], ["Quick service and very clean. We come every Sunday.", "Arun & family", "Google review"]]) }),
      S("location", { title: "Visit us", items: hours([["Mon – Sat", "7:00 am – 10:00 pm"], ["Sunday", "7:00 am – 2:00 pm"]]) }),
      S("cta_banner", { heading: "Hungry? We deliver nearby.", body: "Order on WhatsApp and pick up in 20 minutes.", ctaLabel: "Order on WhatsApp", ctaUrl: "https://wa.me/919876543210", contactButtonLabel: "Call us", contactButtonUrl: "tel:+919876543210" }),
    ],
  },
  {
    id: "shop",
    label: "Online shop / Brand",
    desc: "Hero, featured products, why buy, brand story, reviews, FAQ, order strip.",
    build: () => [
      S("hero_banner", { badge: "New collection", heading: "Handmade pieces you will love for years", body: "Small-batch products, made by hand and shipped across India.", ctaLabel: "Shop now", ctaUrl: "#shop", bannerImage: photo("saree-red") }),
      S("products", { layout: "showcase", title: "New arrivals", products: prods([["Kanchi Silk Saree", "₹12,450", "Pure zari border and temple pallu.", "saree-red", "Best seller"], ["Plum Soft Silk", "₹6,890", "Light and easy to drape.", "saree-plum"], ["Temple Necklace", "₹2,450", "Gold-plated, made to match.", "gold-necklace"], ["Gold Bangle Set", "₹1,999", "Set of four, gift wrapped.", "gold-bangle"]], "Buy now") }),
      S("features", { layout: "list", title: "Why shop with us", items: items([["Free shipping", "On every order above ₹999.", { icon: "Truck" }], ["Easy returns", "7-day no-questions return.", { icon: "RotateCcw" }], ["Secure payment", "UPI, cards and cash on delivery.", { icon: "Lock" }], ["Gift wrapping", "Add a note, we wrap it for free.", { icon: "Gift" }]]) }),
      S("image_text", { layout: "overlay", title: "Our story", badge: "Made by hand", heading: "Every piece takes days on the loom", body: "We work directly with weaver families and pay fair prices.", bannerImage: photo("fabric-gold") }),
      S("testimonials", { layout: "cards" }),
      S("faq", { faqs: faqs([["How long does delivery take?", "3–6 working days across India."], ["Can I return a product?", "Yes, within 7 days if unused and with tags."], ["Do you take bulk orders?", "Yes, message us on WhatsApp for bulk pricing."]]) }),
      S("cta_banner", { layout: "box", heading: "Need help choosing?", body: "Send us a message and we will share photos and videos.", ctaLabel: "Chat on WhatsApp", ctaUrl: "https://wa.me/919876543210", contactButtonLabel: "", contactButtonUrl: "" }),
    ],
  },
  {
    id: "creative",
    label: "Portfolio / Creative",
    desc: "Hero, work gallery, services, about, clients, big review, enquiry form.",
    build: () => [
      S("hero_banner", { badge: "Photographer & designer", heading: "Stories told in light and colour", body: "Weddings, portraits and brand shoots across South India.", ctaLabel: "View my work", ctaUrl: "#work", bannerImage: photo("wedding-dance") }),
      S("gallery", { layout: "mosaic", title: "Selected work", images: pics(["couple-lake", "peaks", "temple", "wedding-ring", "portrait-night"]) }),
      S("features", { layout: "numbered", title: "Services", items: items([["Weddings", "Full-day coverage with an edited album."], ["Portraits", "Studio or outdoor, for people and families."], ["Brand shoots", "Product and team photos for your business."], ["Editing", "Colour grading and retouching."]]) }),
      S("image_text", { layout: "image-left", title: "About me", badge: "Hello", heading: "I'm a visual storyteller from Coimbatore", body: "Ten years behind the camera. I love natural light, honest moments and photos that still feel right years later.", bannerImage: photo("photographer-woman") }),
      S("logos", { title: "Featured in & worked with", layout: "marquee" }),
      S("testimonials", { layout: "big", testimonials: reviews([["The photos made us cry happy tears. Every moment was captured.", "Kavya & Rahul", "Wedding couple"]]) }),
      S("enquiry", { heading: "Let's plan your shoot", items: items([["Wedding"], ["Portrait session"], ["Brand shoot"]]) }),
    ],
  },
  {
    id: "personal",
    label: "Personal / Resume",
    desc: "Intro, about, experience timeline, skills, quote, links, contact strip.",
    build: () => [
      S("hero_banner", { badge: "Available for work", heading: "Hi, I'm Priya. I build simple, useful products.", body: "Product designer with 6 years of experience in fintech and education.", ctaLabel: "Download CV", ctaUrl: "#contact", bannerImage: photo("desk-plant") }),
      S("image_text", { layout: "image-right", title: "About", badge: "About me", heading: "Designer, writer and lifelong learner", body: "I care about clear words, calm interfaces and products that respect people's time.", bannerImage: photo("desk-monitor"), ctaLabel: "Get in touch", ctaUrl: "#contact" }),
      S("steps", { layout: "timeline", title: "Experience", subtitle: "", items: items([["Senior Product Designer · Taskly", "Leading design for the mobile app used by 2M people.", { meta: "2023 – now" }], ["Product Designer · EduSpark", "Designed the learning app from zero to launch.", { meta: "2020 – 2023" }], ["UI Designer · Freelance", "Websites and apps for 30+ small businesses.", { meta: "2018 – 2020" }]]) }),
      S("columns", { layout: "boxed", title: "Skills", items: items([["Product design", "Research, flows, wireframes and polished UI.", { icon: "PenTool" }], ["Design systems", "Reusable components that scale with the team.", { icon: "LayoutGrid" }], ["Front-end", "HTML, CSS and React for real prototypes.", { icon: "Code" }]]) }),
      S("quote", { quote: "Good design is as little design as possible.", heading: "Dieter Rams", subtitle: "Designer" }),
      S("links", { title: "Find me online" }),
      S("cta_banner", { layout: "split", heading: "Let's build something together.", body: "Open to full-time roles and freelance projects.", ctaLabel: "Email me", ctaUrl: "mailto:hello@yourbrand.in", contactButtonLabel: "", contactButtonUrl: "" }),
    ],
  },
  {
    id: "beauty",
    label: "Salon / Spa / Fitness",
    desc: "Hero, services & prices, why us, team, gallery, reviews, hours & map, booking strip.",
    build: () => [
      S("hero_banner", { badge: "Book in 30 seconds", heading: "Look good. Feel even better.", body: "Hair, skin and spa treatments by certified experts.", ctaLabel: "Book appointment", ctaUrl: "https://wa.me/919876543210", bannerImage: photo("blowdry") }),
      S("products", { layout: "cards", title: "Services & prices", products: prods([["Haircut & styling", "₹499", "Wash, cut and blow-dry.", "salon-cut"], ["Manicure", "₹899", "Shape, care and long-lasting polish.", "nails-paint"], ["Bridal package", "₹14,999", "Trial, makeup and hair on the day.", "makeup", "Popular"]], "Book") }),
      S("features", { layout: "grid", title: "Why clients love us", subtitle: "", items: items([["Certified experts", "Trained stylists with years of experience.", { icon: "Award" }], ["Hygiene first", "Fresh tools and sanitised stations.", { icon: "ShieldCheck" }], ["Premium products", "Only trusted, skin-safe brands.", { icon: "Sparkles" }]]) }),
      S("team", { layout: "round", title: "Our experts", subtitle: "Certified stylists and therapists.", items: items([["Revathi", undefined, { meta: "Senior stylist" }], ["Nisha", undefined, { meta: "Skin specialist" }], ["Arjun", undefined, { meta: "Hair colour expert" }], ["Meena", undefined, { meta: "Bridal makeup" }]]) }),
      S("gallery", { layout: "masonry", title: "Our work", subtitle: "Recent looks from our studio.", images: pics(["salon-dryer", "hair", "nails-lilac", "salon-chairs", "portrait-night", "salon-brushes"]) }),
      S("testimonials", { layout: "cards" }),
      S("location", { title: "Find us", items: hours([["Tue – Sun", "10:00 am – 8:00 pm"], ["Monday", "Closed"]]) }),
      S("cta_banner", { heading: "Treat yourself this week", body: "Book on WhatsApp and get 10% off your first visit.", ctaLabel: "Book now", ctaUrl: "https://wa.me/919876543210", contactButtonLabel: "", contactButtonUrl: "" }),
    ],
  },
  {
    id: "events",
    label: "Wedding / Event",
    desc: "Hero, story, schedule timeline, venue map, photos, FAQ, RSVP form.",
    build: () => [
      S("hero_banner", { badge: "14 · 02 · 2027", heading: "Kavya & Rahul are getting married", body: "We would love to celebrate with you in Madurai.", ctaLabel: "RSVP", ctaUrl: "#rsvp", bannerImage: photo("mandap") }),
      S("image_text", { layout: "image-left", title: "Our story", badge: "How we met", heading: "It started with a wrong train and a shared umbrella", body: "Five years, two cities and many cups of coffee later, we are saying yes.", bannerImage: photo("couple-hands") }),
      S("steps", { layout: "timeline", title: "Schedule", subtitle: "All events are in Madurai.", items: items([["Mehendi & music", "Lawn, Hotel Grand · Dress: bright colours", { meta: "13 Feb · 6 pm" }], ["Muhurtham", "Temple hall · Traditional wear", { meta: "14 Feb · 7 am" }], ["Reception", "Grand Ballroom · Dinner follows", { meta: "14 Feb · 7 pm" }]]) }),
      S("location", { layout: "wide", title: "Venue", address: "Hotel Grand, Bypass Road\nMadurai 625010", mapQuery: "Madurai", phone: "", items: [] }),
      S("gallery", { layout: "strip", title: "Moments", galleryAspect: "portrait", images: pics(["wedding-ring", "marigold-bloom", "bride-hands", "rings-gold", "wedding-bouquet", "couple-lake"]) }),
      S("faq", { faqs: faqs([["Is there parking?", "Yes, free parking at the venue."], ["Where can guests stay?", "We have booked rooms at Hotel Grand. Message us for details."]]) }),
      S("enquiry", { layout: "centered", title: "RSVP", heading: "Will you join us?", body: "Please reply by 31 January.", ctaLabel: "Send RSVP on WhatsApp", items: items([["Yes, I'll be there"], ["Sorry, can't make it"]]) }),
    ],
  },
  {
    id: "tech",
    label: "Startup / App / SaaS",
    desc: "Hero, logo strip, features, product shot, steps, pricing, reviews, FAQ, CTA band.",
    build: () => [
      S("hero_banner", { badge: "New · v2.0", heading: "The simplest way to run your team's work", body: "Plan, track and ship projects in one calm workspace.", ctaLabel: "Start free", ctaUrl: "#pricing", bannerImage: photo("meeting-white") }),
      S("logos", { layout: "marquee", title: "Trusted by teams at" }),
      S("features", { layout: "grid", title: "Everything your team needs", items: items([["Smart boards", "Drag tasks between stages and see progress.", { icon: "LayoutGrid" }], ["Automations", "Repeat work runs on its own.", { icon: "Zap" }], ["Reports", "Clear charts for every project.", { icon: "ChartColumn" }], ["Integrations", "Works with the tools you already use.", { icon: "Globe" }], ["Mobile apps", "Stay updated anywhere.", { icon: "Smartphone" }], ["Secure", "Encrypted and backed up daily.", { icon: "Lock" }]]) }),
      S("image_text", { layout: "stacked", title: "Product", badge: "Built for focus", heading: "One screen for everything that matters today", body: "No more switching between ten tabs.", bannerImage: photo("code-monitor") }),
      S("steps", { layout: "row", title: "Get started in minutes", items: items([["Create a workspace", "Sign up with Google in one click."], ["Invite your team", "Share a link, everyone joins."], ["Ship faster", "Plan the week and track progress."]]) }),
      S("pricing", { title: "Simple pricing", items: items([["Free", "Up to 5 members\nUnlimited tasks\nBasic reports", { value: "₹0", meta: "/month", cta: "Start free", url: "#contact" }], ["Pro", "Unlimited members\nAutomations\nAdvanced reports", { value: "₹399", meta: "/user/month", cta: "Start trial", url: "#contact", highlight: true }], ["Business", "SSO & audit logs\nPriority support\nCustom onboarding", { value: "Custom", cta: "Talk to sales", url: "#contact" }]]) }),
      S("testimonials", { layout: "cards" }),
      S("faq", { faqs: faqs([["Is there a free plan?", "Yes, free forever for small teams."], ["Can I cancel anytime?", "Yes, no contracts. Cancel from settings."]]) }),
      S("cta_banner", { heading: "Ready to get more done?", body: "Start free. No credit card needed.", ctaLabel: "Start free", ctaUrl: "#pricing", contactButtonLabel: "Book a demo", contactButtonUrl: "#contact" }),
    ],
  },
  {
    id: "education",
    label: "Tuition / Academy",
    desc: "Hero, why us, courses, teachers, results, reviews, FAQ, demo-class form, map.",
    build: () => [
      S("hero_banner", { badge: "Admissions open", heading: "Understand concepts, not just answers", body: "Small batches, daily doubt-clearing and weekly tests.", ctaLabel: "Book a free demo", ctaUrl: "#contact", bannerImage: photo("class-study") }),
      S("features", { layout: "grid", title: "Why students choose us", items: items([["Small batches", "Only 12 students per batch.", { icon: "Users" }], ["Daily doubt-clearing", "No question left unanswered.", { icon: "MessageCircle" }], ["Weekly tests", "Reports sent to parents every week.", { icon: "ChartColumn" }]]) }),
      S("products", { layout: "list", title: "Courses", products: prods([["Foundation (6–8)", "₹2,000/mo", "Strong basics in maths and science.", "notebook-pencil"], ["Board Prep (9–10)", "₹2,800/mo", "Full syllabus, model tests and revision.", "books-open"], ["JEE / NEET (11–12)", "₹4,500/mo", "Concept classes plus practice papers.", "microscope"]], "Enrol") }),
      S("team", { layout: "cards", title: "Our teachers", items: items([["Dr. Meena S", "PhD in Physics, 15 years teaching.", { meta: "Physics" }], ["Ravi Kumar", "Makes maths fun and easy.", { meta: "Mathematics" }], ["Fathima N", "Loves biology and NEET prep.", { meta: "Biology" }], ["Suresh P", "Chemistry made simple.", { meta: "Chemistry" }]]) }),
      S("stats", { title: "Results", stats: stats([["96%", "Board pass with distinction"], ["120+", "JEE/NEET selections"], ["12", "Students per batch"]]) }),
      S("testimonials", { layout: "cards" }),
      S("faq", { faqs: faqs([["Do you offer online classes?", "Yes, live online batches with recordings."], ["Is the demo class free?", "Yes, the first class is free."]]) }),
      S("enquiry", { heading: "Book a free demo class", items: items([["Foundation (6–8)"], ["Board Prep (9–10)"], ["JEE / NEET (11–12)"]]) }),
      S("location", { title: "Our centre", items: hours([["Mon – Sat", "6:00 am – 8:00 pm"], ["Sunday", "Tests only"]]) }),
    ],
  },
  {
    id: "local",
    label: "Local service / Home services",
    desc: "Hero, services & rates, why us, booking steps, numbers, reviews, service area, call strip.",
    build: () => [
      S("hero_banner", { badge: "Same-day service", heading: "Home repairs done right, the same day", body: "Verified electricians, plumbers and AC technicians at your door.", ctaLabel: "Book a technician", ctaUrl: "https://wa.me/919876543210", bannerImage: photo("electrician-wiring") }),
      S("products", { layout: "list", title: "Services & rates", products: prods([["AC service", "₹499", "Filter clean, gas check and cooling test.", "living-sunny"], ["Plumbing visit", "₹299", "Leaks, taps, tanks and fittings.", "pipe-wrench"], ["Electrical repair", "₹249", "Switches, wiring, fans and lights.", "electric-panel"], ["Deep cleaning", "₹1,999", "Full home cleaning by a trained team.", "kitchen-white"]], "Book") }),
      S("features", { layout: "list", title: "Why choose us", items: items([["Verified technicians", "Background-checked and trained.", { icon: "ShieldCheck" }], ["Upfront prices", "You know the price before work starts.", { icon: "Tag" }], ["30-day guarantee", "Free fix if the same problem returns.", { icon: "Award" }], ["On-time arrival", "We arrive in the slot you choose.", { icon: "Clock" }]]) }),
      S("steps", { title: "Booking is easy", items: items([["Message us", "Tell us the problem on WhatsApp."], ["Pick a time", "Choose a slot that suits you."], ["Get it fixed", "Pay only after the job is done."]]) }),
      S("stats", { stats: stats([["5,000+", "Jobs completed"], ["4.8★", "Average rating"], ["45 min", "Average arrival"]]) }),
      S("testimonials", { layout: "cards" }),
      S("location", { title: "Service area", address: "We serve Velachery, Adyar, Tambaram and nearby areas.", mapQuery: "Velachery, Chennai", items: hours([["Every day", "8:00 am – 9:00 pm"]]) }),
      S("cta_banner", { heading: "Something broken? We'll fix it today.", body: "Call or WhatsApp us now.", ctaLabel: "WhatsApp us", ctaUrl: "https://wa.me/919876543210", contactButtonLabel: "Call now", contactButtonUrl: "tel:+919876543210" }),
    ],
  },
];
