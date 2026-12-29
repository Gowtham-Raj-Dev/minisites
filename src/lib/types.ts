export interface CustomThemeConfig {
  enabled: boolean;
  layout: "center" | "cover" | "card";
  bgType: "solid" | "gradient";
  bgColor: string;
  bgGradientTo: string;
  bgAngle: number;
  pattern: "none" | "dots" | "grid";
  coverColor: string;
  coverGradientTo: string;
  cardBg: string;
  cardOpacity: number;
  textColor: string;
  mutedColor: string;
  buttonBg: string;
  buttonText: string;
  buttonBorder: string;
  buttonShadow: "none" | "soft" | "glow" | "hard";
  iconBg: string;
  accentColor: string;
}

export type SectionType =
  | "words"
  | "products"
  | "gallery"
  | "hero_banner"
  | "stats"
  | "testimonials"
  | "faq"
  | "cta_contact"
  // website-builder blocks
  | "links"
  | "features"
  | "image_text"
  | "pricing"
  | "team"
  | "steps"
  | "logos"
  | "location"
  | "video"
  | "cta_banner"
  | "columns"
  | "quote"
  | "enquiry"
  | "form"
  | "code";

/** One row of a list block (features, plans, team, steps, logos, hours, columns). */
export interface BlockItem {
  id: string;
  title: string;
  text?: string;
  icon?: string;
  image?: string;
  /** price, time, number… */
  value?: string;
  /** role, period, small label… */
  meta?: string;
  url?: string;
  cta?: string;
  highlight?: boolean;
}

/** Background of a single section. */
export type SectionTone = "default" | "soft" | "tint";

export interface ProductCardItem {
  id: string;
  name: string;
  price: string;
  badge?: string;
  image?: string;
  description?: string;
  url: string;
  ctaLabel?: string;
}

export interface GalleryImageItem {
  id: string;
  url: string;
  caption?: string;
}

export interface StatHighlightItem {
  id: string;
  value: string;
  label: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role?: string;
}

export interface FaqRowItem {
  id: string;
  question: string;
  answer: string;
}

export interface MiniSiteSection {
  id: string;
  type: SectionType;
  title: string;
  subtitle?: string;
  enabled: boolean;
  /** Layout chosen in the builder ("auto" = the template decides). */
  layout?: string;
  tone?: SectionTone;
  /** Generic list for builder blocks. */
  items?: BlockItem[];
  // location
  address?: string;
  phone?: string;
  mapQuery?: string;
  // video
  videoUrl?: string;
  // form (a form made in Dashboard → Forms)
  formId?: string;
  // custom code (runs in a sandboxed frame)
  html?: string;
  css?: string;
  js?: string;
  // words
  heading?: string;
  body?: string;
  quote?: string;
  badge?: string;
  align?: "left" | "center";
  // products
  products?: ProductCardItem[];
  productCols?: 1 | 2 | 3;
  // gallery
  images?: GalleryImageItem[];
  galleryAspect?: "square" | "landscape" | "portrait";
  // hero_banner
  bannerImage?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  // stats
  stats?: StatHighlightItem[];
  // testimonials
  testimonials?: TestimonialItem[];
  // faq
  faqs?: FaqRowItem[];
  // cta_contact
  contactEmail?: string;
  contactWhatsapp?: string;
  contactButtonLabel?: string;
  contactButtonUrl?: string;
}

export interface ProfileData {
  avatar: string; // data URL or remote URL
  displayName: string;
  username: string;
  bio: string;
  location: string;
  website: string;
  customBg?: string;
  customColor?: string;
  fontFamily?: string;
  backgroundStyle?: "solid" | "bubbles" | "dots" | "waves";
  bgOpacity?: number;
  bgBlur?: number;
  bgPosition?: string;
  uploadedBgImages?: string[];
  buttonShape?: "pill" | "rounded" | "square";
  buttonStyle?: "default" | "solid" | "glass" | "outline";
  avatarShape?: "circle" | "rounded";
  mobileLayout?:
    | "stack"
    | "compact"
    | "cards"
    | "banner"
    | "pills"
    | "split-avatar"
    | "list-minimal"
    | "showcase"
    | "floating-card"
    | "zig-zag"
    | "icon-strip"
    | "bold-brutal";
  desktopLayout?:
    | "split"
    | "bento"
    | "sidebar"
    | "magazine"
    | "centered"
    | "floating-split"
    | "top-bar"
    | "three-col"
    | "spotlight-desktop"
    | "minimal-dir"
    | "right-split"
    | "wide-cards";
  cardColumns?: 1 | 2;
  accentColor?: string;
  customTheme?: CustomThemeConfig;
  sectionsOrder?: "after_links" | "before_links";
  /** "folder": a website uploaded as a folder of pages (folderSite). */
  buildMode?: "template" | "custom" | "folder";
  /** Connect AI is on: pages the AI writes show on the website at once. */
  aiDirect?: boolean;
  folderSite?: FolderSite;
  customFormat?: CustomCodeFormat;
  customHtml?: string;
  customCss?: string;
  customJs?: string;
  /** Saved code of the modes that are not live, each on its own. */
  customDrafts?: Partial<Record<CustomCodeFormat, CustomCodeFiles>>;
  /** Mode open in the code studio; visitors always see customFormat. */
  customEditing?: CustomCodeFormat;
}

/** A website uploaded as a folder. Its files are kept apart, in siteFiles (see lib/folder-store.ts). */
export interface FolderSite {
  owner: string;
  /** The two copies online: the one shown and the one the next version is written to. */
  slot: "a" | "b";
  /** Changes with the content. */
  v: string;
  parts: number;
  bytes: number;
  name: string;
  home: string;
  pages: { path: string; title: string }[];
  /** Start of the home page's words, for the "is this a real site" check. */
  text: string;
  at: string;
  /** When the AI (MCP) last wrote the pages this version has. */
  aiAt?: string;
}

export interface CustomCodeFiles {
  html: string;
  css: string;
  js: string;
}

export type CustomCodeFormat = "auto" | "single" | "tailwind" | "react" | "markdown";

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  icon: string;
  animation?: "none" | "pulse" | "bounce" | "wobble";
  type?: "link" | "header";
}

export type SocialPlatform =
  | "instagram"
  | "youtube"
  | "whatsapp"
  | "telegram"
  | "facebook"
  | "linkedin"
  | "github"
  | "threads"
  | "tiktok"
  | "x";

export type SocialLinks = Partial<Record<SocialPlatform, string>>;

export interface UserSettings {
  showPrivacyBadge: boolean;
  showSocialIcons: boolean;
  openLinksInNewTab: boolean;
  showCodeLoveFloater?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  /** Keep the site out of Google and other search engines (noindex, not in the sitemap). */
  hideFromSearch?: boolean;
  /** Small square icon for the browser tab (a PNG / WebP / SVG / ICO data URL). */
  favicon?: string;
  /** Google Search Console "HTML tag" code (content of google-site-verification). */
  googleVerification?: string;
  /** Bing Webmaster Tools code (content of msvalidate.01). */
  bingVerification?: string;
  /** Owner's own Google Analytics 4 measurement ID (G-XXXXXXX). */
  gaId?: string;
}

/** The full bag of data stored per authenticated user. */
export interface AppData {
  profile: ProfileData;
  links: LinkItem[];
  sections?: MiniSiteSection[];
  socials: SocialLinks;
  themeId: string;
  settings: UserSettings;
  updatedAt: string;
}
