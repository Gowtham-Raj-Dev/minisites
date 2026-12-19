"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bot,
  Check,
  CheckCheck,
  ChevronDown,
  ClipboardList,
  CodeXml,
  Copy,
  Download,
  ExternalLink,
  Inbox,
  Layers,
  Loader2,
  Mail,
  MessageCircle,
  Moon,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { copyText } from "@/components/dashboard/photo-library";
import { FormView, darkPalette, lightPalette } from "@/components/forms/form-view";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import {
  ACCENTS,
  FIELD_INFO,
  FIELD_TYPES,
  FORM_TEMPLATES,
  MAX_FIELDS,
  MAX_FORMS,
  aiPrompt,
  announceEntriesChanged,
  createForm,
  deleteEntry,
  deleteForm,
  duplicateForm,
  embedCode,
  entriesCsv,
  fieldIdFrom,
  jsCode,
  listEntries,
  listForms,
  newField,
  ownHtmlCode,
  saveForm,
  setEntryRead,
  type FormDef,
  type FormEntry,
  type FormField,
  type FormTemplate,
} from "@/lib/forms";

type Tab = "build" | "code" | "entries";
type View = { kind: "list"; section: "forms" | "entries" } | { kind: "edit"; id: string; tab: Tab };

/** Keeps the open view in the address (?form=ID&tab=code, ?view=entries) so reloads and links land there. */
function viewFromUrl(): View {
  const q = new URLSearchParams(window.location.search);
  const id = q.get("form");
  if (id) {
    const tab = q.get("tab");
    return { kind: "edit", id, tab: tab === "code" || tab === "entries" ? tab : "build" };
  }
  return { kind: "list", section: q.get("view") === "entries" ? "entries" : "forms" };
}

function urlFor(v: View): string {
  if (v.kind === "edit") return `?form=${v.id}${v.tab === "build" ? "" : `&tab=${v.tab}`}`;
  return v.section === "entries" ? "?view=entries" : window.location.pathname;
}

/* ================================================================ page */

