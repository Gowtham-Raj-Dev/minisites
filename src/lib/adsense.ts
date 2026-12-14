/**
 * Ads & analytics settings for minisites.codelove.in.
 */

// Off while this site runs AdMaven (lib/admaven.ts), the same as LinkinBio and Video Maker, so nothing here counts against
// codelove.in's AdSense review. To go back, switch AdMaven off first, then put "ca-pub-1282068947061740" here.
export const ADSENSE_CLIENT: string = "";

export const GA_MEASUREMENT_ID: string = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
  ? ""
  : "G-9PRVE15FE1";
