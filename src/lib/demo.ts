import type { AppData } from "./types";

/** Sample mini website powering the public demo link. */
export const DEMO_USERNAME = "demo";

export const DEMO_DATA: AppData = {
  profile: {
    avatar: "",
    displayName: "Gowtham Studio",
    username: "demo",
    bio: "Full-stack maker, designer & creator. Building digital products, stores & mini websites for modern brands.",
    location: "Chennai, India",
    website: "codelove.in",
    sectionsOrder: "after_links",
  },
  links: [
    { id: "d1", title: "Launch Your Own MiniSite", url: "https://minisites.codelove.in", icon: "Globe" },
    { id: "d2", title: "Explore 3D & Web Tools", url: "https://codelove.in", icon: "Briefcase" },
    { id: "d3", title: "Chat on WhatsApp", url: "https://wa.me/919876543210", icon: "WhatsApp" },
    { id: "d4", title: "Watch Studio Reel", url: "https://youtube.com", icon: "Video" },
  ],
  sections: [
    {
      id: "sec-stats",
      type: "stats",
      title: "Studio Snapshot",
      enabled: true,
      stats: [
        { id: "st1", value: "15+", label: "Live Products" },
        { id: "st2", value: "30+", label: "Site Themes" },
        { id: "st3", value: "₹0", label: "Forever Free" },
      ],
    },
    {
      id: "sec-words",
      type: "words",
      title: "About Our Work",
      enabled: true,
      badge: "Story",
      heading: "Simple websites that load fast everywhere",
      body: "Instead of wrestling with bulky templates or monthly hosting fees, launch your own mini website in minutes. Add your story, showcase products with pricing, publish photo galleries, and connect all your social links in one clean URL.",
      quote: "One custom link (`minisites.codelove.in/yourname`) that works like a complete storefront and portfolio.",
      align: "left",
    },
    {
      id: "sec-products",
      type: "products",
      title: "Featured Products",
      subtitle: "Digital templates & services available now",
      enabled: true,
      productCols: 2,
      products: [
        {
          id: "p1",
          name: "Creator Brand Kit",
          price: "₹499",
          badge: "Popular",
          image: "/designs/img/desk-neon.webp",
          description: "Complete social banner, avatar frames & typography kit.",
          url: "https://codelove.in",
          ctaLabel: "Get Kit",
        },
        {
          id: "p2",
          name: "1-on-1 Website Setup",
          price: "₹1,499",
          badge: "Service",
          image: "/designs/img/desk-plant.webp",
          description: "Custom mini website, products grid & analytics setup.",
          url: "https://wa.me/919876543210",
          ctaLabel: "Book Now",
        },
      ],
    },
    {
      id: "sec-gallery",
      type: "gallery",
      title: "Visual Showcase",
      subtitle: "Recent snapshots & creative highlights",
      enabled: true,
      galleryAspect: "landscape",
      images: [
        { id: "g1", url: "/designs/img/cowork-loft.webp", caption: "Where the work happens" },
        { id: "g2", url: "/designs/img/code-colour.webp", caption: "Code for every site" },
        { id: "g3", url: "/designs/img/latte-art.webp", caption: "Fuelled by coffee" },
      ],
    },
    {
      id: "sec-contact",
      type: "cta_contact",
      title: "Work With Me",
      enabled: true,
      heading: "Ready to collaborate or launch?",
      body: "Reach out directly on WhatsApp or email — replies usually within a few hours.",
      contactEmail: "support@codelove.in",
      contactWhatsapp: "https://wa.me/919876543210",
      contactButtonLabel: "Visit Main Hub",
      contactButtonUrl: "https://codelove.in",
    },
  ],
  socials: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    whatsapp: "https://wa.me/919876543210",
    github: "https://github.com",
  },
  themeId: "creator",
  settings: {
    showPrivacyBadge: true,
    showSocialIcons: true,
    openLinksInNewTab: true,
  },
  updatedAt: new Date().toISOString(),
};