export function FormsManager() {
  const { user } = useAuth();
  const uid = user?.uid;
  const { showToast } = useToast();
  const { confirm, dialog } = useConfirm();
  const [forms, setForms] = useState<FormDef[] | null>(null);
  const [entries, setEntries] = useState<FormEntry[] | null>(null);
  const [view, setViewState] = useState<View>({ kind: "list", section: "forms" });
  const [picker, setPicker] = useState(false);
  const [creating, setCreating] = useState("");
  const [loadError, setLoadError] = useState(false);

  const setView = useCallback((v: View) => {
    setViewState(v);
    window.history.replaceState(null, "", urlFor(v));
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    setViewState(viewFromUrl());
  }, []);

  const load = useCallback(async () => {
    if (!uid) return;
    setLoadError(false);
    try {
      const [f, e] = await Promise.all([listForms(uid), listEntries(uid)]);
      setForms(f);
      setEntries(e);
    } catch {
      setLoadError(true);
      setForms((old) => old ?? []);
      setEntries((old) => old ?? []);
    }
  }, [uid]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const by = new Map<string, { total: number; unread: number }>();
    for (const e of entries ?? []) {
      const s = by.get(e.formId) ?? { total: 0, unread: 0 };
      s.total += 1;
      if (!e.read) s.unread += 1;
      by.set(e.formId, s);
    }
    return by;
  }, [entries]);
  const unread = (entries ?? []).filter((e) => !e.read).length;

  const create = async (t: FormTemplate) => {
    if (!uid || creating) return;
    if ((forms?.length ?? 0) >= MAX_FORMS) {
      showToast(`You can keep up to ${MAX_FORMS} forms. Delete one to make another.`, "Form limit reached");
      return;
    }
    setCreating(t.id);
    try {
      const form = await createForm(uid, t);
      setForms((old) => [form, ...(old ?? [])]);
      setPicker(false);
      setView({ kind: "edit", id: form.id, tab: "build" });
      showToast(`Form ID: ${form.id}. Change anything you like; it saves by itself.`, `"${form.name}" created`);
    } catch {
      showToast("Please check your connection and try again.", "Could not create the form");
    } finally {
      setCreating("");
    }
  };

  const remove = async (form: FormDef) => {
    const n = stats.get(form.id)?.total ?? 0;
    const ok = await confirm({
      title: `Delete "${form.name}"?`,
      message: `The form stops working on every website that uses it${n ? `, and its ${n} entr${n === 1 ? "y is" : "ies are"} deleted too` : ""}. This cannot be undone.`,
      confirmLabel: "Delete form",
      tone: "danger",
    });
    if (!ok || !uid) return;
    try {
      await deleteForm(uid, form.id);
      setForms((old) => (old ?? []).filter((f) => f.id !== form.id));
      setEntries((old) => (old ?? []).filter((e) => e.formId !== form.id));
      announceEntriesChanged();
      if (view.kind === "edit") setView({ kind: "list", section: "forms" });
      showToast("The form and its entries were deleted.", "Deleted");
    } catch {
      showToast("Please try again.", "Could not delete");
    }
  };

  const duplicate = async (form: FormDef) => {
    if ((forms?.length ?? 0) >= MAX_FORMS) {
      showToast(`You can keep up to ${MAX_FORMS} forms. Delete one to make another.`, "Form limit reached");
      return;
    }
    try {
      const copy = await duplicateForm(form);
      setForms((old) => [copy, ...(old ?? [])]);
      showToast(`New form ID: ${copy.id}`, "Form copied");
    } catch {
      showToast("Please try again.", "Could not copy the form");
    }
  };

  const entryActions: EntryActions = {
    setRead: async (ids, read) => {
      setEntries((old) => (old ?? []).map((e) => (ids.includes(e.id) ? { ...e, read } : e)));
      try {
        await Promise.all(ids.map((id) => setEntryRead(id, read)));
      } catch {
        showToast("Please try again.", "Could not update");
      }
      announceEntriesChanged();
    },
    remove: async (entry) => {
      const ok = await confirm({ title: "Delete this entry?", message: "It is removed for good.", confirmLabel: "Delete", tone: "danger" });
      if (!ok) return;
      try {
        await deleteEntry(entry.id);
        setEntries((old) => (old ?? []).filter((e) => e.id !== entry.id));
        announceEntriesChanged();
      } catch {
        showToast("Please try again.", "Could not delete");
      }
    },
    refresh: load,
  };

  if (!uid) {
    return <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">Log in to make forms.</p>;
  }

  const editing = view.kind === "edit" ? forms?.find((f) => f.id === view.id) : undefined;

  return (
    <div className="space-y-6">
      {dialog}

      {view.kind === "edit" ? (
        forms === null ? (
          <div className="skeleton h-96 rounded-3xl" />
        ) : !editing ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-12 text-center">
            <p className="text-sm font-semibold">This form was not found</p>
            <Button className="mt-4" size="sm" variant="outline" onClick={() => setView({ kind: "list", section: "forms" })}>
              <ArrowLeft className="h-4 w-4" /> All forms
            </Button>
          </div>
        ) : (
          <FormEditor
            key={editing.id}
            form={editing}
            tab={view.tab}
            onTab={(tab) => setView({ kind: "edit", id: editing.id, tab })}
            onBack={() => setView({ kind: "list", section: "forms" })}
            onSaved={(f) => setForms((old) => (old ?? []).map((x) => (x.id === f.id ? f : x)))}
            onDelete={() => void remove(editing)}
            entries={(entries ?? []).filter((e) => e.formId === editing.id)}
            entriesLoading={entries === null}
            forms={forms}
            actions={entryActions}
          />
        )
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">Forms</h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Make a form, put it on your website with one line of code, and every answer people send shows up here under Entries.
              </p>
            </div>
            <Button size="sm" onClick={() => setPicker(true)} disabled={forms === null}>
              <Plus className="h-4 w-4" /> New form
            </Button>
          </div>

          <div className="flex gap-1 rounded-2xl border border-border bg-card p-1 sm:w-fit" role="tablist" aria-label="Forms sections">
            {(
              [
                { id: "forms", label: "My forms", icon: ClipboardList, count: forms?.length ?? 0, hot: false },
                { id: "entries", label: "Entries", icon: Inbox, count: unread, hot: unread > 0 },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={view.section === t.id}
                onClick={() => setView({ kind: "list", section: t.id })}
                className={cn(
                  "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors sm:flex-none",
                  view.section === t.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
                {t.count > 0 && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      view.section === t.id ? "bg-primary-foreground/20" : t.hot ? "bg-primary text-primary-foreground" : "bg-muted",
                    )}
                  >
                    {t.hot ? `${t.count} new` : t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {loadError && (
            <p className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
              Could not load everything. Check your connection.
              <Button size="sm" variant="outline" onClick={() => void load()}>
                <RefreshCw className="h-3.5 w-3.5" /> Try again
              </Button>
            </p>
          )}

          {view.section === "forms" ? (
            forms === null ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton h-56 rounded-3xl" />
                ))}
              </div>
            ) : forms.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                  <p className="font-display text-lg font-semibold">Start with a ready form</p>
                  <p className="mt-1 text-sm text-muted-foreground">Pick one and it is ready at once. You can change every field afterwards.</p>
                  <TemplateGrid onPick={create} creating={creating} className="mt-5" />
                </div>
                <HowItWorks />
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {forms.map((form) => (
                    <FormCard
                      key={form.id}
                      form={form}
                      stats={stats.get(form.id)}
                      onOpen={(tab) => setView({ kind: "edit", id: form.id, tab })}
                      onDuplicate={() => void duplicate(form)}
                      onDelete={() => void remove(form)}
                    />
                  ))}
                  {forms.length < MAX_FORMS && (
                    <button
                      onClick={() => setPicker(true)}
                      className="flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-border text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/60 hover:bg-primary/5 hover:text-primary"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Plus className="h-5 w-5" />
                      </span>
                      New form
                      <span className="text-xs font-normal">
                        {forms.length} of {MAX_FORMS} forms used
                      </span>
                    </button>
                  )}
                </div>
                <HowItWorks />
              </div>
            )
          ) : (
            <EntriesPanel entries={entries} forms={forms ?? []} actions={entryActions} />
          )}
        </>
      )}

      <Modal open={picker} onClose={() => setPicker(false)} title="New form" description="Choose a ready form or start blank. It opens straight away." className="max-w-4xl">
        <TemplateGrid onPick={create} creating={creating} />
      </Modal>
    </div>
  );
}

