"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  Eye,
  Globe,
  Images,
  Inbox,
  Layers,
  LayoutGrid,
  LifeBuoy,
  Link2,
  LogOut,
  Menu,
  Palette,
  SearchCheck,
  Settings,
  Share2,
  UserCircle,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/auth/user-menu";
import { useAuth } from "@/lib/auth-context";
import { useAppData } from "@/hooks/use-app-data";
import { Modal } from "@/components/ui/modal";
import { ProfileView } from "@/components/profile/profile-view";
import { cn } from "@/lib/utils";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { countUnread } from "@/lib/forms";
import { countNewHelpRequests, isAdminUser } from "@/lib/help-requests";

const NAV: Array<{
  label: string;
  href: string;
  icon: typeof LayoutGrid;
  external?: boolean;
  /** The main tool: highlighted with a badge even when not active. */
  main?: boolean;
  /** Shown only to the site admin. */
  admin?: boolean;
}> = [
  { label: "Overview", href: "/dashboard", icon: LayoutGrid },
  { label: "Site Identity", href: "/dashboard/profile", icon: UserCircle },
  { label: "Website Builder", href: "/dashboard/sections", icon: Layers, main: true },
  { label: "Photos", href: "/dashboard/photos", icon: Images },
  { label: "Forms & Entries", href: "/dashboard/forms", icon: ClipboardList },
  { label: "Google & SEO", href: "/dashboard/seo", icon: SearchCheck },
  { label: "Action Links", href: "/dashboard/links", icon: Link2 },
  { label: "Website Templates", href: "/dashboard/themes", icon: Palette },
  { label: "Social Bar", href: "/dashboard/socials", icon: Share2 },
  { label: "Link in Bio", href: "https://linkinbio.codelove.in", icon: Link2, external: true },
  { label: "Help Requests", href: "/dashboard/help-requests", icon: Inbox, admin: true },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

/** The signed-in person, top right: name, email, own site, settings and sign out. */
function ProfileMenu({
  user,
  username,
  onSignOut,
}: {
  user: { displayName?: string | null; email?: string | null; photoURL?: string | null };
  username?: string;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const item = "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-muted";
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Your account"
        className={cn(
          "flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card p-0.5 transition-colors hover:border-primary/50 sm:pr-3",
          open && "border-primary/50"
        )}
      >
        <Avatar user={user} size={34} />
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user.displayName?.split(" ")[0] || "Account"}</span>
        <ChevronDown className={cn("hidden h-3.5 w-3.5 text-muted-foreground transition-transform sm:block", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 rounded-2xl border border-border bg-card p-1.5 shadow-2xl">
          <div className="flex items-center gap-3 px-3 pb-3 pt-2.5">
            <Avatar user={user} size={40} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.displayName || "Your account"}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <div className="space-y-0.5 border-t border-border pt-1.5">
            {username && (
              <a href={`/${username}`} target="_blank" rel="noopener" role="menuitem" className={item} onClick={() => setOpen(false)}>
                <Globe className="h-4 w-4 text-primary" />
                <span className="min-w-0 flex-1 truncate">
                  View my site <span className="font-mono text-xs text-muted-foreground">/{username}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            )}
            <Link href="/dashboard/profile" role="menuitem" className={item} onClick={() => setOpen(false)}>
              <UserCircle className="h-4 w-4 text-muted-foreground" /> Site Identity
            </Link>
            <Link href="/dashboard/settings" role="menuitem" className={item} onClick={() => setOpen(false)}>
              <Settings className="h-4 w-4 text-muted-foreground" /> Settings
            </Link>
          </div>
          <div className="mt-1.5 border-t border-border pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className={cn(item, "text-red-500 hover:bg-red-500/10")}
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Form entries not opened yet; checked on each page change and when entries change. */
function useUnreadEntries(uid: string | undefined, pathname: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    const check = () => {
      countUnread(uid)
        .then((n) => alive && setCount(n))
        .catch(() => {});
    };
    check();
    window.addEventListener("ms-form-entries", check);
    return () => {
      alive = false;
      window.removeEventListener("ms-form-entries", check);
    };
  }, [uid, pathname]);
  return count;
}

/** Help requests not answered yet (admin only); checked on each page change and when they change. */
function useNewHelpRequests(admin: boolean, pathname: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!admin) return;
    let alive = true;
    const check = () => {
      countNewHelpRequests()
        .then((n) => alive && setCount(n))
        .catch(() => {});
    };
    check();
    window.addEventListener("ms-help-requests", check);
    return () => {
      alive = false;
      window.removeEventListener("ms-help-requests", check);
    };
  }, [admin, pathname]);
  return admin ? count : 0;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { data } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();
  const newEntries = useUnreadEntries(user?.uid, pathname);
  const admin = isAdminUser(user);
  const newHelp = useNewHelpRequests(admin, pathname);
  const nav = NAV.filter((n) => !n.admin || admin);

  const username = data?.profile.username;
  const activeNav =
    nav.find((n) => (n.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(n.href))) ??
    nav[0];

  const SidebarContent = (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto overscroll-contain bg-card">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
        <Logo />
        <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
          Studio
        </span>
      </div>

      {username && (
        <div className="px-3 pt-3">
          <Link
            href={`/${username}`}
            target="_blank"
            className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium transition-colors hover:border-primary/50"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate font-mono">/{username}</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          </Link>
        </div>
      )}

      <nav aria-label="Dashboard left tabs" className="flex-1 space-y-0.5 px-3 py-3">
        {nav.map((item) => {
          if (item.external) {
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <item.icon className="h-[18px] w-[18px] shrink-0 text-primary" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </a>
            );
          }
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : item.main
                    ? "bg-primary/10 font-semibold text-primary ring-1 ring-inset ring-primary/30 hover:bg-primary/15"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.href === "/dashboard/forms" && newEntries > 0 && (
                <span
                  className={cn(
                    "ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                    active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"
                  )}
                  title={`${newEntries} new entr${newEntries === 1 ? "y" : "ies"}`}
                >
                  {newEntries > 99 ? "99+" : newEntries} new
                </span>
              )}
              {item.admin && newHelp > 0 && (
                <span
                  className={cn(
                    "ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                    active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"
                  )}
                  title={`${newHelp} new request${newHelp === 1 ? "" : "s"}`}
                >
                  {newHelp > 99 ? "99+" : newHelp} new
                </span>
              )}
              {item.main && (
                <span
                  className={cn(
                    "ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                    active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"
                  )}
                >
                  Main
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3">
        <Link
          href="/help"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3 rounded-xl border border-dashed border-border px-3 py-2 transition-colors hover:border-primary/50 hover:bg-primary/5"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LifeBuoy className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-xs font-semibold">Need help?</span>
            <span className="block truncate text-[11px] text-muted-foreground group-hover:text-foreground">We&apos;ll set it up for you</span>
          </span>
        </Link>
      </div>
    </div>
  );

  const askSignOut = async () => {
    if (await confirm({ title: "Sign out?", message: "Your website stays online. You can sign in again anytime.", confirmLabel: "Sign out", tone: "default" })) {
      void signOut();
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {confirmDialog}
      {/* Desktop Fixed Left Sidebar Tabs */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-border bg-card">
            <button
              className="absolute right-3 top-4 z-10 cursor-pointer rounded-lg p-1.5 hover:bg-muted"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <activeNav.icon className="h-4 w-4 text-primary" />
              <span className="font-display text-sm font-semibold">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 sm:flex"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics Live
            </Link>
            <button
              className="flex cursor-pointer items-center justify-center rounded-xl bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 lg:hidden"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye className="mr-1.5 h-4 w-4" />
              Preview
            </button>
            <ThemeToggle />
            {user && <ProfileMenu user={user} username={username} onSignOut={() => void askSignOut()} />}
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>

      {/* Mobile Live Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        className="mx-auto w-[310px] max-w-[310px] overflow-hidden rounded-[2.4rem] border-[8px] border-zinc-950 bg-black p-0 shadow-2xl ring-1 ring-white/10"
      >
        <div
          id="preview-scroll-container"
          className="h-[600px] max-h-[80vh] w-full overflow-y-auto no-scrollbar"
        >
          {data && <ProfileView data={data} preview scrollRootId="preview-scroll-container" />}
        </div>
      </Modal>
    </div>
  );
}
