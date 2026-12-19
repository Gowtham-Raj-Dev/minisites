"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { BRAND } from "./constants";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";

/** Forms people make in the dashboard. Each form is one `forms/{id}` document; every answer a
 *  visitor sends is one `formEntries/{id}` document that carries the form's id and its owner, so
 *  the owner sees it under Forms → Entries. Visitors need no login (see firestore.rules). */

export type FormFieldType =
  | "text"
  | "textarea"
  | "email"
  | "phone"
  | "number"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "time"
  | "url"
  | "rating"
  | "consent"
  | "heading";

export interface FormField {
  /** Stable name of the field: the `name` of its input in the form code. */
  id: string;
  type: FormFieldType;
  label: string;
  placeholder?: string;
  help?: string;
  required?: boolean;
  /** Choices for dropdown, single choice and multiple choice. */
  options?: string[];
  /** Half the row on wide screens (two fields side by side). */
  half?: boolean;
}

export interface FormDef {
  id: string;
  owner: string;
  name: string;
  title: string;
  intro: string;
  submitLabel: string;
  successMessage: string;
  accent: string;
  fields: FormField[];
  /** Off = the form shows a "not taking answers" note and sends nothing. */
  active: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FormAnswer {
  id: string;
  label: string;
  value: string;
}

export interface FormEntry {
  id: string;
  formId: string;
  formName: string;
  answers: FormAnswer[];
  source: string;
  read: boolean;
  createdAt: number;
}

export const MAX_FORMS = 10;
export const MAX_FIELDS = 30;
const FORMS = "forms";
const ENTRIES = "formEntries";

/** Where the ready-made form script is served. */
export const FORMS_SCRIPT_URL = `${BRAND.url}/forms.js`;

export interface FieldTypeInfo {
  type: FormFieldType;
  label: string;
  icon: string;
  hint: string;
  /** Has a list of choices. */
  choices?: boolean;
  /** Shows a placeholder inside the box. */
  placeholder?: boolean;
}

export const FIELD_TYPES: FieldTypeInfo[] = [
  { type: "text", label: "Short text", icon: "Type", hint: "Name, city, subject", placeholder: true },
  { type: "textarea", label: "Long text", icon: "TextAlignStart", hint: "Message, address", placeholder: true },
  { type: "email", label: "Email", icon: "Mail", hint: "Checks the email format", placeholder: true },
  { type: "phone", label: "Phone", icon: "Phone", hint: "Mobile or WhatsApp number", placeholder: true },
  { type: "number", label: "Number", icon: "Hash", hint: "Quantity, age, people", placeholder: true },
  { type: "select", label: "Dropdown", icon: "ChevronDown", hint: "Pick one from a list", choices: true },
  { type: "radio", label: "Single choice", icon: "CircleDot", hint: "Pick one, all shown", choices: true },
  { type: "checkbox", label: "Multiple choice", icon: "SquareCheck", hint: "Tick one or more", choices: true },
  { type: "date", label: "Date", icon: "Calendar", hint: "Booking or event date" },
  { type: "time", label: "Time", icon: "Clock", hint: "Preferred time" },
  { type: "url", label: "Website link", icon: "Globe", hint: "Checks the link format", placeholder: true },
  { type: "rating", label: "Star rating", icon: "Star", hint: "1 to 5 stars" },
  { type: "consent", label: "Agree box", icon: "ShieldCheck", hint: "\"I agree to…\" tick box" },
  { type: "heading", label: "Heading / note", icon: "Heading", hint: "Text between fields, no answer" },
];

export const FIELD_INFO = Object.fromEntries(FIELD_TYPES.map((f) => [f.type, f])) as Record<FormFieldType, FieldTypeInfo>;

export const ACCENTS = ["#4f46e5", "#7c3aed", "#db2777", "#e11d48", "#ea580c", "#d97706", "#16a34a", "#0d9488", "#0284c7", "#0f172a"];

/** A readable, unique input name from a label: "Your name" -> "your_name". */
export function fieldIdFrom(label: string, taken: string[]): string {
  const base =
    label
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 24) || "field";
  let id = /^[a-z]/.test(base) ? base : `f_${base}`;
  let n = 2;
  while (taken.includes(id)) id = `${base}_${n++}`;
  return id;
}

