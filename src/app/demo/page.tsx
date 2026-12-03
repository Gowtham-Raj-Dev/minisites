import type { Metadata } from "next";
import { PublicProfileClient } from "../u/[username]/client-page";
import { DEMO_USERNAME } from "@/lib/demo";

export const metadata: Metadata = {
  title: "Live Demo MiniSite",
  robots: { index: false, follow: true },
};

export default function DemoMiniSitePage() {
  return <PublicProfileClient username={DEMO_USERNAME} />;
}
