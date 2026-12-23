"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "@/components/auth/user-menu";
import { useAuth } from "@/lib/auth-context";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user: signedIn, hint } = useAuth();
  // while Firebase loads, the account from the last visit: no "Log in" flash before the avatar
  const user = signedIn ?? hint;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

            <div className="hidden items-center gap-0.5 rounded-full border border-border/70 bg-card/60 p-1 shadow-sm backdrop-blur lg:flex">
              {NAV_LINKS.map((link) => {
                const active = link.href.startsWith("/#") ? false : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors xl:px-3.5",
                      // Less important links only fit from xl up; they stay in the phone menu and the footer.
                      link.wideOnly ? "hidden xl:inline-flex" : "inline-flex",
                      active ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {link.highlight && (
                      <Globe className={cn("h-3.5 w-3.5", active ? "text-background" : "text-primary")} />
                    )}
                    {link.label}
                    {link.highlight && !active && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />}
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {user ? (
                <UserMenu />
              ) : (
                <>
                  <Link
                    href="/login"
                    className="ms-signed-out hidden whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
                  >
                    Log in
                  </Link>
                  <Link href="/login?tab=signup" className="ms-signed-out hidden sm:block">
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
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted",
                      link.highlight ? "text-primary" : "text-foreground/90 hover:text-foreground"
                    )}
                  >
                    {link.highlight && <Globe className="h-4 w-4" />}
                    {link.label}
                  </Link>
                ))}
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
    </>
  );
}
