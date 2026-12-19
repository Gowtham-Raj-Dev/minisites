"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Inbox, Lock, Mail, MessageCircle, Phone, RefreshCw, Search, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import {
  HELP_STATUSES,
  MAX_NOTE,
  NEED_LABEL,
  SITE_LABEL,
  announceHelpRequestsChanged,
  deleteHelpRequest,
  isAdminUser,
  isEmail,
  listHelpRequests,
  setHelpStatus,
  whatsappNumber,
  type HelpRequest,
  type HelpStatus,
} from "@/lib/help-requests";

type Filter = "open" | "all" | HelpStatus;

const STATUS_TONE: Record<HelpStatus, string> = {
  new: "bg-primary text-primary-foreground",
  contacted: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  done: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  spam: "bg-muted text-muted-foreground",
};

const STATUS_LABEL = Object.fromEntries(HELP_STATUSES.map((s) => [s.value, s.label])) as Record<HelpStatus, string>;

function whenText(ms: number): { short: string; full: string } {
  if (!ms) return { short: "Just now", full: "" };
  const d = new Date(ms);
  const diff = (Date.now() - ms) / 1000;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const short =
    diff < 60
      ? "Just now"
      : diff < 3600
        ? rtf.format(-Math.round(diff / 60), "minute")
        : diff < 86400
          ? rtf.format(-Math.round(diff / 3600), "hour")
          : diff < 86400 * 7
            ? rtf.format(-Math.round(diff / 86400), "day")
            : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  return { short, full: d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) };
}

interface CardActions {
  setStatus: (r: HelpRequest, status: HelpStatus) => Promise<void>;
  saveNote: (r: HelpRequest, note: string) => Promise<void>;
  remove: (r: HelpRequest) => Promise<void>;
}

/** Admin page: "We'll build it for you" requests from MiniSites and Link in Bio. */
export function HelpRequestsManager() {
  const { user } = useAuth();
  const admin = isAdminUser(user);
  const { showToast } = useToast();
  const { confirm, dialog } = useConfirm();
  const [requests, setRequests] = useState<HelpRequest[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<Filter>("open");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!admin) return;
    setLoadError(false);
    try {
      setRequests(await listHelpRequests());
    } catch {
      setLoadError(true);
      setRequests((old) => old ?? []);
    }
  }, [admin]);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<HelpStatus, number> = { new: 0, contacted: 0, done: 0, spam: 0 };
    for (const r of requests ?? []) c[r.status] += 1;
    return c;
  }, [requests]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (requests ?? []).filter(
      (r) =>
        (filter === "all" || (filter === "open" ? r.status === "new" || r.status === "contacted" : r.status === filter)) &&
        (!q || [r.name, r.contact, r.business, r.details, r.note].some((s) => s.toLowerCase().includes(q))),
    );
  }, [requests, filter, search]);

  if (!admin) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-border px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <Lock className="h-6 w-6" />
        </span>
        <p className="mt-3 text-sm font-semibold">This page is not available</p>
        <p className="mt-1 text-xs text-muted-foreground">It is only for the MiniSites team. Your own tools are in the menu on the left.</p>
        <Link href="/dashboard" className={buttonVariants({ size: "sm", variant: "outline", className: "mt-5" })}>
          Back to Overview
        </Link>
      </div>
    );
  }

  const actions: CardActions = {
    setStatus: async (r, status) => {
      setRequests((old) => (old ?? []).map((x) => (x.id === r.id ? { ...x, status } : x)));
      try {
        await setHelpStatus(r.id, status);
        announceHelpRequestsChanged();
      } catch {
        setRequests((old) => (old ?? []).map((x) => (x.id === r.id ? { ...x, status: r.status } : x)));
        showToast("Please try again.", "Could not update");
      }
    },
    saveNote: async (r, note) => {
      try {
        await setHelpStatus(r.id, r.status, note);
        setRequests((old) => (old ?? []).map((x) => (x.id === r.id ? { ...x, note: note.slice(0, MAX_NOTE) } : x)));
        showToast("Only you can see it.", "Note saved");
      } catch {
        showToast("Please try again.", "Could not save the note");
      }
    },
    remove: async (r) => {
      const ok = await confirm({ title: `Delete the request from ${r.name || "this person"}?`, message: "It is removed for good.", confirmLabel: "Delete", tone: "danger" });
      if (!ok) return;
      try {
        await deleteHelpRequest(r.id);
        setRequests((old) => (old ?? []).filter((x) => x.id !== r.id));
        announceHelpRequestsChanged();
      } catch {
        showToast("Please try again.", "Could not delete");
      }
    },
  };

  const filterOptions = [
    { value: "open", label: `Open (${counts.new + counts.contacted})`, hint: "New and contacted" },
    { value: "all", label: `All (${requests?.length ?? 0})` },
    ...HELP_STATUSES.map((s) => ({ value: s.value, label: `${s.label} (${counts[s.value]})`, hint: s.hint })),
  ];
  const filtered = filter !== "open" || Boolean(search.trim());

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {dialog}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Help requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          People who asked us to build their website or Link in Bio page, from minisites.codelove.in/help and Link in Bio. Only you can see this page.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-56">
          <Select aria-label="Status" value={filter} onChange={(v) => setFilter(v as Filter)} options={filterOptions} />
        </div>
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search requests" className="h-10 pl-9" aria-label="Search requests" />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="ml-auto h-10"
          disabled={refreshing}
          onClick={async () => {
            setRefreshing(true);
            await load();
            announceHelpRequestsChanged();
            setRefreshing(false);
          }}
          title="Check for new requests"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} /> Refresh
        </Button>
      </div>

      {loadError && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-500">
          Could not load the requests. Check your connection, and that the helpRequests Firestore rules are deployed.
        </p>
      )}

      {requests === null ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-4 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Inbox className="h-6 w-6" />
          </span>
          <p className="mt-3 text-sm font-semibold">{requests.length && filtered ? "Nothing matches" : "No open requests"}</p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {requests.length && filtered
              ? "Try another search or status."
              : "When someone asks us to build their page on /help, their request shows up here."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {shown.length} request{shown.length === 1 ? "" : "s"} · newest first
          </p>
          {shown.map((r) => (
            <HelpCard key={r.id} request={r} actions={actions} />
          ))}
        </div>
      )}
    </div>
  );
}

