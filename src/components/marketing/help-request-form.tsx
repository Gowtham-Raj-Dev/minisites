"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Globe, Layers, Link2, Loader2, Send, type LucideIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { CONTACT_EMAIL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { HELP_NEEDS, helpProblem, submitHelpRequest, type HelpNeed, type HelpRequestInput } from "@/lib/help-requests";

const NEED_ICON: Record<HelpNeed, LucideIcon> = { website: Globe, linkinbio: Link2, both: Layers };

const EMPTY: HelpRequestInput = { name: "", contact: "", need: "website", business: "", details: "", website: "" };

/** The "We'll build it for you" request form on /help. */
export function HelpRequestForm() {
  const [form, setForm] = useState<HelpRequestInput>(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sentName, setSentName] = useState<string | null>(null);

  // Links like /help?need=linkinbio pick the right chip.
  useEffect(() => {
    const need = new URLSearchParams(window.location.search).get("need");
    if (need === "website" || need === "linkinbio" || need === "both") setForm((f) => ({ ...f, need }));
  }, []);

  const set = <K extends keyof HelpRequestInput>(key: K, value: HelpRequestInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error) setError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const problem = helpProblem(form);
    if (problem) {
      setError(problem);
      return;
    }
    setSending(true);
    setError("");
    try {
      await submitHelpRequest(form, "minisites");
      setSentName(form.name.trim());
      setForm((f) => ({ ...EMPTY, need: f.need }));
    } catch {
      setError(`Could not send your request. Please check your connection and try again, or email us at ${CONTACT_EMAIL}.`);
    } finally {
      setSending(false);
    }
  };

  if (sentName !== null) {
    return (
      <div className="flex flex-col items-center py-6 text-center sm:py-10" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h2 className="font-display mt-5 text-2xl font-bold tracking-tight">Thanks{sentName ? `, ${sentName.split(" ")[0]}` : ""}! We got your request.</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          We&apos;ll reply on the WhatsApp number or email you gave us to talk about your page. Keep an eye on your messages.
        </p>
        <div className="mt-7 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
          <Link href="/templates" className={buttonVariants({ variant: "outline" })}>
            Browse templates meanwhile
          </Link>
          <Button type="button" variant="ghost" onClick={() => setSentName(null)}>
            Send another request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">Tell us what you need</h2>
        <p className="mt-1 text-sm text-muted-foreground">We&apos;ll reply on WhatsApp or email.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <Label htmlFor="help-name">Your name *</Label>
          <Input
            id="help-name"
            autoComplete="name"
            maxLength={80}
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Full name"
          />
        </div>
        <div className="min-w-0">
          <Label htmlFor="help-contact">WhatsApp or email *</Label>
          <Input
            id="help-contact"
            autoComplete="tel"
            maxLength={120}
            required
            value={form.contact}
            onChange={(e) => set("contact", e.target.value)}
            placeholder="+91 98765 43210 or you@mail.com"
          />
        </div>
      </div>

      <fieldset className="min-w-0">
        <legend className="mb-2 block text-sm font-medium text-foreground">What do you need? *</legend>
        <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3" role="radiogroup" aria-label="What do you need?">
          {HELP_NEEDS.map((n) => {
            const on = form.need === n.value;
            const NeedIcon = NEED_ICON[n.value];
            return (
              <button
                key={n.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set("need", n.value)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors",
                  on ? "border-primary bg-primary/10 text-primary ring-1 ring-inset ring-primary/40" : "border-border text-foreground hover:border-primary/50 hover:bg-muted",
                )}
              >
                <NeedIcon className="h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1">{n.label}</span>
                {on && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <Label htmlFor="help-business">Business name or type</Label>
        <Input
          id="help-business"
          maxLength={200}
          value={form.business}
          onChange={(e) => set("business", e.target.value)}
          placeholder="e.g. Meera's Kitchen, home bakery in Chennai"
        />
      </div>

      <div>
        <Label htmlFor="help-details">Anything else we should know?</Label>
        <Textarea
          id="help-details"
          rows={5}
          maxLength={2000}
          value={form.details}
          onChange={(e) => set("details", e.target.value)}
          placeholder="What should the page show? Products, prices, photos, Instagram or YouTube links, address, a site you like…"
        />
      </div>

      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="help-website">Leave this empty</label>
        <input id="help-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-500">
          {error}
        </p>
      )}

      <Button type="submit" disabled={sending} className="w-full sm:w-auto">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {sending ? "Sending…" : "Send my request"}
      </Button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        We only use these details to reply to you about your page. Prefer email? Write to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </form>
  );
}
