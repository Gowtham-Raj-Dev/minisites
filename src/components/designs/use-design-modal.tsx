"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DesignShots } from "@/components/designs/device-pair";
import { activeDesign, applyDesignHtml, fillDesign, knownDetails, loadDesign, replacesOwnCode, whatsappDigits, type SiteDesign } from "@/lib/designs";
import type { AppData } from "@/lib/types";

/** Asks for the few details a design needs, then puts it on the user's site. */
export function UseDesignModal({
  design,
  data,
  update,
  onClose,
}: {
  design: SiteDesign;
  data: AppData;
  update: (fn: (prev: AppData) => AppData) => void;
  onClose: () => void;
}) {
  const [known] = useState(() => knownDetails(data));
  const [names, setNames] = useState(() => design.names.map(() => (design.names.length === 1 ? (data.profile.displayName ?? "") : "")));
  const [whatsapp, setWhatsapp] = useState(known.whatsapp);
  const [email, setEmail] = useState(known.email);
  const [state, setState] = useState<"form" | "busy" | "done">("form");
  const [error, setError] = useState("");

  const overwrites = replacesOwnCode(data.profile);
  const current = activeDesign(data.profile);
  const username = data.profile.username;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = whatsappDigits(whatsapp);
    if (whatsapp.trim() && (digits.length < 10 || digits.length > 15)) {
      setError("This WhatsApp number looks too short or too long. Type all the digits, with the country code if it is outside India.");
      return;
    }
    setError("");
    setState("busy");
    try {
      const html = fillDesign(design, await loadDesign(design), { names, whatsapp, email });
      update((prev) => ({ ...prev, profile: applyDesignHtml(prev.profile, html) }));
      setState("done");
    } catch {
      setError("The design could not be loaded. Check your internet connection and try again.");
      setState("form");
    }
  };

  if (state === "done") {
    return (
      <Modal open onClose={onClose} title={`${design.name} is on your website`} className="max-w-lg">
        <div className="rounded-xl bg-muted p-[4%]">
          <DesignShots design={design} />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          The address, prices and some photos are still samples. Change them in the code studio before you share the link.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/dashboard/sections" className={buttonVariants({})}>
            Edit words and photos
          </Link>
          {username && (
            <a href={`/${username}`} target="_blank" rel="noopener" className={buttonVariants({ variant: "outline" })}>
              Open my site <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title={`Use ${design.name}`} description="These go into the design. You can change everything later." className="max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto">
      <form onSubmit={submit} className="space-y-4">
        <div className={design.names.length > 1 ? "grid gap-4 sm:grid-cols-2" : undefined}>
          {design.names.map((n, i) => (
            <div key={n.sample}>
              <Label htmlFor={`design-name-${i}`}>{n.label}</Label>
              <Input
                id={`design-name-${i}`}
                required
                maxLength={60}
                value={names[i]}
                placeholder={n.sample}
                onChange={(e) => setNames((prev) => prev.map((v, k) => (k === i ? e.target.value : v)))}
              />
            </div>
          ))}
        </div>
        <div>
          <Label htmlFor="design-whatsapp">WhatsApp number</Label>
          <Input id="design-whatsapp" type="tel" inputMode="tel" value={whatsapp} placeholder="98765 43210" onChange={(e) => setWhatsapp(e.target.value)} />
          <p className="mt-1.5 text-xs text-muted-foreground">Orders and enquiries go to this number. Left empty, a sample number is shown.</p>
        </div>
        <div>
          <Label htmlFor="design-email">Email shown on the site</Label>
          <Input id="design-email" type="email" value={email} placeholder="hello@yourshop.com" onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="rounded-xl bg-muted p-3.5 text-sm">
          {overwrites ? (
            <p>
              <strong className="font-semibold">This replaces {current ? `your ${current.name} page and the changes you made in it` : "the code in your Single File mode"}.</strong> Your sections and other code modes stay saved.
            </p>
          ) : (
            <p className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Your site switches to this design. Your sections and templates stay saved, and you can go back any time.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={state === "busy"}>
            {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" />}
            {overwrites ? "Replace and use" : "Use this design"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
