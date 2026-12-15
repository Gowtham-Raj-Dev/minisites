import { LANDING_PAGES } from "./landing-pages";

/**
 * AdMaven ads for minisites.codelove.in (account 907803). Only the Floater runs here; the user does not want the popunder.
 * These zone ids belong to this site only; every other CodeLove site has its own pair.
 *
 * `enabled` switches both on or off. `pop.on` / `floater.on` switch just one of them.
 * The script goes in <head> (app/layout) and loads the ad once the page has finished loading:
 * - only on MiniSites' own pages (AD_PAGES), the dashboard included. Users' published sites (/gowthamraj, /u/...), the demo
 *   and login never show one, also when the visitor gets there by a link inside the app (components/ad-route.tsx)
 * - not inside another site's frame, and not with ?ads=off
 * - the Floater sits at the bottom of the screen on phones and computers (AdMaven's default is the top right)
 */
export const ADMAVEN: { enabled: boolean; pop: { on: boolean; zone: string }; floater: { on: boolean; zone: string } } = {
  enabled: true,
  pop: { on: false, zone: "1740450" },
  floater: { on: true, zone: "1740451" },
};

/** First part of the address of every page that may show an ad. Anything else counts as a user's site. */
const AD_PAGES = ["", "about", "blog", "community", "contact", "dashboard", "features", "privacy", "showcase", "templates", "terms", "websites", ...LANDING_PAGES.map((p) => p.slug)];

const zones = ADMAVEN.enabled ? [ADMAVEN.pop, ADMAVEN.floater].filter((z) => z.on).map((z) => z.zone) : [];

/** Moves the Floater from the top to the bottom of the screen, and hides it on pages without ads.
 *  AdMaven sets display with !important on the frame itself, so it is clipped away instead of display:none. */
const FLOATER_CSS =
  'html>iframe[style*="position: fixed"][style*="Top;"]{translate:0 calc(100vh - 100% - 30px);translate:0 calc(100dvh - 100% - 30px)}' +
  'html.no-ads>iframe[style*="position: fixed"]{clip-path:inset(100%)!important;opacity:0!important;pointer-events:none!important}';

/** Inline script for <head>; empty while ads are off. It leaves `__adSync`, called again after each in-app page change. */
export const ADMAVEN_SCRIPT = zones.length
  ? `(function(){var d=document,done=false,pages=${JSON.stringify(AD_PAGES)};function sync(){var own=pages.indexOf(location.pathname.split("/")[1].toLowerCase())>-1;d.documentElement.classList.toggle("no-ads",!own);if(!own||done||d.readyState!=="complete"||window.top!==window.self||/[?&]ads=off/.test(location.search))return;done=true;var c=d.createElement("style");c.textContent=${JSON.stringify(FLOATER_CSS)};d.head.appendChild(c);${JSON.stringify(zones)}.forEach(function(z){var s=d.createElement("script");s.async=true;s.setAttribute("data-cfasync","false");s.src="https://d7oc8z3lu6svo.cloudfront.net/?lzcod="+z;d.head.appendChild(s);});}window.__adSync=sync;sync();if(d.readyState!=="complete")window.addEventListener("load",sync,{once:true});})();`
  : "";
