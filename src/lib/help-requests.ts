"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";

/** "We'll build it for you": anyone who is stuck sends a request (no login), and the admin builds
 *  their MiniSites website and/or Link in Bio page for them. One `helpRequests/{id}` document per
 *  request; only the admin can read, update the status/note or delete them (see firestore.rules). */

export type HelpNeed = "website" | "linkinbio" | "both";
export type HelpSite = "minisites" | "linkinbio";
export type HelpStatus = "new" | "contacted" | "done" | "spam";

export interface HelpRequestInput {
  name: string;
  /** WhatsApp / phone number or email. */
  contact: string;
  need: HelpNeed;
  business?: string;
  details?: string;
  /** Hidden honeypot field: people leave it empty, bots fill it in. */
  website?: string;
}

export interface HelpRequest {
  id: string;
  name: string;
  contact: string;
  need: HelpNeed;
  business: string;
  details: string;
  site: HelpSite;
  page: string;
  status: HelpStatus;
  note: string;
  createdAt: number;
}

/** The admin account (same as isAdmin() in firestore.rules). */
export const ADMIN_EMAIL = "gowthamraje1221@gmail.com";

export function isAdminUser(user: { email?: string | null; emailVerified?: boolean } | null | undefined): boolean {
  return Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL && user.emailVerified !== false);
}

export const HELP_NEEDS: Array<{ value: HelpNeed; label: string }> = [
  { value: "website", label: "Website" },
  { value: "linkinbio", label: "Link in Bio page" },
  { value: "both", label: "Both" },
];

export const HELP_STATUSES: Array<{ value: HelpStatus; label: string; hint: string }> = [
  { value: "new", label: "New", hint: "Not answered yet" },
  { value: "contacted", label: "Contacted", hint: "Replied, waiting or building" },
  { value: "done", label: "Done", hint: "Site or page delivered" },
  { value: "spam", label: "Spam", hint: "Not a real request" },
];

export const NEED_LABEL: Record<HelpNeed, string> = { website: "Website", linkinbio: "Link in Bio page", both: "Website + Link in Bio" };
export const SITE_LABEL: Record<HelpSite, string> = { minisites: "MiniSites", linkinbio: "Link in Bio" };

const COLLECTION = "helpRequests";
export const MAX_NOTE = 1000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(contact: string): boolean {
  return EMAIL_RE.test(contact.trim());
}

/** Digits for a wa.me link, or "" when the contact is not a phone number (10 digits = India, +91 added). */
export function whatsappNumber(contact: string): string {
  const c = contact.trim();
  if (isEmail(c) || !/^[+\d\s().-]+$/.test(c)) return "";
  const digits = c.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

/** A problem with the form, or "" when it can be sent. */
export function helpProblem(input: HelpRequestInput): string {
  const name = input.name.trim();
  const contact = input.contact.trim();
  if (!name) return "Please tell us your name.";
  if (!contact) return "Please add your WhatsApp number or email so we can reply.";
  if (contact.length < 3 || (!isEmail(contact) && !whatsappNumber(contact))) return "Please enter a valid WhatsApp / phone number or email.";
  return "";
}

const clean = (s: string | undefined, max: number) => (s ?? "").trim().slice(0, max);

function db() {
  const d = getFirebaseDb();
  if (!d || !isFirebaseConfigured) throw new Error("Requests need the online version of MiniSites.");
  return d;
}

/** Sends a request. A filled honeypot pretends to work and sends nothing. */
export async function submitHelpRequest(input: HelpRequestInput, site: HelpSite = "minisites"): Promise<void> {
  if (input.website?.trim()) return;
  const problem = helpProblem(input);
  if (problem) throw new Error(problem);
  const need: HelpNeed = HELP_NEEDS.some((n) => n.value === input.need) ? input.need : "website";
  await addDoc(collection(db(), COLLECTION), {
    name: clean(input.name, 80),
    contact: clean(input.contact, 120),
    need,
    business: clean(input.business, 200),
    details: clean(input.details, 2000),
    site,
    page: typeof location !== "undefined" ? location.href.slice(0, 300) : "",
    status: "new",
    createdAt: serverTimestamp(),
  });
}

/* ------------------------------------------------------------ admin */

const millis = (v: unknown): number => (v as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Every request, newest first. Admin only. */
export async function listHelpRequests(): Promise<HelpRequest[]> {
  const snap = await getDocs(collection(db(), COLLECTION));
  return snap.docs
    .map((d) => {
      const v = d.data();
      const need = (["website", "linkinbio", "both"] as const).find((n) => n === v.need) ?? "website";
      const status = (["new", "contacted", "done", "spam"] as const).find((s) => s === v.status) ?? "new";
      return {
        id: d.id,
        name: str(v.name),
        contact: str(v.contact),
        need,
        business: str(v.business),
        details: str(v.details),
        site: v.site === "linkinbio" ? "linkinbio" : "minisites",
        page: str(v.page),
        status,
        note: str(v.note),
        createdAt: millis(v.createdAt),
      } satisfies HelpRequest;
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** Number of requests not answered yet (for the sidebar badge). Admin only. */
export async function countNewHelpRequests(): Promise<number> {
  const snap = await getCountFromServer(query(collection(db(), COLLECTION), where("status", "==", "new")));
  return snap.data().count;
}

export async function setHelpStatus(id: string, status: HelpStatus, note?: string): Promise<void> {
  await updateDoc(doc(db(), COLLECTION, id), note === undefined ? { status } : { status, note: note.slice(0, MAX_NOTE) });
}

export async function deleteHelpRequest(id: string): Promise<void> {
  await deleteDoc(doc(db(), COLLECTION, id));
}

/** Tells the sidebar badge that requests changed. */
export function announceHelpRequestsChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("ms-help-requests"));
}
