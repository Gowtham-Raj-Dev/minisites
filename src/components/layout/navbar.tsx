"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { WhatsNewModal } from "./whats-new-modal";
import { UserMenu } from "@/components/auth/user-menu";
import { useAuth } from "@/lib/auth-context";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const skipAuto =
      !pathname ||
      pathname.startsWith("/community") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/u/");
    if (skipAuto) return;
    try {
      if (localStorage.getItem("minisites:whatsnew-seen-v1") === "1") return;
    } catch {
      // ignore storage access issues
    }
    const timer = window.setTimeout(() => setWhatsNewOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const handleCloseWhatsNew = () => {
    setWhatsNewOpen(false);
    try {
      localStorage.setItem("minisites:whatsnew-seen-v1", "1");
    } catch {
      // ignore
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b transition-all duration-200",
          mobileOpen
            ? "border-border bg-card shadow-2xl shadow-black/25"
            : scrolled
              ? "border-border bg-background/95 shadow-sm backdrop-blur-xl"
              : "border-border/50 bg-background/80 backdrop-blur-xl"
        )}
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <nav
            aria-label="Main"
            className="flex h-16 items-center justify-between gap-3"
          >
            <Logo />

            <div className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => setWhatsNewOpen(true)}
                className="ml-1 inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/40 bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm shadow-primary/20 transition-all hover:bg-primary/25"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                What&apos;s New
                <span className="rounded-full bg-primary px-1.5 py-0.2 text-[9px] font-bold uppercase text-white">
                  New
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWhatsNewOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 lg:hidden"
                aria-label="What's new"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">What&apos;s New</span>
              </button>
              <ThemeToggle />
              {user ? (
                <UserMenu />
              ) : (
                <>
                  <Link
                    href="/login"
                    className="hidden whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
                  >
                    Log in
                  </Link>
                  <Link href="/login?tab=signup" className="hidden sm:block">
                    <Button size="sm">Start free</Button>
                  </Link>
                </>
              )}
              <button
                type="button"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </nav>

          {mobileOpen && (
            <div className="border-t border-border bg-card pb-4 pt-3 lg:hidden">
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/90 transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setWhatsNewOpen(true);
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  <Sparkles className="h-4 w-4" />
                  What&apos;s New &amp; Updates
                </button>
                {!user && (
                  <div className="mt-2 grid grid-cols-2 gap-2 pt-2">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Log in
                      </Button>
                    </Link>
                    <Link
                      href="/login?tab=signup"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Button className="w-full">Start free</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      <WhatsNewModal open={whatsNewOpen} onClose={handleCloseWhatsNew} />
    </>
  );
}