export function newField(type: FormFieldType, taken: string[]): FormField {
  const info = FIELD_INFO[type];
  const label =
    type === "consent" ? "I agree to be contacted about my request" : type === "heading" ? "More details" : info.label === "Short text" ? "Your answer" : info.label;
  const field: FormField = { id: fieldIdFrom(label, taken), type, label };
  if (info.choices) field.options = ["Option 1", "Option 2", "Option 3"];
  if (type === "rating") field.label = "How would you rate us?";
  if (type === "heading") field.help = "Add a short note for the visitor here.";
  if (field.label !== label) field.id = fieldIdFrom(field.label, taken);
  return field;
}

/* ------------------------------------------------------------ ready forms */

export interface FormTemplate {
  id: string;
  name: string;
  desc: string;
  icon: string;
  accent: string;
  build: () => Omit<FormDef, "id" | "owner" | "createdAt" | "updatedAt" | "active">;
}

const f = (id: string, type: FormFieldType, label: string, extra: Partial<FormField> = {}): FormField => ({ id, type, label, ...extra });

export const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: "contact",
    name: "Contact us",
    desc: "Name, email, phone and a message. The everyday contact form.",
    icon: "MessageSquare",
    accent: "#4f46e5",
    build: () => ({
      name: "Contact form",
      title: "Get in touch",
      intro: "Send us a message and we will reply within one working day.",
      submitLabel: "Send message",
      successMessage: "Thank you! We got your message and will reply soon.",
      accent: "#4f46e5",
      fields: [
        f("name", "text", "Your name", { required: true, half: true, placeholder: "Full name" }),
        f("email", "email", "Email", { required: true, half: true, placeholder: "you@example.com" }),
        f("phone", "phone", "Phone", { placeholder: "+91 98765 43210" }),
        f("message", "textarea", "Message", { required: true, placeholder: "How can we help?" }),
      ],
    }),
  },
  {
    id: "enquiry",
    name: "Product / service enquiry",
    desc: "What they want, budget, how to reach them. Great for shops and services.",
    icon: "ShoppingBag",
    accent: "#0d9488",
    build: () => ({
      name: "Enquiry form",
      title: "Ask for a price",
      intro: "Tell us what you need and we will send you the best price.",
      submitLabel: "Send enquiry",
      successMessage: "Thanks! Your enquiry reached us. We will call or message you soon.",
      accent: "#0d9488",
      fields: [
        f("name", "text", "Your name", { required: true, half: true, placeholder: "Full name" }),
        f("phone", "phone", "Phone / WhatsApp", { required: true, half: true, placeholder: "+91 98765 43210" }),
        f("email", "email", "Email", { placeholder: "you@example.com" }),
        f("interest", "select", "Interested in", { required: true, options: ["Product", "Service", "Bulk order", "Something else"] }),
        f("quantity", "number", "Quantity", { half: true, placeholder: "1" }),
        f("budget", "radio", "Budget", { half: true, options: ["Under ₹5,000", "₹5,000 – ₹20,000", "Above ₹20,000"] }),
        f("contact_by", "checkbox", "Best way to reach you", { options: ["WhatsApp", "Phone call", "Email"] }),
        f("message", "textarea", "Details", { placeholder: "Size, colour, delivery city…" }),
      ],
    }),
  },
  {
    id: "appointment",
    name: "Appointment booking",
    desc: "Service, date and time. For salons, clinics, tutors and studios.",
    icon: "CalendarCheck",
    accent: "#db2777",
    build: () => ({
      name: "Booking form",
      title: "Book an appointment",
      intro: "Choose a service and a time that suits you. We will confirm by phone or WhatsApp.",
      submitLabel: "Request booking",
      successMessage: "Booking request sent! We will confirm your slot shortly.",
      accent: "#db2777",
      fields: [
        f("name", "text", "Your name", { required: true, half: true, placeholder: "Full name" }),
        f("phone", "phone", "Phone / WhatsApp", { required: true, half: true, placeholder: "+91 98765 43210" }),
        f("service", "select", "Service", { required: true, options: ["Consultation", "Regular visit", "Special package"] }),
        f("date", "date", "Preferred date", { required: true, half: true }),
        f("time", "time", "Preferred time", { half: true }),
        f("people", "number", "Number of people", { placeholder: "1" }),
        f("notes", "textarea", "Anything we should know?", { placeholder: "Optional" }),
        f("consent", "consent", "I agree to get booking updates on WhatsApp / SMS"),
      ],
    }),
  },
  {
    id: "feedback",
    name: "Feedback & review",
    desc: "Star rating, what they liked and their words. Collect reviews for your site.",
    icon: "Star",
    accent: "#ea580c",
    build: () => ({
      name: "Feedback form",
      title: "How did we do?",
      intro: "Your feedback helps us get better. It takes less than a minute.",
      submitLabel: "Send feedback",
      successMessage: "Thank you for your feedback! It means a lot to us.",
      accent: "#ea580c",
      fields: [
        f("rating", "rating", "Overall rating", { required: true }),
        f("liked", "checkbox", "What did you like?", { options: ["Quality", "Price", "Service", "Speed", "Staff"] }),
        f("recommend", "radio", "Would you recommend us?", { options: ["Yes, surely", "Maybe", "No"] }),
        f("review", "textarea", "Your review", { required: true, placeholder: "Tell us about your experience" }),
        f("name", "text", "Your name", { half: true, placeholder: "Shown with your review" }),
        f("email", "email", "Email", { half: true, placeholder: "Not shown to anyone" }),
        f("show_review", "consent", "You can show my review on your website"),
      ],
    }),
  },
  {
    id: "blank",
    name: "Blank form",
    desc: "Start from nothing and add only the fields you want.",
    icon: "FilePlusCorner",
    accent: "#7c3aed",
    build: () => ({
      name: "New form",
      title: "Your form title",
      intro: "",
      submitLabel: "Submit",
      successMessage: "Thank you! Your answer was sent.",
      accent: "#7c3aed",
      fields: [f("name", "text", "Your name", { required: true, placeholder: "Full name" })],
    }),
  },
];

