"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Check, CircleAlert, Loader2, Send, Star } from "lucide-react";
import { Select } from "@/components/ui/select";
import { formatProblem, getForm, missingField, submitEntry, type FormDef, type FormField, type FormValues } from "@/lib/forms";

export interface FormPalette {
  accent: string;
  accentText: string;
  text: string;
  muted: string;
  /** Inside of the input boxes. */
  field: string;
  border: string;
  /** Card behind the whole form ("" = none). */
  card: string;
  radius: number;
  font?: string;
}

export function lightPalette(accent: string): FormPalette {
  return { accent, accentText: "#ffffff", text: "#0f172a", muted: "#64748b", field: "#ffffff", border: "#e2e8f0", card: "#ffffff", radius: 12 };
}

export function darkPalette(accent: string): FormPalette {
  return { accent, accentText: "#ffffff", text: "#f1f5f9", muted: "#94a3b8", field: "#0b1220", border: "#1e293b", card: "#111827", radius: 12 };
}

type Status = "idle" | "sending" | "sent" | "error";

/** A form made in the Forms tab, drawn with the given colours. Same look as public/forms.js. */
export function FormView({
  form,
  palette: p,
  onSubmit,
  preview = false,
  showTitle = true,
  className,
}: {
  form: Pick<FormDef, "title" | "intro" | "fields" | "submitLabel" | "successMessage" | "active">;
  palette: FormPalette;
  /** Leave out in previews: the button then only shows how sending looks. */
  onSubmit?: (values: FormValues) => Promise<void>;
  preview?: boolean;
  showTitle?: boolean;
  className?: string;
}) {
  const [values, setValues] = useState<FormValues>({});
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const set = (id: string, v: string | string[]) => setValues((old) => ({ ...old, [id]: v }));
  const radius = Math.min(p.radius, 14);
  const box: CSSProperties = { background: p.field, color: p.text, border: `1px solid ${p.border}`, borderRadius: radius };
  const ring = { "--tw-ring-color": `${p.accent}55` } as CSSProperties;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    if ((new FormData(e.currentTarget).get("_msf_hp") as string)?.trim()) {
      setStatus("sent");
      return;
    }
    const missing = missingField(form, values);
    if (missing) return void (setError(`Please fill in "${missing}".`), setStatus("error"));
    for (const field of form.fields) {
      const v = values[field.id];
      const problem = typeof v === "string" ? formatProblem(field, v.trim()) : "";
      if (problem) return void (setError(problem), setStatus("error"));
    }
    if (!onSubmit) {
      setStatus("sent");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      await onSubmit(values);
      setStatus("sent");
      setValues({});
    } catch {
      setError("Could not send right now. Please check your connection and try again.");
      setStatus("error");
    }
  };

  const shell: CSSProperties = {
    color: p.text,
    fontFamily: p.font,
    ...(p.card ? { background: p.card, border: `1px solid ${p.border}`, borderRadius: Math.min(p.radius + 6, 24), boxShadow: "0 18px 50px -30px rgba(15,23,42,.45)" } : {}),
  };

  if (status === "sent") {
    return (
      <div className={`flex flex-col items-center gap-3 px-6 py-12 text-center ${className ?? ""}`} style={shell} role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: `${p.accent}1f`, color: p.accent }}>
          <Check className="h-7 w-7" strokeWidth={2.5} />
        </span>
        <p className="max-w-sm text-base font-semibold">{form.successMessage}</p>
        <button type="button" className="cursor-pointer text-sm font-semibold underline-offset-4 hover:underline" style={{ color: p.accent }} onClick={() => setStatus("idle")}>
          Send another answer
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`flex flex-col gap-5 p-6 sm:p-8 ${className ?? ""}`} style={shell}>
      {showTitle && (form.title || form.intro) && (
        <div>
          {form.title && <h3 className="text-xl font-bold leading-tight sm:text-2xl">{form.title}</h3>}
          {form.intro && (
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: p.muted }}>
              {form.intro}
            </p>
          )}
        </div>
      )}

      {!form.active && (
        <p className="rounded-lg px-3 py-2 text-sm font-medium" style={{ background: `${p.muted}1f`, color: p.muted }}>
          This form is not taking answers right now.
        </p>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        {form.fields.map((field) => (
          <div key={field.id} className={field.half ? "col-span-2 sm:col-span-1" : "col-span-2"}>
            <FieldInput field={field} value={values[field.id]} onChange={(v) => set(field.id, v)} p={p} box={box} ring={ring} />
          </div>
        ))}
      </div>

      {/* Bots fill every box; people never see this one. */}
      <input type="text" name="_msf_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />

      {status === "error" && error && (
        <p className="flex items-start gap-2 rounded-lg px-3 py-2 text-sm font-medium" style={{ background: "#ef44441a", color: "#dc2626" }} role="alert">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending" || !form.active}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 px-6 text-sm font-bold transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        style={{ background: p.accent, color: p.accentText, borderRadius: radius }}
      >
        {status === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {status === "sending" ? "Sending…" : form.submitLabel || "Submit"}
      </button>
      {preview && (
        <p className="-mt-2 text-center text-[11px]" style={{ color: p.muted }}>
          Preview: answers sent here are not saved.
        </p>
      )}
    </form>
  );
}

/** A saved form by id, for MiniSites pages. `live` = answers are really sent. */
export function SavedForm({ formId, palette, live }: { formId?: string; palette: FormPalette; live: boolean }) {
  const [loaded, setLoaded] = useState<{ id: string; form: FormDef | null } | null>(null);

  useEffect(() => {
    if (!formId) return;
    let alive = true;
    let p: Promise<FormDef | null>;
    try {
      // The owner's own preview always shows the newest version of the form.
      p = getForm(formId, !live);
    } catch {
      p = Promise.resolve(null);
    }
    p.then((form) => alive && setLoaded({ id: formId, form }));
    return () => {
      alive = false;
    };
  }, [formId, live]);

  const note = (text: string) => (
    <div className="px-6 py-10 text-center text-sm" style={{ background: palette.card, color: palette.muted, border: `1px dashed ${palette.border}`, borderRadius: Math.min(palette.radius + 6, 24) }}>
      {text}
    </div>
  );

  if (!formId) return live ? null : note("Choose a form for this section in the Website Builder.");
  if (!loaded || loaded.id !== formId)
    return <div className="h-80 animate-pulse" style={{ background: palette.card, border: `1px solid ${palette.border}`, borderRadius: Math.min(palette.radius + 6, 24) }} />;
  if (!loaded.form) return live ? null : note("This form was deleted. Choose another one in the Website Builder.");
  const form = loaded.form;
  return <FormView form={form} palette={palette} preview={!live} onSubmit={live ? (values) => submitEntry(form, values) : undefined} />;
}

function FieldInput({
  field,
  value,
  onChange,
  p,
  box,
  ring,
}: {
  field: FormField;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
  p: FormPalette;
  box: CSSProperties;
  ring: CSSProperties;
}) {
  const id = `msf-${field.id}`;
  const text = typeof value === "string" ? value : "";
  const list = Array.isArray(value) ? value : [];
  const input = "w-full px-4 py-3 text-sm outline-none transition placeholder:opacity-60 focus:ring-2";
  const label = (
    <span className="mb-1.5 block text-sm font-semibold">
      {field.label}
      {field.required && <span style={{ color: p.accent }}> *</span>}
    </span>
  );
  const help = field.help ? (
    <span className="mt-1.5 block text-xs leading-relaxed" style={{ color: p.muted }}>
      {field.help}
    </span>
  ) : null;

  switch (field.type) {
    case "heading":
      return (
        <div className="pt-2">
          <p className="text-base font-bold">{field.label}</p>
          {field.help && (
            <p className="mt-1 text-sm" style={{ color: p.muted }}>
              {field.help}
            </p>
          )}
          <div className="mt-3 h-px" style={{ background: p.border }} />
        </div>
      );
    case "textarea":
      return (
        <label htmlFor={id} className="block">
          {label}
          <textarea id={id} name={field.id} rows={4} value={text} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} className={`${input} resize-y`} style={{ ...box, ...ring }} />
          {help}
        </label>
      );
    case "select":
      return (
        <div>
          {label}
          <Select
            name={field.id}
            aria-label={field.label}
            value={text}
            onChange={onChange}
            placeholder={field.placeholder || "Choose…"}
            className={`${input} h-auto`}
            style={box}
            menuStyle={{ ...box, background: p.field, fontFamily: p.font }}
            activeStyle={{ background: p.accent, color: p.accentText }}
            options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
          />
          {help}
        </div>
      );
    case "radio":
    case "checkbox": {
      const multi = field.type === "checkbox";
      return (
        <fieldset>
          <legend className="contents">{label}</legend>
          <div className="flex flex-wrap gap-2">
            {(field.options ?? []).map((o) => {
              const on = multi ? list.includes(o) : text === o;
              return (
                <label
                  key={o}
                  className="inline-flex cursor-pointer select-none items-center gap-2 px-3.5 py-2.5 text-sm font-medium transition"
                  style={{ ...box, borderColor: on ? p.accent : p.border, background: on ? `${p.accent}14` : p.field, boxShadow: on ? `0 0 0 1px ${p.accent}` : undefined }}
                >
                  <input
                    type={multi ? "checkbox" : "radio"}
                    name={field.id}
                    value={o}
                    checked={on}
                    onChange={() => onChange(multi ? (on ? list.filter((x) => x !== o) : [...list, o]) : o)}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center ${multi ? "rounded" : "rounded-full"}`}
                    style={{ border: `2px solid ${on ? p.accent : p.border}`, background: on ? p.accent : "transparent" }}
                  >
                    {on && (multi ? <Check className="h-3 w-3" style={{ color: p.accentText }} strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accentText }} />)}
                  </span>
                  {o}
                </label>
              );
            })}
          </div>
          {help}
        </fieldset>
      );
    }
    case "rating": {
      const n = Number(text) || 0;
      return (
        <fieldset>
          <legend className="contents">{label}</legend>
          <div className="flex items-center gap-1" role="radiogroup" aria-label={field.label}>
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={n === i}
                aria-label={`${i} star${i > 1 ? "s" : ""}`}
                onClick={() => onChange(String(i))}
                className="cursor-pointer p-0.5 transition hover:scale-110"
              >
                <Star className="h-8 w-8" style={{ color: i <= n ? "#f59e0b" : p.border, fill: i <= n ? "#f59e0b" : "transparent" }} />
              </button>
            ))}
            {n > 0 && (
              <span className="ml-2 text-sm font-semibold" style={{ color: p.muted }}>
                {n} / 5
              </span>
            )}
          </div>
          {help}
        </fieldset>
      );
    }
    case "consent": {
      const on = text === "Yes";
      return (
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" name={field.id} checked={on} onChange={() => onChange(on ? "" : "Yes")} className="sr-only" />
          <span
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
            style={{ border: `2px solid ${on ? p.accent : p.border}`, background: on ? p.accent : p.field }}
          >
            {on && <Check className="h-3.5 w-3.5" style={{ color: p.accentText }} strokeWidth={3} />}
          </span>
          <span>
            {field.label}
            {field.required && <span style={{ color: p.accent }}> *</span>}
            {help}
          </span>
        </label>
      );
    }
    default: {
      const type = { text: "text", email: "email", phone: "tel", number: "number", date: "date", time: "time", url: "url" }[field.type] ?? "text";
      const auto = { email: "email", phone: "tel", url: "url" }[field.type as string] ?? (/name/i.test(field.id) ? "name" : undefined);
      return (
        <label htmlFor={id} className="block">
          {label}
          <input
            id={id}
            type={type}
            name={field.id}
            value={text}
            autoComplete={auto}
            inputMode={field.type === "phone" ? "tel" : undefined}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={input}
            style={{ ...box, ...ring, colorScheme: p.field.startsWith("#0") || p.field.startsWith("#1") ? "dark" : "light" }}
          />
          {help}
        </label>
      );
    }
  }
}
