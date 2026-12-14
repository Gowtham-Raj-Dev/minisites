import type { Metadata } from "next";
import { Suspense } from "react";
import { Check, Globe, Layers, Loader2, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { BRAND } from "@/lib/constants";
import { DESIGNS } from "@/lib/designs";
import { THEMES } from "@/lib/themes";
import { LoginContent } from "./login-content";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in or create your free MiniSites account with Google or email to launch your small website.",
  robots: { index: false, follow: false },
};

const PERKS = [
  "8 modular blocks: Store, Gallery, Story, Reviews & FAQs",
  `${THEMES.length + DESIGNS.length} full website templates that fit phone & desktop`,
  "Live visit & product click analytics synced to cloud",
  "Free forever at minisites.codelove.in/yourname",
];

export default function LoginPage() {
  return (
    <section className="relative overflow-hidden py-10 sm:py-16">
      <div className="aurora-bg" />
      <Container className="relative">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl lg:min-h-[640px] lg:grid-cols-[1.05fr_1fr]">
          {/* Studio Showcase Panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-black p-6 text-white sm:p-8 lg:p-10">
            <div className="relative flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {BRAND.tagline}
              </span>
            </div>

            {/* Miniature Browser Site Graphic */}
            <div className="relative my-6 hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-4 shadow-2xl sm:block">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-0.5 font-mono text-[11px] text-zinc-300">
                  <Globe className="h-3 w-3 text-primary" />
                  minisites.codelove.in/yourname
                </span>
                <Layers className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                <div className="col-span-2 rounded-xl border border-primary/30 bg-primary/15 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                    Store &amp; Story
                  </p>
                  <p className="mt-1 text-xs font-bold text-white">Handcrafted Small Site</p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3">
                  <p className="text-[10px] text-zinc-400">Views</p>
                  <p className="font-display mt-1 text-sm font-bold text-primary">3.8K</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <h2 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-[34px]">
                Build your small website,
                <br />
                ready for every screen.
              </h2>
              <ul className="mt-5 hidden space-y-2.5 lg:block">
                {PERKS.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 ring-1 ring-primary/40">
                      <Check className="h-3 w-3 text-primary" />
                    </span>
                    <span className="text-zinc-200">{perk}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 hidden text-xs text-zinc-500 lg:block">
                Built by {BRAND.developedBy} · Founder {BRAND.founder}
              </p>
            </div>
          </div>

          {/* Form panel */}
          <div className="flex items-center p-6 sm:p-10">
            <div className="mx-auto w-full max-w-sm">
              <Suspense
                fallback={
                  <div className="flex justify-center py-16">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                }
              >
                <LoginContent />
              </Suspense>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