/* ================================================================ list pieces */

function TemplateGrid({ onPick, creating, className }: { onPick: (t: FormTemplate) => void; creating: string; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {FORM_TEMPLATES.map((t) => {
        const fields = t.build().fields;
        return (
          <button
            key={t.id}
            type="button"
            disabled={Boolean(creating)}
            onClick={() => onPick(t)}
            className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-background text-left transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg disabled:cursor-wait disabled:opacity-70"
          >
            <span className="h-1.5 w-full" style={{ background: t.accent }} />
            <span className="flex flex-1 flex-col gap-3 p-4">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${t.accent}1a`, color: t.accent }}>
                  {creating === t.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Icon name={t.icon} className="h-5 w-5" />}
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-sm font-semibold">{t.name}</span>
                  <span className="block text-xs text-muted-foreground">{t.id === "blank" ? "Add your own fields" : `${fields.length} fields`}</span>
                </span>
              </span>
              <span className="text-xs leading-relaxed text-muted-foreground">{t.desc}</span>
              {t.id !== "blank" && (
                <span className="flex flex-wrap gap-1">
                  {fields.slice(0, 5).map((x) => (
                    <span key={x.id} className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {x.label}
                    </span>
                  ))}
                  {fields.length > 5 && <span className="px-1 py-0.5 text-[10px] text-muted-foreground">+{fields.length - 5}</span>}
                </span>
              )}
              <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-semibold text-primary">
                <Plus className="h-3.5 w-3.5" /> {t.id === "blank" ? "Start blank" : "Use this form"}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function FormCard({
  form,
  stats,
  onOpen,
  onDuplicate,
  onDelete,
}: {
  form: FormDef;
  stats?: { total: number; unread: number };
  onOpen: (tab: Tab) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const fieldsCount = form.fields.filter((f) => f.type !== "heading").length;
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative px-5 pb-4 pt-5" style={{ background: `linear-gradient(135deg, ${form.accent}22, transparent 70%)` }}>
        <div className="flex items-start justify-between gap-3">
          <button type="button" onClick={() => onOpen("build")} className="min-w-0 cursor-pointer text-left">
            <p className="truncate font-display text-base font-semibold hover:underline">{form.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{form.title || "No title"}</p>
          </button>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
              form.active ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground",
            )}
          >
            {form.active ? "On" : "Off"}
          </span>
        </div>
        <IdChip id={form.id} className="mt-3" />
      </div>
      <div className="grid grid-cols-3 divide-x divide-border border-y border-border text-center">
        <Stat value={fieldsCount} label="Fields" />
        <Stat value={stats?.total ?? 0} label="Entries" />
        <Stat value={stats?.unread ?? 0} label="New" hot={(stats?.unread ?? 0) > 0} />
      </div>
      <div className="mt-auto grid grid-cols-3 gap-1.5 p-3">
        <Button size="sm" variant="outline" className="h-9 px-2 text-xs" onClick={() => onOpen("build")}>
          <Pencil className="h-3.5 w-3.5" /> Edit
        </Button>
        <Button size="sm" variant="outline" className="h-9 px-2 text-xs" onClick={() => onOpen("code")}>
          <CodeXml className="h-3.5 w-3.5" /> Code
        </Button>
        <Button size="sm" variant="outline" className="h-9 px-2 text-xs" onClick={() => onOpen("entries")}>
          <Inbox className="h-3.5 w-3.5" /> Entries
        </Button>
        <Button size="sm" variant="ghost" className="col-span-2 h-8 px-2 text-xs text-muted-foreground" onClick={onDuplicate}>
          <Copy className="h-3.5 w-3.5" /> Make a copy
        </Button>
        <Button size="sm" variant="ghost" className="h-8 px-2 text-xs text-red-500 hover:bg-red-500/10" onClick={onDelete}>
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </Button>
      </div>
    </div>
  );
}

function Stat({ value, label, hot }: { value: number; label: string; hot?: boolean }) {
  return (
    <div className="px-2 py-3">
      <p className={cn("font-display text-lg font-bold tabular-nums", hot && "text-primary")}>{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function IdChip({ id, className }: { id: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(id)) {
          setDone(true);
          window.setTimeout(() => setDone(false), 1400);
        }
      }}
      title="Copy form ID"
      className={cn(
        "inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background/80 px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground",
        className,
      )}
    >
      <span className="font-sans font-semibold">ID</span>
      <span className="truncate">{id}</span>
      {done ? <Check className="h-3 w-3 shrink-0 text-emerald-500" /> : <Copy className="h-3 w-3 shrink-0" />}
    </button>
  );
}

function HowItWorks() {
  const steps = [
    { icon: ClipboardList, title: "Make a form", text: "Pick a ready form or build your own with any fields." },
    { icon: CodeXml, title: "Copy its code", text: "Paste it in any website, or ask AI to fit it into your design." },
    { icon: Inbox, title: "See the answers", text: "Every answer lands in Entries, kept under that form's ID." },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {steps.map((s, i) => (
        <div key={s.title} className="flex gap-3 rounded-2xl border border-border bg-muted/30 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <s.icon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">
              {i + 1}. {s.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{s.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ================================================================ editor */

type SaveState = "saved" | "dirty" | "saving" | "error";

export function FormEditor({
  form,
  tab,
  onTab,
  onBack,
  onSaved,
  onDelete,
  entries,
  entriesLoading,
  forms,
  actions,
}: {
  form: FormDef;
  tab: Tab;
  onTab: (t: Tab) => void;
  onBack: () => void;
  onSaved: (f: FormDef) => void;
  onDelete: () => void;
  entries: FormEntry[];
  entriesLoading: boolean;
  forms: FormDef[];
  actions: EntryActions;
}) {
  const [draft, setDraft] = useState<FormDef>(form);
  const [save, setSave] = useState<SaveState>("saved");
  const first = useRef(true);
  const version = useRef(0);

  // Saves on its own a moment after the last change.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const mine = ++version.current;
    setSave("dirty");
    const t = window.setTimeout(async () => {
      setSave("saving");
      try {
        await saveForm(draft);
        if (version.current === mine) setSave("saved");
        onSaved({ ...draft, updatedAt: Date.now() });
      } catch {
        setSave("error");
      }
    }, 800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  // Do not lose a change that has not reached the server yet.
  useEffect(() => {
    if (save === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  const patch = (p: Partial<FormDef>) => setDraft((d) => ({ ...d, ...p }));
  const unread = entries.filter((e) => !e.read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button size="sm" variant="outline" className="h-9 w-9 shrink-0 px-0" onClick={onBack} title="All forms" aria-label="All forms">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <input
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value })}
              aria-label="Form name"
              className="w-full min-w-0 rounded-lg bg-transparent px-1 font-display text-xl font-bold tracking-tight outline-none hover:bg-muted/60 focus:bg-muted/60"
            />
            <div className="mt-1 flex flex-wrap items-center gap-2 px-1">
              <IdChip id={draft.id} />
              <SaveBadge state={save} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold">
            <Switch checked={draft.active} onCheckedChange={(v) => patch({ active: v })} />
            {draft.active ? "Taking answers" : "Paused"}
          </label>
          <Button size="sm" variant="ghost" className="h-9 w-9 px-0 text-red-500 hover:bg-red-500/10" onClick={onDelete} title="Delete form" aria-label="Delete form">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-1 sm:w-fit" role="tablist" aria-label="Form tabs">
        {(
          [
            { id: "build", label: "Build", icon: Pencil, badge: "" },
            { id: "code", label: "Get code", icon: CodeXml, badge: "" },
            { id: "entries", label: "Entries", icon: Inbox, badge: unread ? `${unread} new` : entries.length ? String(entries.length) : "" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => onTab(t.id)}
            className={cn(
              "flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors sm:flex-none",
              tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {t.badge && <span className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-bold", tab === t.id ? "bg-primary-foreground/20" : "bg-muted")}>{t.badge}</span>}
          </button>
        ))}
      </div>

      {tab === "build" && <BuildTab draft={draft} setDraft={setDraft} onCode={() => onTab("code")} />}
      {tab === "code" && <CodeTab form={draft} saving={save !== "saved"} />}
      {tab === "entries" && <EntriesPanel entries={entriesLoading ? null : entries} forms={forms} actions={actions} fixedForm={draft} />}
    </div>
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  const map = {
    saved: { text: "All changes saved", cls: "text-emerald-600 dark:text-emerald-400", icon: <Check className="h-3 w-3" /> },
    dirty: { text: "Saving soon…", cls: "text-muted-foreground", icon: <Loader2 className="h-3 w-3 animate-spin" /> },
    saving: { text: "Saving…", cls: "text-muted-foreground", icon: <Loader2 className="h-3 w-3 animate-spin" /> },
    error: { text: "Not saved: check your connection", cls: "text-red-500", icon: <X className="h-3 w-3" /> },
  }[state];
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium", map.cls)} aria-live="polite">
      {map.icon}
      {map.text}
    </span>
  );
}

/* ---------------------------------------------------------------- build tab */

function BuildTab({ draft, setDraft, onCode }: { draft: FormDef; setDraft: React.Dispatch<React.SetStateAction<FormDef>>; onCode: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const patch = (p: Partial<FormDef>) => setDraft((d) => ({ ...d, ...p }));
  const setFields = (fn: (f: FormField[]) => FormField[]) => setDraft((d) => ({ ...d, fields: fn(d.fields) }));
  const full = draft.fields.length >= MAX_FIELDS;

  const add = (type: FormField["type"]) => {
    if (full) return;
    const field = newField(
      type,
      draft.fields.map((f) => f.id),
    );
    setFields((list) => [...list, field]);
    setOpenId(field.id);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="space-y-5">
        {/* Details */}
        <Card className="space-y-4 rounded-3xl p-5">
          <p className="font-display text-base font-semibold">Form details</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label className="text-xs">Title shown above the form</Label>
              <Input value={draft.title} onChange={(e) => patch({ title: e.target.value })} placeholder="Get in touch" />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Short intro (optional)</Label>
              <Textarea rows={2} className="min-h-0" value={draft.intro} onChange={(e) => patch({ intro: e.target.value })} placeholder="We reply within one working day." />
            </div>
            <div>
              <Label className="text-xs">Button text</Label>
              <Input value={draft.submitLabel} onChange={(e) => patch({ submitLabel: e.target.value })} placeholder="Send" />
            </div>
            <div>
              <Label className="text-xs">Thank-you message (after sending)</Label>
              <Input value={draft.successMessage} onChange={(e) => patch({ successMessage: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Colour</Label>
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-input bg-background px-3 py-2.5">
                {ACCENTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => patch({ accent: c })}
                    title={c}
                    aria-label={`Colour ${c}`}
                    aria-pressed={draft.accent === c}
                    className={cn(
                      "flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 ring-offset-2 ring-offset-background transition-transform hover:scale-110 dark:border-white/25",
                      draft.accent === c && "ring-2 ring-foreground"
                    )}
                    style={{ background: c }}
                  >
                    {draft.accent === c && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
                  </button>
                ))}
                <label
                  className={cn(
                    "relative h-7 w-7 shrink-0 cursor-pointer overflow-hidden rounded-full border border-border ring-offset-2 ring-offset-background",
                    !ACCENTS.includes(draft.accent) && "ring-2 ring-foreground"
                  )}
                  title="Any colour"
                  style={{ background: "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" }}
                >
                  <input type="color" value={draft.accent} onChange={(e) => patch({ accent: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Pick any colour" />
                </label>
                <span className="ml-auto flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                  <span className="h-3 w-3 rounded-full" style={{ background: draft.accent }} />
                  {draft.accent}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Fields */}
        <Card className="space-y-3 rounded-3xl p-5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-base font-semibold">Fields</p>
            <p className="text-xs tabular-nums text-muted-foreground">
              {draft.fields.length} of {MAX_FIELDS}
            </p>
          </div>
          {draft.fields.length === 0 && <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">No fields yet. Add one below.</p>}
          <div className="space-y-2">
            {draft.fields.map((field, i) => (
              <FieldRow
                key={field.id}
                field={field}
                index={i}
                count={draft.fields.length}
                open={openId === field.id}
                onToggle={() => setOpenId((o) => (o === field.id ? null : field.id))}
                taken={draft.fields.filter((f) => f.id !== field.id).map((f) => f.id)}
                onChange={(next) => {
                  setFields((list) => list.map((f, j) => (j === i ? next : f)));
                  if (next.id !== field.id && openId === field.id) setOpenId(next.id);
                }}
                onMove={(dir) =>
                  setFields((list) => {
                    const j = i + dir;
                    if (j < 0 || j >= list.length) return list;
                    const copy = [...list];
                    [copy[i], copy[j]] = [copy[j], copy[i]];
                    return copy;
                  })
                }
                onCopy={() => {
                  if (full) return;
                  const copy = { ...field, id: fieldIdFrom(field.label, draft.fields.map((f) => f.id)), options: field.options ? [...field.options] : undefined };
                  setFields((list) => [...list.slice(0, i + 1), copy, ...list.slice(i + 1)]);
                  setOpenId(copy.id);
                }}
                onDelete={() => setFields((list) => list.filter((_, j) => j !== i))}
              />
            ))}
          </div>

          <div className="border-t border-border pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Add a field</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {FIELD_TYPES.map((t) => (
                <button
                  key={t.type}
                  type="button"
                  disabled={full}
                  onClick={() => add(t.type)}
                  title={t.hint}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-2 text-left text-xs font-medium transition-colors hover:border-primary/50 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                    <Icon name={t.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate">{t.label}</span>
                    <span className="block truncate text-[10px] font-normal text-muted-foreground">{t.hint}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">File and photo upload is not available yet.</p>
          </div>
        </Card>
      </div>

      {/* Live preview */}
      <div className="xl:sticky xl:top-20 xl:self-start">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live preview</p>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={() => setDark((v) => !v)} title="Light or dark website">
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {dark ? "Light" : "Dark"}
            </Button>
            <Button size="sm" className="h-8 px-3 text-xs" onClick={onCode}>
              <CodeXml className="h-3.5 w-3.5" /> Get code
            </Button>
          </div>
        </div>
        <div className={cn("rounded-3xl border border-border p-4 sm:p-6", dark ? "bg-slate-950" : "bg-slate-100")}>
          <FormView form={draft} palette={dark ? darkPalette(draft.accent) : lightPalette(draft.accent)} preview />
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  field,
  index,
  count,
  open,
  onToggle,
  taken,
  onChange,
  onMove,
  onCopy,
  onDelete,
}: {
  field: FormField;
  index: number;
  count: number;
  open: boolean;
  onToggle: () => void;
  taken: string[];
  onChange: (f: FormField) => void;
  onMove: (dir: -1 | 1) => void;
  onCopy: () => void;
  onDelete: () => void;
}) {
  const info = FIELD_INFO[field.type];
  const set = (p: Partial<FormField>) => onChange({ ...field, ...p });
  const [optionsText, setOptionsText] = useState((field.options ?? []).join("\n"));
  const [idText, setIdText] = useState(field.id);

  return (
    <div className={cn("rounded-2xl border bg-background transition-colors", open ? "border-primary/50 shadow-sm" : "border-border")}>
      <div className="flex items-center gap-2 px-2.5 py-2">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left" aria-expanded={open}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
            <Icon name={info.icon} className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {field.label || "Untitled"}
              {field.required && <span className="text-primary"> *</span>}
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              {info.label}
              {field.half ? " · half width" : ""}
              {field.options?.length ? ` · ${field.options.length} choices` : ""}
            </span>
          </span>
          <ChevronDown className={cn("ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
        <div className="flex shrink-0 items-center">
          <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" disabled={index === 0} onClick={() => onMove(-1)} title="Move up" aria-label="Move up">
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" disabled={index === count - 1} onClick={() => onMove(1)} title="Move down" aria-label="Move down">
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
          <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" onClick={onCopy} title="Duplicate" aria-label="Duplicate">
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button type="button" size="sm" variant="ghost" className="h-7 px-1.5" onClick={onDelete} title="Remove" aria-label="Remove">
            <Trash2 className="h-3.5 w-3.5 text-red-500" />
          </Button>
        </div>
      </div>
      {open && (
        <div className="grid grid-cols-1 gap-3 border-t border-border p-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className="text-xs">{field.type === "heading" ? "Heading" : field.type === "consent" ? "Text next to the tick box" : "Question / label"}</Label>
            <Input value={field.label} onChange={(e) => set({ label: e.target.value })} />
          </div>
          {info.placeholder && (
            <div>
              <Label className="text-xs">Hint inside the box</Label>
              <Input value={field.placeholder ?? ""} onChange={(e) => set({ placeholder: e.target.value })} placeholder="Optional" />
            </div>
          )}
          {field.type === "select" && (
            <div>
              <Label className="text-xs">Text before a choice is made</Label>
              <Input value={field.placeholder ?? ""} onChange={(e) => set({ placeholder: e.target.value })} placeholder="Choose…" />
            </div>
          )}
          <div className={info.placeholder || field.type === "select" ? "" : "sm:col-span-2"}>
            <Label className="text-xs">{field.type === "heading" ? "Note under the heading" : "Small help text (optional)"}</Label>
            <Input value={field.help ?? ""} onChange={(e) => set({ help: e.target.value })} placeholder="Optional" />
          </div>
          {info.choices && (
            <div className="sm:col-span-2">
              <Label className="text-xs">Choices (one per line)</Label>
              <Textarea
                rows={4}
                value={optionsText}
                onChange={(e) => {
                  setOptionsText(e.target.value);
                  set({ options: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) });
                }}
              />
            </div>
          )}
          {field.type !== "heading" && (
            <>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
                <span>
                  <span className="block font-medium">Required</span>
                  <span className="block text-[11px] text-muted-foreground">Must be filled to send</span>
                </span>
                <Switch checked={Boolean(field.required)} onCheckedChange={(v) => set({ required: v })} />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
                <span>
                  <span className="block font-medium">Half width</span>
                  <span className="block text-[11px] text-muted-foreground">Two fields side by side</span>
                </span>
                <Switch checked={Boolean(field.half)} onCheckedChange={(v) => set({ half: v })} />
              </label>
              <div className="sm:col-span-2">
                <Label className="text-xs">Name in the code</Label>
                <Input
                  value={idText}
                  className="font-mono text-xs"
                  onChange={(e) => setIdText(e.target.value)}
                  onBlur={() => {
                    const clean = fieldIdFrom(idText || field.label, taken);
                    setIdText(clean);
                    if (clean !== field.id) set({ id: clean });
                  }}
                />
                <p className="mt-1 text-[11px] text-muted-foreground">The input&apos;s name in your own HTML. Changing it breaks code you already copied.</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- code tab */

type CodeKind = "ready" | "html" | "js" | "ai";

function CodeTab({ form, saving }: { form: FormDef; saving: boolean }) {
  const [kind, setKind] = useState<CodeKind>("ready");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const kinds: { id: CodeKind; label: string; icon: typeof CodeXml; note: string }[] = [
    { id: "ready", label: "Ready form", icon: ClipboardList, note: "Easiest. Paste these 2 lines where the form should appear. The form draws itself with the fields and colour you chose." },
    { id: "html", label: "Own design (HTML)", icon: CodeXml, note: "HTML with a clean starting style. Change the <style> part to match your site; keep data-minisites-submit and every name=\"…\" as they are." },
    { id: "js", label: "JavaScript / React", icon: Layers, note: "For React, Vue, Next.js or any JavaScript: send the answers from your own code." },
    { id: "ai", label: "Ask AI to connect", icon: Bot, note: "Copy this, paste it into ChatGPT, Claude or Gemini, then paste your website code after it. The AI adds the form in your design." },
  ];
  const code = kind === "ready" ? embedCode(form, theme) : kind === "html" ? ownHtmlCode(form) : kind === "js" ? jsCode(form) : aiPrompt(form);
  const current = kinds.find((k) => k.id === kind)!;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        <Card className="rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your form ID</p>
              <p className="mt-1 break-all font-mono text-lg font-bold">{form.id}</p>
            </div>
            <IdChip id={form.id} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Every answer is saved under this ID, so you always know which form (and which website) it came from.</p>
          {saving && <p className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-400">Saving your last change… the code uses the newest version once it is saved.</p>}
        </Card>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {kinds.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => setKind(k.id)}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors",
                kind === k.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <k.icon className="h-4 w-4 shrink-0" />
              {k.label}
            </button>
          ))}
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="max-w-xl text-sm text-muted-foreground">{current.note}</p>
            {kind === "ready" && (
              <div className="flex rounded-xl border border-border p-0.5">
                {(["light", "dark"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={cn("flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold", theme === t ? "bg-muted text-foreground" : "text-muted-foreground")}
                  >
                    {t === "light" ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                    {t === "light" ? "Light site" : "Dark site"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <CodeBox code={code} label={current.label} />
        </div>

        {kind === "ready" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Tip title="Change the colour only here">Add data-accent=&quot;#e11d48&quot; to the div to use another colour on one website.</Tip>
            <Tip title="Hide the title">Add data-hide-title to the div when your page already has a heading.</Tip>
          </div>
        )}
        {kind === "html" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Tip title="Status line">The script writes &quot;Sending…&quot;, then your thank-you message, into the element with data-minisites-status.</Tip>
            <Tip title="Extra fields are fine">An input with a new name is saved too, under that name.</Tip>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <Card className="space-y-3 rounded-3xl p-5">
          <p className="font-display text-base font-semibold">On your MiniSites page</p>
          <p className="text-sm text-muted-foreground">No code needed. In the Website Builder, add the section &quot;Your form&quot; and choose this form. It takes your template&apos;s colours.</p>
          <Link href="/dashboard/sections" className={buttonVariants({ size: "sm", className: "w-full" })}>
            <Layers className="h-4 w-4" /> Open Website Builder
          </Link>
          <p className="text-xs text-muted-foreground">Writing your own code in MiniSites? The code on the left works there too.</p>
        </Card>
        <Card className="space-y-2 rounded-3xl p-5">
          <p className="font-display text-base font-semibold">Works on any website</p>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            {["Plain HTML pages, GitHub Pages, Netlify", "WordPress (Custom HTML block), Blogger", "React, Next.js, Vue, Svelte", "Wix / Squarespace (Embed code)"].map((s) => (
              <li key={s} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                {s}
              </li>
            ))}
          </ul>
          <p className="pt-1 text-xs text-muted-foreground">No server or API key to set up. Answers appear under Entries.</p>
        </Card>
      </div>
    </div>
  );
}

function Tip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-muted/30 p-3.5">
      <p className="text-xs font-semibold">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{children}</p>
    </div>
  );
}

function CodeBox({ code, label }: { code: string; label: string }) {
  const [done, setDone] = useState(false);
  const { showToast } = useToast();
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-zinc-950 text-zinc-100 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-2">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-xs text-zinc-400">{label}</span>
        </span>
        <Button
          type="button"
          size="sm"
          className="h-8 px-3 text-xs"
          onClick={async () => {
            if (await copyText(code)) {
              setDone(true);
              window.setTimeout(() => setDone(false), 1600);
            } else showToast("Select the code and copy it by hand.", "Could not copy");
          }}
        >
          {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {done ? "Copied" : "Copy code"}
        </Button>
      </div>
      <pre className="thin-scroll max-h-[460px] overflow-auto p-4 text-[12.5px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* ================================================================ entries */

interface EntryActions {
  setRead: (ids: string[], read: boolean) => Promise<void>;
  remove: (e: FormEntry) => Promise<void>;
  refresh: () => Promise<void>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function whenText(ms: number): { short: string; full: string } {
  if (!ms) return { short: "Just now", full: "" };
  const d = new Date(ms);
  const diff = (Date.now() - ms) / 1000;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const short =
    diff < 60 ? "Just now" : diff < 3600 ? rtf.format(-Math.round(diff / 60), "minute") : diff < 86400 ? rtf.format(-Math.round(diff / 3600), "hour") : diff < 86400 * 7 ? rtf.format(-Math.round(diff / 86400), "day") : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  return { short, full: d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) };
}

function EntriesPanel({ entries, forms, actions, fixedForm }: { entries: FormEntry[] | null; forms: FormDef[]; actions: EntryActions; fixedForm?: FormDef }) {
  const [formId, setFormId] = useState("all");
  const [search, setSearch] = useState("");
  const [onlyNew, setOnlyNew] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (entries ?? []).filter(
      (e) =>
        (fixedForm || formId === "all" || e.formId === formId) &&
        (!onlyNew || !e.read) &&
        (!q || e.formName.toLowerCase().includes(q) || e.answers.some((a) => a.value.toLowerCase().includes(q))),
    );
  }, [entries, formId, search, onlyNew, fixedForm]);
  const unreadShown = shown.filter((e) => !e.read).map((e) => e.id);

  const exportCsv = () => {
    const blob = new Blob([entriesCsv(shown)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const name = fixedForm?.name ?? forms.find((f) => f.id === formId)?.name ?? "all-forms";
    a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-entries.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {!fixedForm && (
          <div className="w-full sm:w-56">
            <Select
              aria-label="Form"
              value={formId}
              onChange={setFormId}
              options={[{ value: "all", label: "All forms" }, ...forms.map((f) => ({ value: f.id, label: f.name, hint: f.id }))]}
            />
          </div>
        )}
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search answers" className="h-10 pl-9" aria-label="Search answers" />
        </div>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-xs font-semibold">
          <Switch checked={onlyNew} onCheckedChange={setOnlyNew} /> New only
        </label>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="h-10"
            disabled={refreshing}
            onClick={async () => {
              setRefreshing(true);
              await actions.refresh();
              setRefreshing(false);
            }}
            title="Check for new entries"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} /> Refresh
          </Button>
          <Button size="sm" variant="outline" className="h-10" disabled={!unreadShown.length} onClick={() => void actions.setRead(unreadShown, true)}>
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </Button>
          <Button size="sm" variant="outline" className="h-10" disabled={!shown.length} onClick={exportCsv} title="Download as a CSV file (Excel, Google Sheets)">
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
      </div>

      {entries === null ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-4 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Inbox className="h-6 w-6" />
          </span>
          <p className="mt-3 text-sm font-semibold">{entries.length && (search || onlyNew || formId !== "all") ? "Nothing matches" : "No entries yet"}</p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {entries.length && (search || onlyNew || formId !== "all")
              ? "Try another search or filter."
              : "When someone fills in your form on a website, their answers appear here. Put the form on your site from the Get code tab."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {shown.length} entr{shown.length === 1 ? "y" : "ies"} · newest first
          </p>
          {shown.map((e) => (
            <EntryCard key={e.id} entry={e} showForm={!fixedForm} actions={actions} />
          ))}
        </div>
      )}
    </div>
  );
}

function EntryCard({ entry, showForm, actions }: { entry: FormEntry; showForm: boolean; actions: EntryActions }) {
  const [open, setOpen] = useState(false);
  const when = whenText(entry.createdAt);
  const filled = entry.answers.filter((a) => a.value && a.value !== "No");
  const nameAns = entry.answers.find((a) => /name/i.test(a.id) || /name/i.test(a.label));
  const email = entry.answers.find((a) => EMAIL_RE.test(a.value.trim()))?.value.trim();
  const phoneRaw = entry.answers.find((a) => /phone|mobile|whatsapp/i.test(`${a.id} ${a.label}`) && a.value.replace(/\D/g, "").length >= 8)?.value ?? "";
  const digits = phoneRaw.replace(/\D/g, "");
  const wa = digits.length === 10 ? `91${digits}` : digits;
  const headline = nameAns?.value || email || filled[0]?.value || "Entry";
  const preview = open ? entry.answers : filled.slice(0, 4);

  const toggle = () => {
    setOpen((v) => !v);
    if (!open && !entry.read) void actions.setRead([entry.id], true);
  };

  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card transition-shadow", entry.read ? "border-border" : "border-primary/40 shadow-sm shadow-primary/10")}>
      <button type="button" onClick={toggle} className="flex w-full cursor-pointer items-start gap-3 px-4 pb-2 pt-4 text-left" aria-expanded={open}>
        <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", entry.read ? "bg-transparent" : "bg-primary")} aria-label={entry.read ? undefined : "New"} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={cn("truncate text-sm", entry.read ? "font-semibold" : "font-bold")}>{headline}</span>
            {showForm && <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{entry.formName}</span>}
            {!entry.read && <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">New</span>}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground" title={when.full}>
            {when.short}
            {open && when.full ? ` · ${when.full}` : ""}
          </span>
        </span>
        <ChevronDown className={cn("mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      <dl className={cn("grid grid-cols-1 gap-x-6 gap-y-2.5 px-4 pb-4 pl-9", open ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4")}>
        {preview.map((a) => (
          <div key={a.id} className={cn("min-w-0", open && a.value.length > 80 && "sm:col-span-2")}>
            <dt className="truncate text-[11px] font-medium text-muted-foreground">{a.label}</dt>
            <dd className={cn("text-sm", open ? "whitespace-pre-wrap break-words" : "truncate")}>{a.value || <span className="text-muted-foreground">—</span>}</dd>
          </div>
        ))}
      </dl>

      {open && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border bg-muted/30 px-4 py-2.5 pl-9">
          {email && (
            <a href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${entry.formName}`)}`} className={buttonVariants({ size: "sm", variant: "outline", className: "h-8 px-2.5 text-xs" })}>
              <Mail className="h-3.5 w-3.5" /> Reply by email
            </a>
          )}
          {digits && (
            <>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", variant: "outline", className: "h-8 px-2.5 text-xs" })}>
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <a href={`tel:${phoneRaw.replace(/[^\d+]/g, "")}`} className={buttonVariants({ size: "sm", variant: "outline", className: "h-8 px-2.5 text-xs" })}>
                <Phone className="h-3.5 w-3.5" /> Call
              </a>
            </>
          )}
          {/^https?:\/\//i.test(entry.source) && (
            <a href={entry.source} target="_blank" rel="noopener" className="inline-flex max-w-[16rem] items-center gap-1 truncate px-1 text-[11px] text-muted-foreground hover:text-foreground" title={entry.source}>
              <ExternalLink className="h-3 w-3 shrink-0" />
              <span className="truncate">{entry.source.replace(/^https?:\/\//, "")}</span>
            </a>
          )}
          <span className="ml-auto flex items-center gap-1">
            <Button size="sm" variant="ghost" className="h-8 px-2.5 text-xs" onClick={() => void actions.setRead([entry.id], !entry.read)}>
              {entry.read ? "Mark as new" : "Mark read"}
            </Button>
            <Button size="sm" variant="ghost" className="h-8 px-2.5 text-xs text-red-500 hover:bg-red-500/10" onClick={() => void actions.remove(entry)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </span>
        </div>
      )}
    </div>
  );
}
