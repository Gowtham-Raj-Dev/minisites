"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Plus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import { FORM_TEMPLATES, createForm, listForms, type FormDef } from "@/lib/forms";

/** Builder field: choose one of the owner's forms (or make a contact form on the spot). */
export function FormPickField({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [forms, setForms] = useState<FormDef[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!uid) return;
    let alive = true;
    listForms(uid)
      .then((rows) => {
        if (!alive) return;
        setForms(rows);
        // A new section shows the newest form straight away.
        if (!value && rows[0]) onChange(rows[0].id);
      })
      .catch(() => alive && (setForms([]), setFailed(true)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const makeContact = async () => {
    if (!uid || busy) return;
    setBusy(true);
    try {
      const form = await createForm(uid, FORM_TEMPLATES[0]);
      setForms((old) => [form, ...(old ?? [])]);
      onChange(form.id);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  if (!uid) return <p className="text-xs text-muted-foreground">Log in to choose a form.</p>;
  if (forms === null)
    return (
      <div className="flex h-11 items-center gap-2 rounded-xl border border-border px-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your forms…
      </div>
    );

  if (forms.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-border p-3 text-sm">
        <p className="font-medium">You have no forms yet.</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Make a ready contact form here, or design one in Forms & Entries.</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={() => void makeContact()} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Make a contact form
          </Button>
          <Link href="/dashboard/forms" className={buttonVariants({ size: "sm", variant: "outline" })}>
            Open Forms <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
        {failed && <p className="mt-2 text-xs text-red-500">Could not reach your forms. Check your connection.</p>}
      </div>
    );

  const missing = value && !forms.some((f) => f.id === value);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Select
            aria-label="Form to show"
            value={missing ? "" : value ?? ""}
            onChange={onChange}
            placeholder="Choose a form"
            options={forms.map((f) => ({ value: f.id, label: f.name, hint: `${f.fields.length} fields · ID ${f.id}` }))}
          />
        </div>
        <Link
          href={value && !missing ? `/dashboard/forms?form=${value}` : "/dashboard/forms"}
          className={buttonVariants({ size: "sm", variant: "outline", className: "h-10 shrink-0" })}
          title="Edit the form's fields or see its entries"
        >
          Edit form <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
      {missing && <p className="text-xs text-amber-600 dark:text-amber-400">The form chosen before was deleted. Choose another.</p>}
      <p className="text-[11px] text-muted-foreground">Answers appear in Forms & Entries → Entries.</p>
    </div>
  );
}
