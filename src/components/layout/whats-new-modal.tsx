"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, LayoutTemplate, MessageSquare, MessageSquarePlus, MonitorSmartphone, Palette, Sparkles, Star, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WhatsNewItem {
  title: string;
  tag: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface MiniCommunityPost {
  id: string;
  name: string;
  category: string;
  message: string;
}

export const WHATS_NEW_ITEMS: WhatsNewItem[] = [
  {
    title: "Website Builder with 20 Section Blocks",
    tag: "Highlight",
    desc: "Add, drag and arrange products, pricing, team, map & hours, video, enquiry form, gallery, reviews and more. Each block has its own layouts.",
    icon: MonitorSmartphone,
  },
  {
    title: "48 Website Templates in 10 Categories",
    tag: "New",
    desc: "Complete designs for cafés, shops, salons, studios, resumes and weddings. Every template fits phones and desktops on its own.",
    icon: LayoutTemplate,
  },
  {
    title: "Starter Pages for Every Kind of Business",
    tag: "New",
    desc: "Start from a ready page with sample text, then change the words and photos to yours. Brand colour, font and hero image in one place.",
    icon: Wand2,
  },
  {
    title: "Clean Direct URLs (minisites.codelove.in/yourname)",
    tag: "Live",
    desc: "Share your short branded URL anywhere with instant QR codes and real-time click & view analytics.",
    icon: Palette,
  },
  {
    title: "Community Sync with codelove.in",
    tag: "Live",
    desc: "Post section ideas, reviews, or requests — synced across minisites.codelove.in and codelove.in/community.",
    icon: MessageSquarePlus,
  },
];

const FALLBACK_POSTS: MiniCommunityPost[] = [
  {
    id: "f1",
    name: "MiniSite Sections",
    category: "New Feature",
    message: "Products store, Photo gallery, Words story & Contact CTA sections are live now!",
  },
  {
    id: "f2",
    name: "Community Review",
    category: "Suggestion",
    message: "Tell us what new section blocks or MiniSite themes you want next!",
  },
];

const PROJECT = "codelove-analytics";
const API_KEY = process.env.NEXT_PUBLIC_COMMUNITY_FIREBASE_API_KEY || "";
const QUERY_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:runQuery?key=${API_KEY}`;

/**
 * Centered guided "What's New" popup. Has no cancel/close button — walks users
 * step-by-step through feature updates and community messages straight to /community.
 */
export function WhatsNewModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [posts, setPosts] = useState<MiniCommunityPost[]>(FALLBACK_POSTS);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    if (!API_KEY) return;
    let alive = true;
    fetch(QUERY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "community" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                { fieldFilter: { field: { fieldPath: "site" }, op: "EQUAL", value: { stringValue: "minisites.codelove.in" } } },
                { fieldFilter: { field: { fieldPath: "hidden" }, op: "EQUAL", value: { booleanValue: false } } },
              ],
            },
          },
          orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
          limit: 3,
        },
      }),
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: Array<{ document?: { name?: string; fields?: Record<string, { stringValue?: string }> } }>) => {
        if (!alive || !Array.isArray(rows)) return;
        const parsed = rows
          .map((row) => {
            const f = row.document?.fields;
            const id = row.document?.name?.split("/").pop();
            if (!f || !id || !f.message?.stringValue) return null;
            return {
              id,
              name: f.name?.stringValue || "Visitor",
              category: f.category?.stringValue || "feedback",
              message: f.message.stringValue,
            };
          })
          .filter((x): x is MiniCommunityPost => Boolean(x));
        if (parsed.length > 0) setPosts(parsed.slice(0, 3));
      })
      .catch(() => {
        /* keep fallback posts */
      });
    return () => {
      alive = false;
      document.body.style.overflow = "";
    };
  }, [open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="What's New and Community Guide"
            className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", duration: 0.28 }}
          >
            <div className="flex items-center justify-between border-b border-border bg-muted px-5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="brand-gradient flex h-7 w-7 items-center justify-center rounded-lg text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold tracking-tight">
                    {step === 0
                      ? "What's New in MiniSites"
                      : step === 1
                        ? "Community Messages & Reviews"
                        : "Share Your Feedback"}
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Step {step + 1} of 3 — Guided tour to Community
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                {step + 1} / 3
              </span>
            </div>

            <div className="p-4 sm:p-5">
              {step === 0 && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-primary/35 bg-primary/10 px-3.5 py-2 text-xs font-medium text-foreground">
                    <span className="font-bold text-primary">Latest Release Highlights:</span>{" "}
                    a full website builder, 48 templates, starter pages and live community sync.
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {WHATS_NEW_ITEMS.map((item, idx) => (
                      <div
                        key={item.title}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 transition-colors ${
                          idx === 0 ? "sm:col-span-2" : ""
                        } ${
                          idx < 2
                            ? "border-primary/40 bg-primary/[0.06] ring-1 ring-primary/15"
                            : "border-border bg-background"
                        }`}
                      >
                        <span className="brand-gradient mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white shadow-sm">
                          <item.icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-xs font-semibold sm:text-[13px]">{item.title}</h3>
                            <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary">
                              {item.tag}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    See recent feature updates, user reviews, and requests posted by the MiniSites community:
                  </p>
                  <div className="space-y-2.5">
                    {posts.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-border bg-background p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold">{p.name}</span>
                          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-primary">
                            {p.category}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {p.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3 rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm font-semibold text-foreground">
                      Tell us what to build or improve next
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Post a feature request, theme suggestion, review, or bug report on the Community board. Your message appears right on{" "}
                    <span className="font-semibold text-foreground">minisites.codelove.in/community</span> and syncs to{" "}
                    <span className="font-semibold text-foreground">codelove.in/community</span>.
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        step === i ? "w-6 bg-primary" : "w-1.5 bg-border"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {step > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setStep((s) => s - 1)}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Back
                    </Button>
                  )}
                  {step < 2 ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setStep((s) => s + 1)}
                    >
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Link
                      href="/community"
                      onClick={() => {
                        setStep(0);
                        onClose();
                      }}
                    >
                      <Button size="sm">
                        <MessageSquare className="h-3.5 w-3.5" /> Go to Community Page
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
