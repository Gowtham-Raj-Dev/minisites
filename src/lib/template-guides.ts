import type { TemplateCategory } from "./themes";

/**
 * Written guidance shown on every /templates/<id> page, per category: who the template suits,
 * what to put on that kind of website, practical tips and questions people ask. Together with
 * each template's own sample content it gives the page real text in the HTML (not only the
 * zoomed live preview, which is drawn in the browser), so the template pages are useful on
 * their own and not near-copies of each other.
 */
export interface TemplateGuide {
  /** "a café or restaurant" — used in sentences. */
  noun: string;
  who: string[];
  /** Section name → what to write in it. */
  include: [string, string][];
  tips: string[];
  faqs: [string, string][];
  /** Keyword landing page that fits this category. */
  landing: { slug: string; label: string };
  /** Blog posts that help with this kind of site. */
  blog: string[];
}

const SHARED_FAQ: [string, string][] = [
  [
    "Is this template free?",
    "Yes. Every MiniSites template is free to use, with no trial period and no card. Your site is published at minisites.codelove.in/yourname as soon as you save it.",
  ],
  [
    "Can I change the colours, fonts and photos?",
    "Yes. The sample text and photos are only a starting point. You can change every word, swap in your own photos (up to 20 per account, JPG or WebP under 20 KB each), and pick other colours and fonts in the builder.",
  ],
  [
    "Will my site show up on Google?",
    "It can. A site is listed in our sitemap once it has at least about 150 characters of your own text (not the sample text) and 'Hide from Google search' is off in Settings. The Google & SEO tab lets you set your own page title, description and Search Console verification.",
  ],
];