function HelpCard({ request: r, actions }: { request: HelpRequest; actions: CardActions }) {
  const [note, setNote] = useState(r.note);
  const [saving, setSaving] = useState(false);
  const when = whenText(r.createdAt);
  const email = isEmail(r.contact) ? r.contact.trim() : "";
  const wa = whatsappNumber(r.contact);
  const first = r.name.trim().split(/\s+/)[0] || "there";
  const greeting = `Hi ${first}, thanks for asking us to build your ${NEED_LABEL[r.need]} on ${SITE_LABEL[r.site]}.`;
  const pageUrl = /^https?:\/\//i.test(r.page) ? r.page : "";
  const isNew = r.status === "new";

  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card transition-shadow", isNew ? "border-primary/40 shadow-sm shadow-primary/10" : "border-border", r.status === "spam" && "opacity-70")}>
      <div className="flex items-start gap-3 px-4 pb-2 pt-4">
        <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", isNew ? "bg-primary" : "bg-transparent")} aria-label={isNew ? "New" : undefined} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cn("min-w-0 truncate text-sm", isNew ? "font-bold" : "font-semibold")}>{r.name || "No name"}</span>
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                r.site === "linkinbio" ? "bg-sky-500/15 text-sky-600 dark:text-sky-400" : "bg-violet-500/15 text-violet-600 dark:text-violet-400",
              )}
            >
              {SITE_LABEL[r.site]}
            </span>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{NEED_LABEL[r.need]}</span>
            <span className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-bold", STATUS_TONE[r.status])}>{STATUS_LABEL[r.status]}</span>
          </div>
          <span className="mt-0.5 block text-xs text-muted-foreground" title={when.full}>
            {when.short}
            {when.full ? <span className="hidden sm:inline"> · {when.full}</span> : null}
          </span>
        </div>
        <div className="w-32 shrink-0 sm:w-36">
          <Select aria-label="Status" value={r.status} onChange={(v) => void actions.setStatus(r, v as HelpStatus)} options={HELP_STATUSES} className="h-9 text-xs" />
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 px-4 pb-4 sm:grid-cols-2 sm:pl-9">
        <div className="min-w-0">
          <dt className="text-[11px] font-medium text-muted-foreground">WhatsApp / email</dt>
          <dd className="break-words text-sm font-medium">{r.contact || <span className="text-muted-foreground">—</span>}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium text-muted-foreground">Business</dt>
          <dd className="break-words text-sm">{r.business || <span className="text-muted-foreground">—</span>}</dd>
        </div>
        {r.details && (
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-[11px] font-medium text-muted-foreground">Details</dt>
            <dd className="whitespace-pre-wrap break-words text-sm">{r.details}</dd>
          </div>
        )}
        <div className="min-w-0 sm:col-span-2">
          <dt className="text-[11px] font-medium text-muted-foreground">
            <label htmlFor={`note-${r.id}`}>Your note (only you see it)</label>
          </dt>
          <dd className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-start">
            <Textarea
              id={`note-${r.id}`}
              rows={2}
              maxLength={MAX_NOTE}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Sent template ideas on WhatsApp, waiting for photos"
              className="min-h-16 flex-1 text-sm"
            />
            <Button
              size="sm"
              variant="outline"
              className="h-9 shrink-0"
              disabled={saving || note === r.note}
              onClick={async () => {
                setSaving(true);
                await actions.saveNote(r, note);
                setSaving(false);
              }}
            >
              {saving ? "Saving…" : "Save note"}
            </Button>
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border bg-muted/30 px-4 py-2.5 sm:pl-9">
        {wa && (
          <>
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent(greeting)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ size: "sm", variant: "outline", className: "h-8 px-2.5 text-xs" })}
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <a href={`tel:+${wa}`} className={buttonVariants({ size: "sm", variant: "outline", className: "h-8 px-2.5 text-xs" })}>
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
          </>
        )}
        {email && (
          <a
            href={`mailto:${encodeURIComponent(email).replace(/%40/g, "@")}?subject=${encodeURIComponent(`Your ${SITE_LABEL[r.site]} request`)}&body=${encodeURIComponent(`${greeting}\n\n`)}`}
            className={buttonVariants({ size: "sm", variant: "outline", className: "h-8 px-2.5 text-xs" })}
          >
            <Mail className="h-3.5 w-3.5" /> Reply by email
          </a>
        )}
        {pageUrl && (
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-[16rem] items-center gap-1 truncate px-1 text-[11px] text-muted-foreground hover:text-foreground"
            title={pageUrl}
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span className="truncate">{pageUrl.replace(/^https?:\/\//i, "")}</span>
          </a>
        )}
        <Button size="sm" variant="ghost" className="ml-auto h-8 px-2.5 text-xs text-red-500 hover:bg-red-500/10" onClick={() => void actions.remove(r)}>
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </Button>
      </div>
    </div>
  );
}
