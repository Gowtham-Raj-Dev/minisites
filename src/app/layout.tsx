import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import RouteScrollReset from "@/components/RouteScrollReset";
import { AdRoute } from "@/components/ad-route";
import { BRAND } from "@/lib/constants";
import { ADSENSE_CLIENT, GA_MEASUREMENT_ID } from "@/lib/adsense";
import Script from "next/script";
import { KEYWORDS, OG_IMAGE, SITE_JSON_LD } from "@/lib/seo";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { ADMAVEN_SCRIPT } from "@/lib/admaven";

const RESERVED_BOOT_SLUGS = [
  "",
  "about",
  "blog",
  "community",
  "contact",
  "dashboard",
  "demo",
  "login",
  "privacy",
  "terms",
  "u",
  "websites",
  "showcase",
  "templates",
  "designs",
  "help",
  "404",
  ...LANDING_PAGES.map((p) => p.slug),
];

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

// Display face for headings and studio titles.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: BRAND.seoTitle,
    template: `%s · ${BRAND.name} by CodeLove`,
  },
  description: BRAND.description,
  applicationName: BRAND.name,
  category: "technology",
  keywords: KEYWORDS,
  authors: [{ name: BRAND.founder, url: BRAND.founderUrl }],
  creator: BRAND.founder,
  publisher: BRAND.developedBy,
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
    title: BRAND.seoTitle,
    description: BRAND.description,
    url: BRAND.url,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.seoTitle,
    description: BRAND.description,
    creator: "@codelove_in",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${jakartaSans.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} h-full antialiased overflow-x-clip`}
    >
      <head>
        {/* First thing in <head>: apply the saved/system colour mode before anything can paint, so a
            refresh in dark mode never flashes white. It keeps watching <html>: if a hydration error ever
            makes React re-render the whole document, React wipes class "dark" and color-scheme, and the
            observer puts them back before paint. window.__msMode is the chosen mode (ThemeProvider updates it).
            If an account was signed in on the last visit (localStorage minisites:me, written by
            lib/auth-context.tsx) it adds class ms-in, which hides "Log in / Start free" until Firebase
            answers (globals.css). On a site link (/<name> or /u/<name>) opened before, it paints <html>
            in that site's saved background (window.__msPbg, see u/[username]/client-page.tsx). */}
        <script suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k='minisites:color-mode';var m=localStorage.getItem(k);if(m!=='light'&&m!=='dark'){m=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var e=document.documentElement;window.__msMode=m;try{window.__msIn=!!localStorage.getItem('minisites:me');}catch(z){}try{var q=location.pathname.replace(/^\\/+|\\/+$/g,'').split('/');var s=q[0]==='u'?q[1]:q[0];if(s&&q.length<=(q[0]==='u'?2:1)){var c0=localStorage.getItem('minisites:pbg:'+decodeURIComponent(s).toLowerCase());if(c0)window.__msPbg=c0;}}catch(y){}var a=function(){var w=window.__msMode,d=w==='dark',i=!!window.__msIn,c=window.__msPbg;if(e.classList.contains('ms-in')!==i)e.classList.toggle('ms-in',i);if(c){if(e.style.getPropertyValue('--ms-pbg')!==c)e.style.setProperty('--ms-pbg',c);if(!e.classList.contains('ms-pbg'))e.classList.add('ms-pbg');}if(e.classList.contains('dark')!==d)e.classList.toggle('dark',d);if(e.style.colorScheme!==w)e.style.colorScheme=w;};a();new MutationObserver(a).observe(e,{attributes:true,attributeFilter:['class','style']});var r=${JSON.stringify(RESERVED_BOOT_SLUGS)};var p=location.pathname.replace(/^\\/+|\\/+$/g,'').split('/')[0];if(location.pathname.indexOf('/u/')===0||(p&&r.indexOf(p)===-1&&p.indexOf('.')===-1&&location.pathname.indexOf('/_next')!==0)){e.classList.add('route-profile');}}catch(e){}})();`,
          }}
        />        <link rel="sitemap" type="application/xml" href="https://minisites.codelove.in/sitemap.xml" />
        {/* A ternary, not `&&`: an empty ID would otherwise render "" into
            <head>, which breaks hydration and drops the stylesheet. */}
        {ADSENSE_CLIENT ? (
          <>
            <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
              crossOrigin="anonymous"
            />
          </>
        ) : null}
        {/* CodeLove Analytics (admin.codelove.in). async, not defer: React treats <script async src> as a resource and
            skips it during hydration; a defer script gets compared with the script AdSense inserts into <head>. */}
        <script async src="https://admin.codelove.in/t.js" />
        {/* AdMaven Floater: switch it on or off in src/lib/admaven.ts */}
        {ADMAVEN_SCRIPT ? <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ADMAVEN_SCRIPT }} /> : null}
      </head>
      <body className="min-h-full overflow-x-clip" suppressHydrationWarning>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <Providers>
          <RouteScrollReset />
          <AdRoute />
          {children}
        </Providers>
        {/* Google Analytics — only once a measurement ID is set in src/lib/adsense.ts */}
        {GA_MEASUREMENT_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
