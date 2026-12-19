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
      "Step-by-step guide to structuring a modern micro-website with a clear headline, product cards, social proof and a design that fits phones and laptops.",
    date: "2026-10-18",
    readingTime: "4 min read",
    category: "Guide",
    content: [
      "You don't need weeks of wireframing or expensive SaaS subscriptions just to establish a trustworthy web presence. Most small brands, solo developers and local businesses get better results from a focused one-page small website than from a slow multi-page template.",
      "## Start with a crystal-clear first fold",
      "Visitors should understand who you are, what you offer, and who you help within three seconds. Combine a short brand headline with your location or availability badge and one primary CTA button.",
      "## Replace plain lists with modular website blocks",
      "A real small website guides the visitor smoothly from curiosity to confidence. Add a concise Story block explaining your approach, a 2-column Products or Services Grid with clear prices, and 2–3 real testimonials.",
      "## Make sure it works on phones and laptops",
      "Visitors opening your URL from Instagram or WhatsApp browse vertically with one thumb, while laptop visitors scan across a wide screen. Every MiniSites template changes its layout by itself: wide grids on laptops, a clean single column on phones. Check both in the live preview before you share.",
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
    title: "Why Your Small Website Must Look Right on Both Phones and Laptops",
    seoTitle: "Mobile vs Desktop: Making a Small Website Fit Every Screen",
    description:
      "Most visitors open your link on a phone, but buyers often check again on a laptop. Here is how one design can feel right on both screens.",
    date: "2026-11-02",
    readingTime: "4 min read",
    category: "Design",
    content: [
      "Many lightweight page builders only design a skinny 400px phone strip and center it on huge desktop monitors with empty walls on both sides. On laptops, that immediately feels cramped and unfinished. The opposite mistake is just as common: a wide desktop page that turns into tiny text on a phone.",
      "## Laptops reward wide grids",
      "On a wide screen, visitors like to see more at once. Products in three columns, a picture beside your story and a map next to your opening hours let people compare and decide without endless scrolling.",
      "## Phones reward one clear column",
      "On phones, side-by-side columns squeeze text until it is hard to read. One column with big tap-friendly buttons, short paragraphs and photos that fill the width keeps the page easy to use with one thumb.",
      "## One design that changes by itself",
      "Every MiniSites template is built to rearrange itself for the screen it is on. You do not have to design two versions: the same sections become wide grids on laptops and a neat stack on phones.",
      "## Check both before you share",
      "In the dashboard, switch the live preview between Mobile and Desktop while you edit. On a phone, tap the Preview button to see the full page.",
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
    title: "Brand Colour, Fonts & Hero Image: Customise a Template Without Overdoing It",
    seoTitle: "Colour, Font & Hero Image Guide for Mini Websites",
    description:
      "Practical rules for picking a brand colour, a readable font and a hero image so your MiniSites template still looks designer-made.",
    date: "2026-11-18",
    readingTime: "4 min read",
    category: "Design",
    content: [
      "A template already has colours and fonts that work together. Changing a few things makes it yours; changing everything usually makes it harder to read. Follow these simple rules on the Website Templates page under Colour, font & image.",
      "## Pick one brand colour and let it lead",
      "Your brand colour is used for buttons, prices and small labels. Choose the main colour of your logo or shop board. The template picks a readable text colour for the buttons automatically, so avoid very pale colours that look washed out.",
      "## Choose a font people can read quickly",
      "Serif fonts feel classic and fit restaurants, weddings and boutiques. Clean sans-serif fonts fit services, tech and shops. If a visitor has to slow down to read your headline, pick a simpler font.",
      "## Use a real hero photo",
      "One sharp photo of your shop, food, work or face builds more trust than a stock picture. Keep it at 20 KB or less as a JPG or WebP; if it is bigger, resize and compress it first with our free image tools.",
      "## Add contrast with section backgrounds",
      "In the Website Builder, each section can use the template background, a soft grey or a light brand tint. Alternating them gently separates sections without adding clutter.",
    ],
  },
  {
    slug: "cloud-sync-and-firebase-ownership",
    title: "Your Website Data, Securely Synced Across Devices",
    seoTitle: "Cloud Sync & Data Control on MiniSites",
    description:
      "How MiniSites keeps your sections, products, photos and live analytics synchronized cleanly across your phone and laptop using Firebase.",
    date: "2026-11-26",
    readingTime: "3 min read",
    category: "Product",
    content: [
      "You should be able to tweak a product price from your phone in the morning and rearrange your website sections from a laptop in the evening, without losing work or juggling manual exports.",
      "## Owner-only writes, instant public delivery",
      "Every edit inside the MiniSites Studio validates your authenticated Google or email session via Firestore security rules, while public visitors read a fast cached view of your published website.",
      "## Photos are stored separately",
      "Each photo you upload is saved as its own small record, linked to your account. Your page only keeps a reference to it, so your site data stays light and loads fast. Only you can add or delete your photos.",
    ],
  },
  {
    slug: "photos-for-your-mini-website-size-and-format",
    title: "Photos for Your Mini Website: The 20 KB Rule, JPG vs WebP and How to Compress",
    seoTitle: "Website Photo Size Guide: 20 KB, JPG & WebP",
    description:
      "Why MiniSites asks for photos of 20 KB or less in JPG or WebP, how many photos you can use, and how to shrink a big photo in under a minute for free.",
    date: "2026-12-06",
    readingTime: "4 min read",
    category: "Guide",
    content: [
      "Most visitors open your website on a phone, often on mobile data. A page with five 3 MB photos can take many seconds to show anything, and many people leave before it loads. Small, well-compressed photos make your site feel instant.",
      "## The rules on MiniSites",
      "Each account can keep up to 20 photos. Every photo must be a JPG or WebP file of 20 KB or less. Upload them on the Photos page of your dashboard (or from any photo box in the Website Builder), and copy a photo's URL there to use it in your own code. You can reuse the same photo in many sections without using another slot, and the sample pictures are free and never counted.",
      "## Why 20 KB is enough",
      "A photo about 800 pixels wide, saved as WebP at medium quality, usually lands between 10 KB and 20 KB and still looks good on phones, where most visitors see your site. Photos straight from a phone camera are often 2–5 MB because they are much bigger than any screen needs.",
      "## JPG or WebP?",
      "Both work well for photos. WebP is usually 25–35% smaller than JPG at the same quality, so it is the better choice when you can. PNG files are meant for logos and screenshots with flat colours; for photos they are very large, which is why they are not accepted.",
      "## How to compress a photo in under a minute",
      "Open the free Image Compressor on toolkit.codelove.in, add your photo, choose WebP or JPG as the output, lower the quality until the size is 20 KB or less, and download it. Then upload the new file in MiniSites on the Photos page. The compression happens in your browser, so your photo is not uploaded anywhere.",
      "## Still above 20 KB?",
      "Big camera photos can stay large even at low quality. Make the photo smaller first with the free Image Resizer on the same site (about 800 pixels wide is plenty; try 600 for small pictures), then compress it again as WebP.",
      "## Tips for photos that sell",
      "Use natural light, keep the product or person in the centre, and crop out clutter. One honest photo of your real shop, food or work builds more trust than any stock image.",
    ],
  },
  {
    slug: "get-your-minisite-on-google",
    title: "Get Your MiniSite on Google: Favicon, SEO and Google Search Console",
    seoTitle: "Submit Your Website to Google Search Console (Free Guide)",
    description:
      "Set your favicon, Google title and description, verify your MiniSite in Google Search Console, request indexing and track visitors with Google Analytics. Step by step.",
    date: "2026-12-19",
    readingTime: "5 min read",
    category: "Guide",
    content: [
      "A website only brings customers when people can find it. MiniSites gives every site a Google & SEO page in the dashboard, where you set how your site looks in search, submit it to Google Search Console and connect your own Google Analytics. Everything is free.",
      "## 1. Give your site a face: the favicon",
      "The favicon is the small picture in the browser tab, in bookmarks and next to your site in Google results. Open Dashboard → Google & SEO and upload your logo (PNG, JPG, WebP, SVG or ICO, any size: it is cropped square and made 64 × 64 for you), use your profile picture, or make a letter icon in your brand colour with one tap.",
      "## 2. Write the title and description Google shows",
      "The title is the blue line in Google results. Keep it under 60 characters: your name, what you offer and where, for example “Meera’s Bakehouse | Custom Cakes in Coimbatore”. The description is the grey text under it. Write one or two sentences, under 160 characters, about what you offer and how to reach you. The page shows a live preview of your Google result while you type.",
      "## 3. Make sure Google is allowed to show your site",
      "Google only shows sites with real words of their own. Write a few sentences about you or your business in your sections; sample template text does not count. Also check that “Hide from Google search” is off. The checklist on the Google & SEO page tells you what is missing.",
      "## 4. Add your site to Google Search Console",
      "Google Search Console is Google’s free tool for website owners. Open search.google.com/search-console, click Add property and choose URL prefix. Paste your full site address, for example https://minisites.codelove.in/yourname. Then open Other verification methods → HTML tag and copy the whole meta tag.",
      "## 5. Paste the tag in MiniSites and click Verify",
      "In Dashboard → Google & SEO, paste the tag in step 2. MiniSites adds it to your page in its daily refresh (about 3 am India time). The next day, go back to Search Console and click Verify. Keep the tag in MiniSites afterwards: if it is removed, Google stops treating you as the owner.",
      "## 6. Ask Google to index your page",
      "In Search Console, paste your site address into the URL inspection bar at the top and click Request indexing. You do not need to submit a sitemap: every MiniSite that Google may show is already listed in minisites.codelove.in/sitemap.xml. New sites usually appear in a few days to a few weeks.",
      "## 7. Track what people search and how they visit",
      "After a few days, the Performance report in Search Console shows how many times your site appeared in Google, how many people clicked, and the exact words they searched. For visit details (cities, devices, pages, time on site), create a free Google Analytics 4 property, add a web data stream with your site address, and paste its Measurement ID (it starts with G-) in Google & SEO. Visits then show in your Analytics within a minute. Your MiniSites Overview page keeps counting views and button clicks as well.",
      "## Bonus: Bing",
      "Bing Webmaster Tools works the same way, and it can even import your site from Google Search Console. If you prefer the meta tag, paste Bing’s msvalidate.01 tag in the Bing box on the same page.",
    ],
  },
  {
    slug: "collect-enquiries-with-minisites-forms",
    title: "Collect Enquiries on Any Website with MiniSites Forms",
    seoTitle: "Free Contact Form for Any Website (No Backend Needed)",
    description:
      "Make a contact, enquiry, booking or feedback form in MiniSites, put it on your MiniSite or any other website with one line of code, and read every answer in the Entries tab.",
    date: "2026-12-19",
    readingTime: "4 min read",
    category: "Guide",
    content: [
      "A WhatsApp button is great, but many visitors prefer to leave their details and get a call back. MiniSites Forms gives you real forms that save every answer, with no server, plugin or API key to set up.",
      "## Start from a ready form",
      "Open Dashboard → Forms & Entries and pick Contact us, Product / service enquiry, Appointment booking or Feedback & review. The form is ready at once, with sensible fields, a button and a thank-you message. Or start blank and add only the fields you want.",
      "## 14 kinds of fields",
      "Short and long text, email, phone, number, dropdown, single choice, multiple choice, date, time, website link, star rating, an “I agree” tick box, and headings to split long forms into parts. Mark any field as required, place two fields side by side, and choose your brand colour. The live preview shows the form on a light and a dark website while you edit, and every change saves by itself.",
      "## Every form has its own ID",
      "Each form gets a unique ID. Every answer is saved under that ID, so even when you use five forms on three websites, you always know where an enquiry came from. The Entries tab can show all forms together or one form at a time.",
      "## Put it on your MiniSite",
      "In the Website Builder, add the section “Your form (saves entries)” and choose the form. It takes your template’s colours and fonts by itself, and you can add a heading, text, WhatsApp, email and phone beside it.",
      "## Put it on any other website",
      "Open the form’s Get code tab. The Ready form code is just two lines: a box with your form ID and our script. Paste it in plain HTML, WordPress (Custom HTML block), Blogger, Wix or Squarespace (embed code), or a React or Next.js app. Prefer your own design? The Own design tab gives plain HTML with the right input names, and the JavaScript tab shows how to send answers from your own code with MiniSitesForms.send.",
      "## Let AI fit it into your design",
      "The Ask AI to connect tab gives you a ready prompt with your form ID and every field name. Paste it into ChatGPT, Claude or Gemini, paste your website code after it, and the AI adds a form that matches your site and still sends every answer to MiniSites.",
      "## Read and answer your entries",
      "New answers show with a New badge and a count in the dashboard menu. Open one to see every answer, then reply by email, WhatsApp or a phone call in one tap. Mark entries as read, delete spam, or export everything to a CSV file for Excel or Google Sheets.",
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