export const TEMPLATE_GUIDES: Record<TemplateCategory, TemplateGuide> = {
  business: {
    noun: "a firm or consultant",
    who: ["Chartered accountants and tax consultants", "Law firms and legal advisors", "Agencies and consultants", "Finance, insurance and loan advisors", "Small companies that need a simple company profile"],
    include: [
      ["Hero", "One line on what you do and for whom, plus a 'Book a consultation' button."],
      ["Services", "Three to six services with a starting price or 'on request', each in one sentence."],
      ["About", "Years in practice, qualifications and the city you work in. Clients trust specifics."],
      ["Numbers", "Clients served, years, reply time. Only use numbers you can stand behind."],
      ["Reviews", "Two or three short quotes from real clients, with their business type."],
      ["Contact", "WhatsApp, email and office hours. Add an enquiry form if you want leads in one list."],
    ],
    tips: [
      "Put your registration or membership number (ICAI, Bar Council, IRDAI) in the About text: it answers the first question careful clients have.",
      "Use a real photo of your office or team instead of a stock handshake.",
      "Keep the services list short. A visitor should know in ten seconds whether you can help them.",
    ],
    faqs: [
      ["Can clients send me enquiries from the site?", "Yes. Add an Enquiry or Contact form from Forms & Entries; every entry is saved in your dashboard. You can also add a WhatsApp button."],
      ["Can I show prices for services?", "Yes. The Services section has a price line for each item. Write 'From ₹1,999/mo' or 'On request' if prices vary."],
    ],
    landing: { slug: "small-business-mini-site", label: "Small business mini website" },
    blog: ["small-business-storefront-checklist", "collect-enquiries-with-minisites-forms", "get-your-minisite-on-google"],
  },
  food: {
    noun: "a café, restaurant or bakery",
    who: ["Cafés and filter coffee shops", "Home kitchens and tiffin centres", "Restaurants and fine dining", "Bakeries and cake shops", "Juice bars, cloud kitchens and caterers"],
    include: [
      ["Hero", "Your best dish as the photo, opening hours in the badge, and 'Order on WhatsApp' as the button."],
      ["Menu", "Dishes with prices and one line each. Customers mostly open a food site to see the menu and prices."],
      ["Our story", "Who cooks, what makes the food different (fresh oil, family recipes, no colours)."],
      ["Gallery", "Five photos: the dining room, the kitchen, two dishes and the counter."],
      ["Reviews", "Short quotes from regulars or catering customers."],
      ["Contact", "Address, map link, hours, delivery area and WhatsApp number."],
    ],
    tips: [
      "Update prices on the site the same day you change the printed menu, so nobody is surprised at the counter.",
      "Photos of real plates from your kitchen beat stock food photos. Shoot near a window, without flash.",
      "Add your Google Maps link to the contact section: 'near me' searches open maps first.",
    ],
    faqs: [
      ["Can customers order on WhatsApp from the menu?", "Yes. Each menu item can have a button, and the WhatsApp link opens a chat with your number so the customer can type the order."],
      ["Can I change the menu every day?", "Yes. Edit the Menu section from your phone and save; the live site updates immediately."],
    ],
    landing: { slug: "whatsapp-store-website", label: "WhatsApp store website" },
    blog: ["small-business-storefront-checklist", "photos-for-your-mini-website-size-and-format", "how-to-launch-a-small-website-in-10-minutes"],
  },
  shop: {
    noun: "a shop or online store",
    who: ["Saree, clothing and boutique shops", "Sneaker and streetwear drops", "Handmade and craft sellers", "Gadget and electronics stores", "Organic and grocery shops"],
    include: [
      ["Hero", "Your newest collection or offer, with a 'Shop the collection' button."],
      ["Products", "Each product with a clear photo, price in ₹ and one honest line (material, size, use)."],
      ["About", "Where the products come from and why people should buy from you."],
      ["Gallery", "The shop, the packing table, a customer wearing or using the product."],
      ["Reviews", "Quotes that mention delivery and quality, the two things online buyers worry about."],
      ["Contact", "WhatsApp for orders, shipping areas and return or exchange rules."],
    ],
    tips: [
      "Write shipping time and charges near the products, not only in the contact section.",
      "Keep product photos the same shape (all square or all portrait) so the grid looks tidy.",
      "Say plainly how payment works: UPI, cash on delivery or a payment link.",
    ],
    faqs: [
      ["Does MiniSites take payments?", "No. MiniSites shows your products and sends buyers to WhatsApp, a payment link or your own store link. You collect the payment the way you already do."],
      ["How many products can I show?", "The Products section holds as many items as you add, but photos are limited to 20 per account, so keep your best sellers on the site and share the full list on WhatsApp."],
    ],
    landing: { slug: "product-catalog-website", label: "Product catalog website" },
    blog: ["small-business-storefront-checklist", "photos-for-your-mini-website-size-and-format", "why-separate-mobile-and-desktop-layouts-matter"],
  },
  creative: {
    noun: "a photographer, designer or artist",
    who: ["Photographers and videographers", "Graphic and UI designers", "Painters and illustrators", "Filmmakers and editors", "Musicians and bands"],
    include: [
      ["Hero", "One strong piece of work, your name and what you shoot, design or make."],
      ["Work / gallery", "Your best 8–12 pieces only. A tight selection looks more confident than everything you ever made."],
      ["About", "Your style, the kind of clients you work with, and where you are based."],
      ["Services or packages", "Shoot packages, design rates or commission prices, if you share them."],
      ["Reviews", "Quotes from clients, couples or brands you worked with."],
      ["Contact", "Booking link, WhatsApp and email, plus how far in advance people should book."],
    ],
    tips: [
      "Lead with the kind of work you want more of, not the kind you get most often.",
      "Compress photos to WebP before uploading; MiniSites keeps each photo under 20 KB so the gallery loads fast on mobile data.",
      "Link your Instagram or Behance for the full archive and keep the site for the best work.",
    ],
    faqs: [
      ["Will my photos lose quality?", "Photos are stored small (under 20 KB) so pages load fast. Use the site for a curated preview and link to a full-resolution gallery for clients."],
      ["Can I add a video reel?", "Yes. Add a Video section with a YouTube link to show a reel or a short film."],
    ],
    landing: { slug: "photography-gallery-site", label: "Photography & art mini website" },
    blog: ["designing-a-clean-portfolio-website", "photos-for-your-mini-website-size-and-format", "custom-theme-studio-color-and-typography"],
  },
  personal: {
    noun: "a personal résumé or portfolio",
    who: ["Students and freshers looking for a job", "Developers and engineers", "Writers and content creators", "Freelancers who want one link for everything", "Anyone who wants a simple personal page"],
    include: [
      ["Hero", "Your name, your role in a few words and one button (Download CV or Hire me)."],
      ["About", "Two or three sentences: what you do, what you are good at, what you want next."],
      ["Projects or work", "Three to five projects with a one-line result each and a link."],
      ["Skills and numbers", "Years of experience, projects shipped, tools you know well."],
      ["Recommendations", "Short quotes from a manager, teacher or client."],
      ["Contact", "Email, LinkedIn and GitHub or your writing links."],
    ],
    tips: [
      "Write projects as results ('cut page load from 6 s to 2 s'), not as duties.",
      "Use the same photo you use on LinkedIn so recruiters know they found the right person.",
      "Put the page link in your email signature and résumé header.",
    ],
    faqs: [
      ["Can I use this as my online résumé?", "Yes. Many people share minisites.codelove.in/theirname in job applications instead of a PDF, and keep a downloadable CV link on the page."],
      ["Can I hide the page from Google?", "Yes. Turn on 'Hide from Google search' in Settings if you only want people with the link to see it."],
    ],
    landing: { slug: "portfolio-mini-website", label: "Portfolio mini website" },
    blog: ["designing-a-clean-portfolio-website", "how-to-launch-a-small-website-in-10-minutes", "get-your-minisite-on-google"],
  },
  beauty: {
    noun: "a salon, spa, gym or clinic",
    who: ["Beauty salons and bridal makeup artists", "Spas and wellness centres", "Gyms and fitness coaches", "Yoga teachers and studios", "Clinics and dentists"],
    include: [
      ["Hero", "A calm photo of your space and a 'Book an appointment' button."],
      ["Services and prices", "Each service with duration and price; bundles and packages if you offer them."],
      ["About", "Your training, certifications and how you keep things clean and safe."],
      ["Gallery", "Before/after work (with permission), the studio and the team."],
      ["Reviews", "Quotes that mention how the client felt and the result."],
      ["Contact", "Booking link or WhatsApp, timings, address and parking."],
    ],
    tips: [
      "Show prices. People who cannot see a price usually leave instead of asking.",
      "For clinics, list the doctor's qualifications and registration number, and avoid promising results.",
      "Add an Appointment form so booking requests arrive in your dashboard with name, date and service.",
    ],
    faqs: [
      ["Can people book appointments from the site?", "Yes. Use the ready Appointment form in Forms & Entries, or link your existing booking tool or WhatsApp."],
      ["Can I show my working hours?", "Yes. Add a Map & Hours section with your address, map link and opening times."],
    ],
    landing: { slug: "small-business-mini-site", label: "Small business mini website" },
    blog: ["small-business-storefront-checklist", "collect-enquiries-with-minisites-forms", "custom-theme-studio-color-and-typography"],
  },
  events: {
    noun: "a wedding or event",
    who: ["Wedding invitations and couples", "Birthday and anniversary parties", "Conferences and meetups", "Concerts and club nights", "Community and temple festivals"],
    include: [
      ["Hero", "Names or event title, date and a countdown or 'RSVP' button."],
      ["Story or about", "How the couple met, or why the event is happening and who it is for."],
      ["Schedule", "Each ceremony or session with time and place."],
      ["Gallery", "Pre-wedding photos, last year's event or the venue."],
      ["Wishes", "Messages from family and friends, or quotes from past attendees."],
      ["RSVP and directions", "WhatsApp RSVP, map link, parking and dress code."],
    ],
    tips: [
      "Write timings in the local format guests use (for example 'Muhurtham 9.15 am – 10.30 am').",
      "Share the link in your WhatsApp invitation so guests always have the latest venue and time.",
      "Turn on 'Hide from Google search' if the event is private.",
    ],
    faqs: [
      ["Can guests RSVP?", "Yes. Add an RSVP button linked to WhatsApp, or a form so replies are collected in one list."],
      ["Can I make the invitation private?", "Yes. Switch on 'Hide from Google search' in Settings; only people with the link will find it."],
    ],
    landing: { slug: "free-mini-website-builder", label: "Free mini website builder" },
    blog: ["how-to-launch-a-small-website-in-10-minutes", "why-separate-mobile-and-desktop-layouts-matter", "photos-for-your-mini-website-size-and-format"],
  },
  tech: {
    noun: "a startup, SaaS or app",
    who: ["SaaS products and side projects", "Mobile app launches", "Early-stage startups", "Developer tools and open-source projects", "Waitlists before launch"],
    include: [
      ["Hero", "The problem you solve in one line and a 'Get started' or 'Join the waitlist' button."],
      ["Features", "Three to six features written as benefits."],
      ["Pricing", "Plans with what each includes. Be clear about the free tier."],
      ["Screenshots", "Real screens of the product on desktop and phone."],
      ["Social proof", "Users, uptime, a quote from an early customer."],
      ["Contact", "Support email, docs link and social accounts."],
    ],
    tips: [
      "Use real screenshots, not mock-ups, so visitors see the product they will get.",
      "One call to action per screen is enough; too many buttons split attention.",
      "Add an FAQ section for the three questions your support inbox gets most.",
    ],
    faqs: [
      ["Can I collect waitlist sign-ups?", "Yes. Add a form with an email field; sign-ups are saved under Forms & Entries in your dashboard."],
      ["Can I add my own code?", "Yes. The code studio has HTML + CSS, Single File, Tailwind, React and Markdown modes if you want full control."],
    ],
    landing: { slug: "free-mini-website-builder", label: "Free mini website builder" },
    blog: ["why-separate-mobile-and-desktop-layouts-matter", "custom-theme-studio-color-and-typography", "get-your-minisite-on-google"],
  },
  education: {
    noun: "a tutor, coaching centre or school",
    who: ["Home tutors and online teachers", "Coaching and tuition centres", "Play schools and kids' classes", "Music, dance and art classes", "Course creators"],
    include: [
      ["Hero", "Subject, age group and mode (online or at the centre), with an 'Enquire now' button."],
      ["Courses or batches", "Each course with timings, duration and fee."],
      ["About the teacher", "Qualifications, years teaching and results students got."],
      ["Gallery", "Classroom, activities and certificates."],
      ["Reviews", "Quotes from parents and students."],
      ["Contact", "Location, WhatsApp, demo-class booking."],
    ],
    tips: [
      "Parents decide on trust: put your qualifications and real results near the top.",
      "List batch timings clearly; it is the most-asked question.",
      "Offer a free demo class through an Enquiry form so you get the parent's number and preferred time.",
    ],
    faqs: [
      ["Can parents enquire for a demo class?", "Yes. Add an Enquiry form with name, phone, class and preferred time; entries appear in your dashboard."],
      ["Can I show fees?", "Yes. The courses section has a price line for each course or batch."],
    ],
    landing: { slug: "freelancer-one-page-site", label: "Freelancer & coach one-page website" },
    blog: ["collect-enquiries-with-minisites-forms", "how-to-launch-a-small-website-in-10-minutes", "small-business-storefront-checklist"],
  },
  local: {
    noun: "a local service business",
    who: ["Electricians, plumbers and home services", "Real estate agents and builders", "Travel agents and tour operators", "Garages and car services", "Pet care, NGOs and homestays"],
    include: [
      ["Hero", "Your service, your area and a 'Call' or 'WhatsApp' button."],
      ["Services", "Each job with a starting price and how fast you can come."],
      ["About", "Years of work, licences and the areas you cover."],
      ["Gallery", "Real jobs you finished, your vehicle or shop, the team."],
      ["Reviews", "Quotes that mention punctuality and fair price."],
      ["Contact", "Phone, WhatsApp, service area and working hours."],
    ],
    tips: [
      "Name the localities you serve in plain text; people search with their area name.",
      "Add the same phone number you use on your Google Business Profile.",
      "Show a starting price; 'from ₹499 visit charge' gets more calls than no price at all.",
    ],
    faqs: [
      ["Can customers call me straight from the site?", "Yes. Add call and WhatsApp buttons; on a phone they open the dialler or chat directly."],
      ["Can I show my service area on a map?", "Yes. The Map & Hours section takes your address and map link."],
    ],
    landing: { slug: "mini-website-builder-india", label: "Mini website builder India" },
    blog: ["small-business-storefront-checklist", "get-your-minisite-on-google", "collect-enquiries-with-minisites-forms"],
  },
};

export function guideFaqs(category: TemplateCategory, templateName: string): [string, string][] {
  const g = TEMPLATE_GUIDES[category];
  return [
    [`Who is the ${templateName} template for?`, `${templateName} is made for ${g.noun}: ${g.who.slice(0, 3).join(", ").toLowerCase()} and similar.`],
    ...g.faqs,
    ...SHARED_FAQ,
  ];
}