/* ------------------------------------------------------------ answers */

export type FormValues = Record<string, string | string[]>;

/** The value of one answer as text: lists joined, ratings "4 / 5", ticks "Yes". */
export function valueText(field: FormField, v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v.join(", ");
  const s = (v ?? "").trim();
  if (field.type === "rating" && s) return `${s} / 5`;
  if (field.type === "consent") return s ? "Yes" : "No";
  return s;
}

/** First missing required field, or an empty string when the answers can be sent. */
export function missingField(form: Pick<FormDef, "fields">, values: FormValues): string {
  for (const field of form.fields) {
    if (!field.required || field.type === "heading") continue;
    const v = values[field.id];
    if (Array.isArray(v) ? v.length === 0 : !(v ?? "").trim()) return field.label;
  }
  return "";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A problem with one answer's format, or "". */
export function formatProblem(field: FormField, v: string): string {
  if (!v) return "";
  if (field.type === "email" && !EMAIL_RE.test(v)) return `${field.label}: please enter a valid email.`;
  if (field.type === "phone" && v.replace(/\D/g, "").length < 6) return `${field.label}: please enter a valid phone number.`;
  return "";
}

export function buildAnswers(form: Pick<FormDef, "fields">, values: FormValues): FormAnswer[] {
  return form.fields
    .filter((field) => field.type !== "heading")
    .map((field) => ({ id: field.id, label: field.label.slice(0, 200), value: valueText(field, values[field.id]).slice(0, 5000) }));
}

/* ------------------------------------------------------------ Firestore */

const millis = (v: unknown): number => (v as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;

function toForm(id: string, v: Record<string, unknown>): FormDef {
  return {
    id,
    owner: (v.owner as string) ?? "",
    name: (v.name as string) ?? "Form",
    title: (v.title as string) ?? "",
    intro: (v.intro as string) ?? "",
    submitLabel: (v.submitLabel as string) || "Submit",
    successMessage: (v.successMessage as string) || "Thank you! Your answer was sent.",
    accent: (v.accent as string) || "#4f46e5",
    fields: Array.isArray(v.fields) ? (v.fields as FormField[]) : [],
    active: v.active !== false,
    createdAt: millis(v.createdAt),
    updatedAt: millis(v.updatedAt),
  };
}

function db() {
  const d = getFirebaseDb();
  if (!d || !isFirebaseConfigured) throw new Error("Forms need the online version of MiniSites.");
  return d;
}

export async function listForms(uid: string): Promise<FormDef[]> {
  const snap = await getDocs(query(collection(db(), FORMS), where("owner", "==", uid)));
  return snap.docs.map((d) => toForm(d.id, d.data())).sort((a, b) => b.createdAt - a.createdAt);
}

const formCache = new Map<string, Promise<FormDef | null>>();

/** Any form by id (forms are public, like the website that shows them). */
export function getForm(id: string, fresh = false): Promise<FormDef | null> {
  if (!fresh && formCache.has(id)) return formCache.get(id)!;
  const p = getDoc(doc(db(), FORMS, id))
    .then((s) => (s.exists() ? toForm(s.id, s.data()) : null))
    .catch(() => null);
  formCache.set(id, p);
  return p;
}

function formPayload(form: Omit<FormDef, "id" | "createdAt" | "updatedAt">) {
  return {
    owner: form.owner,
    name: form.name.slice(0, 80),
    title: form.title.slice(0, 160),
    intro: form.intro.slice(0, 600),
    submitLabel: form.submitLabel.slice(0, 40),
    successMessage: form.successMessage.slice(0, 300),
    accent: form.accent,
    active: form.active,
    // Firestore does not store `undefined`; drop empty extras so the document stays small.
    fields: form.fields.slice(0, MAX_FIELDS).map((x) => {
      const out: FormField = { id: x.id, type: x.type, label: x.label.slice(0, 200) };
      if (x.placeholder) out.placeholder = x.placeholder.slice(0, 120);
      if (x.help) out.help = x.help.slice(0, 300);
      if (x.required) out.required = true;
      if (x.half) out.half = true;
      if (x.options?.length) out.options = x.options.map((o) => o.slice(0, 120)).slice(0, 30);
      return out;
    }),
  };
}

export async function createForm(uid: string, template: FormTemplate): Promise<FormDef> {
  const base = { ...template.build(), owner: uid, active: true };
  const ref = await addDoc(collection(db(), FORMS), { ...formPayload(base), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  const now = Date.now();
  return { ...base, id: ref.id, createdAt: now, updatedAt: now };
}

export async function duplicateForm(form: FormDef): Promise<FormDef> {
  const base = { ...form, name: `${form.name} (copy)`.slice(0, 80) };
  const ref = await addDoc(collection(db(), FORMS), { ...formPayload(base), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  const now = Date.now();
  return { ...base, id: ref.id, createdAt: now, updatedAt: now };
}

export async function saveForm(form: FormDef): Promise<void> {
  await setDoc(doc(db(), FORMS, form.id), { ...formPayload(form), updatedAt: serverTimestamp() }, { merge: true });
  formCache.delete(form.id);
}

/** Deletes the form and every entry it received. */
export async function deleteForm(uid: string, id: string): Promise<void> {
  const d = db();
  const snap = await getDocs(query(collection(d, ENTRIES), where("owner", "==", uid), where("formId", "==", id)));
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = writeBatch(d);
    snap.docs.slice(i, i + 400).forEach((x) => batch.delete(x.ref));
    await batch.commit();
  }
  await deleteDoc(doc(d, FORMS, id));
  formCache.delete(id);
}

export async function listEntries(uid: string): Promise<FormEntry[]> {
  const snap = await getDocs(query(collection(db(), ENTRIES), where("owner", "==", uid)));
  return snap.docs
    .map((d) => {
      const v = d.data();
      return {
        id: d.id,
        formId: (v.formId as string) ?? "",
        formName: (v.formName as string) ?? "Form",
        answers: Array.isArray(v.answers) ? (v.answers as FormAnswer[]) : [],
        source: (v.source as string) ?? "",
        read: v.read === true,
        createdAt: millis(v.createdAt),
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** Number of entries not opened yet (for the sidebar badge). */
export async function countUnread(uid: string): Promise<number> {
  const snap = await getCountFromServer(query(collection(db(), ENTRIES), where("owner", "==", uid), where("read", "==", false)));
  return snap.data().count;
}

export async function setEntryRead(id: string, read: boolean): Promise<void> {
  await updateDoc(doc(db(), ENTRIES, id), { read });
}

export async function deleteEntry(id: string): Promise<void> {
  await deleteDoc(doc(db(), ENTRIES, id));
}

/** Sends a visitor's answers (used by forms shown on MiniSites pages). */
export async function submitEntry(form: FormDef, values: FormValues): Promise<void> {
  await addDoc(collection(db(), ENTRIES), {
    formId: form.id,
    owner: form.owner,
    formName: form.name.slice(0, 80),
    answers: buildAnswers(form, values),
    source: typeof location !== "undefined" ? location.href.slice(0, 300) : "",
    read: false,
    createdAt: serverTimestamp(),
  });
}

/** Tells other parts of the dashboard (the sidebar badge) that entries changed. */
export function announceEntriesChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("ms-form-entries"));
}

/* ------------------------------------------------------------ code for other websites */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function embedCode(form: Pick<FormDef, "id">, theme: "light" | "dark" = "light"): string {
  return `<!-- MiniSites form: entries go to minisites.codelove.in → Forms → Entries -->
<div data-minisites-form="${form.id}"${theme === "dark" ? ' data-theme="dark"' : ""}></div>
<script src="${FORMS_SCRIPT_URL}" async></script>`;
}

/** Starting look for the own-design form; every rule only touches `.my-form`, so it can't change the rest of the page. */
export function ownFormCss(): string {
  return `<style>
  .my-form{--accent:#4f46e5;max-width:640px;margin:0 auto;padding:28px;display:grid;grid-template-columns:1fr 1fr;gap:16px;
    font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f172a;background:#fff;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 18px 50px -30px rgba(15,23,42,.45)}
  .my-form>*{grid-column:span 2;min-width:0;margin:0}
  .my-form .half{grid-column:span 1}
  .my-form h2{font-size:22px;line-height:1.25}
  .my-form h3{font-size:16px;padding-top:4px;border-bottom:1px solid #e2e8f0;padding-bottom:8px}
  .my-form>p{color:#64748b;font-size:14px;margin-top:-8px}
  .my-form label{display:block;font-size:14px;font-weight:600}
  .my-form input:not([type=radio]):not([type=checkbox]),.my-form select,.my-form textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px 14px;
    font:inherit;font-size:14px;color:inherit;background:#fff;border:1px solid #e2e8f0;border-radius:12px;outline:none}
  .my-form input:focus,.my-form select:focus,.my-form textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 25%,transparent)}
  .my-form textarea{min-height:110px;resize:vertical}
  .my-form fieldset{border:0;padding:0}
  .my-form legend{font-size:14px;font-weight:600;margin-bottom:6px;padding:0}
  .my-form fieldset label,.my-form label.tick{display:inline-flex;align-items:center;gap:8px;margin:0 8px 8px 0;padding:9px 14px;font-weight:500;border:1px solid #e2e8f0;border-radius:12px;cursor:pointer}
  .my-form label.tick{border:0;padding:0;font-weight:500}
  .my-form input[type=radio],.my-form input[type=checkbox]{accent-color:var(--accent);width:16px;height:16px;margin:0}
  .my-form button{height:48px;border:0;border-radius:12px;background:var(--accent);color:#fff;font:inherit;font-weight:700;cursor:pointer}
  .my-form button:hover{filter:brightness(1.1)}
  .my-form button:disabled{opacity:.6;cursor:wait}
  .my-form [data-minisites-status]{text-align:center;font-weight:600;color:var(--accent);margin:0}
  .my-form [data-minisites-status]:empty{display:none}
  @media(max-width:560px){.my-form{padding:20px}.my-form .half{grid-column:span 2}}
</style>`;
}

/** Plain HTML in the owner's own design: keep `data-minisites-submit` and the `name`s. */
export function ownHtmlCode(form: FormDef): string {
  const lines: string[] = [];
  lines.push(`<!-- Change the look in the <style> below as you like. Keep data-minisites-submit and every name="…". -->`);
  lines.push(ownFormCss());
  lines.push(``);
  lines.push(`<form data-minisites-submit="${form.id}" class="my-form" style="--accent:${form.accent}">`);
  if (form.title) lines.push(`  <h2>${esc(form.title)}</h2>`);
  if (form.intro) lines.push(`  <p>${esc(form.intro)}</p>`);
  for (const x of form.fields) {
    const req = x.required ? " required" : "";
    const ph = x.placeholder ? ` placeholder="${esc(x.placeholder)}"` : "";
    const label = esc(x.label) + (x.required ? " *" : "");
    const half = x.half ? ' class="half"' : "";
    switch (x.type) {
      case "heading":
        lines.push(`  <h3>${esc(x.label)}</h3>${x.help ? `\n  <p>${esc(x.help)}</p>` : ""}`);
        break;
      case "textarea":
        lines.push(`  <label${half}>${label}\n    <textarea name="${x.id}" rows="4"${ph}${req}></textarea>\n  </label>`);
        break;
      case "select":
        lines.push(
          `  <label${half}>${label}\n    <select name="${x.id}"${req}>\n      <option value="">Choose…</option>\n${(x.options ?? []).map((o) => `      <option>${esc(o)}</option>`).join("\n")}\n    </select>\n  </label>`,
        );
        break;
      case "radio":
      case "checkbox":
        lines.push(
          `  <fieldset${half}>\n    <legend>${label}</legend>\n${(x.options ?? [])
            .map((o, i) => `    <label><input type="${x.type}" name="${x.id}" value="${esc(o)}"${x.type === "radio" && i === 0 ? req : ""}> ${esc(o)}</label>`)
            .join("\n")}\n  </fieldset>`,
        );
        break;
      case "rating":
        lines.push(
          `  <fieldset${half}>\n    <legend>${label}</legend>\n${[1, 2, 3, 4, 5].map((n) => `    <label><input type="radio" name="${x.id}" value="${n}"${n === 1 ? req : ""}> ${n} ★</label>`).join("\n")}\n  </fieldset>`,
        );
        break;
      case "consent":
        lines.push(`  <label class="tick"><input type="checkbox" name="${x.id}" value="Yes"${req}> ${esc(x.label)}</label>`);
        break;
      default: {
        const type = { text: "text", email: "email", phone: "tel", number: "number", date: "date", time: "time", url: "url" }[x.type] ?? "text";
        lines.push(`  <label${half}>${label}\n    <input type="${type}" name="${x.id}"${ph}${req}>\n  </label>`);
      }
    }
  }
  lines.push(`  <button type="submit">${esc(form.submitLabel)}</button>`);
  lines.push(`  <p data-minisites-status></p>`);
  lines.push(`</form>`);
  lines.push(``);
  lines.push(`<!-- Sends the answers to MiniSites. Keep it once on the page. -->`);
  lines.push(`<script src="${FORMS_SCRIPT_URL}" async></script>`);
  return lines.join("\n");
}

/** For React, Vue, plain JS…: send any object of answers. */
export function jsCode(form: FormDef): string {
  const sample = form.fields
    .filter((x) => x.type !== "heading")
    .slice(0, 6)
    .map((x) => `  ${x.id}: ${x.type === "checkbox" ? `["${(x.options ?? ["Option"])[0]}"]` : x.type === "rating" ? `"5"` : `"…"`},`)
    .join("\n");
  return `<!-- 1. Load once, e.g. in index.html or your layout -->
<script src="${FORMS_SCRIPT_URL}" async></script>

// 2. Send the answers from your own form (React, Vue, plain JS…)
async function sendForm(answers) {
  // answers = {
${sample
  .split("\n")
  .map((l) => `  //${l}`)
  .join("\n")}
  // }
  await window.MiniSitesForms.send("${form.id}", answers);
  // Done: the entry is now in MiniSites → Forms → Entries
}`;
}

/** A prompt to paste into ChatGPT / Claude / Gemini together with the site's own code. */
export function aiPrompt(form: FormDef): string {
  const fields = form.fields
    .filter((x) => x.type !== "heading")
    .map((x) => {
      const opts = x.options?.length ? ` — choices: ${x.options.join(" | ")}` : "";
      const kind = x.type === "rating" ? "rating 1–5" : x.type === "consent" ? "tick box, value \"Yes\"" : FIELD_INFO[x.type].label.toLowerCase();
      return `- name="${x.id}" · ${x.label} · ${kind}${x.required ? " · required" : ""}${opts}`;
    })
    .join("\n");
  return `Add a "${form.title || form.name}" form to my website and connect it to MiniSites Forms.

Rules:
1. Design the form so it matches the rest of my site (same fonts, colours, buttons).
2. Put data-minisites-submit="${form.id}" on the <form> tag.
3. Use exactly these input names (the names must not change):
${fields}
4. Add this script once on the page, before </body>:
   <script src="${FORMS_SCRIPT_URL}" async></script>
5. Optional: add an element with the attribute data-minisites-status inside the form; the script writes "Sending…", the thank-you message or an error into it.
6. The script sends the answers itself (no backend, no API key). Do not add another submit handler that reloads the page.
   For React or other frameworks you can instead call: await window.MiniSitesForms.send("${form.id}", { ${form.fields
     .filter((x) => x.type !== "heading")
     .slice(0, 3)
     .map((x) => `${x.id}: "…"`)
     .join(", ")} })

Here is my website code:
`;
}

/** Entries as a CSV file (opens in Excel / Google Sheets). */
export function entriesCsv(entries: FormEntry[]): string {
  const labels: string[] = [];
  for (const e of entries) for (const a of e.answers) if (!labels.includes(a.label)) labels.push(a.label);
  const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [["Date", "Form", ...labels, "Page"].map(cell).join(",")];
  for (const e of entries) {
    const by = new Map(e.answers.map((a) => [a.label, a.value]));
    rows.push([new Date(e.createdAt || Date.now()).toLocaleString(), e.formName, ...labels.map((l) => by.get(l) ?? ""), e.source].map((s) => cell(String(s))).join(","));
  }
  return "\uFEFF" + rows.join("\r\n");
}
