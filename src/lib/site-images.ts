"use client";

import { useEffect, useSyncExternalStore } from "react";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { BRAND } from "./constants";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";

/** Site photos live in Firestore, one document per photo (`siteImages/{id}`), so the site
 *  document itself stays small. Pages store a reference like `fsimg://<id>`; people writing their
 *  own code use the same photo as https://minisites.codelove.in/img/<id>.webp. */

export const MAX_IMAGES = 20;
/** The one place the photo size limit is set. New uploads must be this size or less; older,
 *  bigger photos keep working. (Firestore rules stay looser, so this is a client-side rule.) */
export const MAX_IMAGE_KB = 20;
export const MAX_IMAGE_BYTES = MAX_IMAGE_KB * 1024;
/** "20 KB", for user-facing text. */
export const MAX_IMAGE_LABEL = `${MAX_IMAGE_KB} KB`;
export const ALLOWED_TYPES = ["image/jpeg", "image/webp"];
/** Value for <input type="file" accept>. */
export const ACCEPT_IMAGES = "image/jpeg,image/webp,.jpg,.jpeg,.webp";
export const COMPRESS_URL = "https://toolkit.codelove.in/tools/image-tools/image-compressor";
export const RESIZE_URL = "https://toolkit.codelove.in/tools/image-tools/image-resizer";
const REF = "fsimg://";
const IMG_BASE = `${BRAND.url}/img/`;
const COLLECTION = "siteImages";

export interface SiteImage {
  id: string;
  ref: string;
  data: string;
  bytes: number;
  name: string;
}

/** Address of a photo for HTML, CSS, JSX and Markdown. Mini sites swap it for the photo itself. */
export function imageUrl(img: SiteImage): string {
  return img.id ? `${IMG_BASE}${img.id}.${img.data.startsWith("data:image/webp") ? "webp" : "jpg"}` : img.data;
}

/** Alt text from the file name: "shop-front.webp" -> "shop front". */
export function imageAlt(img: SiteImage): string {
  return img.name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim() || "Photo";
}

export type ImageCheck = { ok: true } | { ok: false; reason: "type" | "size"; message: string };

/** Readable size: "18.4 KB" near the limit, "240 KB", "3.2 MB". */
export function formatKb(bytes: number): string {
  const kb = bytes / 1024;
  if (kb >= 1024) return `${(kb / 1024).toFixed(1).replace(/\.0$/, "")} MB`;
  if (kb >= 100) return `${Math.round(kb)} KB`;
  return `${Math.max(0.1, Math.ceil(kb * 10) / 10).toFixed(1).replace(/\.0$/, "")} KB`;
}

/** Only small JPG / WebP files are accepted; bigger ones should be compressed first. */
export function checkImage(file: File): ImageCheck {
  if (!ALLOWED_TYPES.includes(file.type)) {
    const ext = (file.name.split(".").pop() || file.type || "this").toUpperCase();
    return { ok: false, reason: "type", message: `${ext} files are not allowed. Please use a JPG or WebP photo.` };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, reason: "size", message: `This photo is ${formatKb(file.size)}. Photos must be ${MAX_IMAGE_LABEL} or less.` };
  }
  return { ok: true };
}

export function isImageRef(value: string | undefined): boolean {
  return Boolean(value && value.startsWith(REF));
}

function readDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("Could not read the file"));
    r.onload = () => resolve(r.result as string);
    r.readAsDataURL(file);
  });
}

/* ------------------------------------------------------------ resolver cache */

const cache = new Map<string, string>(); // id -> data URL ("" = missing)
const pending = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

function remember(id: string, data: string) {
  cache.set(id, data);
  emit();
}

function fetchIds(ids: string[]) {
  const db = getFirebaseDb();
  if (!db) return;
  for (const id of ids) {
    if (cache.has(id) || pending.has(id)) continue;
    pending.add(id);
    getDoc(doc(db, COLLECTION, id))
      .then((snap) => cache.set(id, (snap.exists() && (snap.data().data as string)) || ""))
      .catch(() => cache.set(id, ""))
      .finally(() => {
        pending.delete(id);
        emit();
      });
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getVersion = () => version;

const REF_RE = /(?:fsimg:\/\/|https:\/\/minisites\.codelove\.in\/img\/)([A-Za-z0-9_-]+)(?:\.(?:jpg|webp))?/g;

const hasRef = (s: string) => s.includes(REF) || s.includes(IMG_BASE);

/** True while photos used in these texts are still on their way. */
export function photosLoading(texts: string[]): boolean {
  if (!isFirebaseConfigured) return false;
  return texts.some((s) => hasRef(s) && [...s.matchAll(REF_RE)].some((m) => !cache.has(m[1])));
}

/** Swaps photo addresses for the photos, e.g. for a downloaded file that must work on its own. */
export async function embedPhotos(text: string): Promise<string> {
  const db = getFirebaseDb();
  const ids = [...new Set([...text.matchAll(REF_RE)].map((m) => m[1]))].filter((id) => !cache.has(id));
  if (db) {
    await Promise.all(
      ids.map(async (id) => {
        const snap = await getDoc(doc(db, COLLECTION, id));
        cache.set(id, (snap.exists() && (snap.data().data as string)) || "");
      }),
    );
  }
  return text.replace(REF_RE, (whole, id: string) => cache.get(id) || whole);
}

function swapRefs<T>(value: T, missing: string[]): T {
  if (typeof value === "string") {
    if (!hasRef(value)) return value;
    return value.replace(REF_RE, (_, id: string) => {
      const hit = cache.get(id);
      if (hit === undefined) missing.push(id);
      return hit ?? "";
    }) as T;
  }
  if (Array.isArray(value)) return value.map((v) => swapRefs(v, missing)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = swapRefs(v, missing);
    return out as T;
  }
  return value;
}

/** Returns a copy of `data` with every `fsimg://` reference swapped for its photo. */
export function useResolvedImages<T>(data: T): T {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  const missing: string[] = [];
  const out = swapRefs(data, missing);
  const key = [...new Set(missing)].join(",");
  useEffect(() => {
    if (key) fetchIds(key.split(","));
  }, [key]);
  return out;
}

/** The displayable src of one image value (a reference, a link or a data URL). */
export function useImageSrc(value: string | undefined): string {
  return useResolvedImages(value ?? "");
}

/* ------------------------------------------------------------ library */

export async function listSiteImages(uid: string): Promise<SiteImage[]> {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) return [];
  const snap = await getDocs(query(collection(db, COLLECTION), where("owner", "==", uid)));
  const rows = snap.docs.map((d) => {
    const v = d.data();
    cache.set(d.id, v.data as string);
    const image: SiteImage = { id: d.id, ref: `${REF}${d.id}`, data: v.data as string, bytes: (v.bytes as number) ?? 0, name: (v.name as string) ?? "" };
    return { image, at: (v.createdAt?.toMillis?.() as number | undefined) ?? 0 };
  });
  emit();
  return rows.sort((a, b) => b.at - a.at).map((r) => r.image);
}

/** Saves a checked photo and returns its reference. Without Firebase (local mode) the photo is kept inline. */
export async function uploadSiteImage(uid: string, file: File, count: number): Promise<SiteImage> {
  const check = checkImage(file);
  if (!check.ok) throw new Error(check.message);
  if (count >= MAX_IMAGES) throw new Error(`You can keep up to ${MAX_IMAGES} photos. Delete one to add another.`);
  const data = await readDataUrl(file);
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) return { id: "", ref: data, data, bytes: file.size, name: file.name };
  const created = await addDoc(collection(db, COLLECTION), {
    owner: uid,
    data,
    bytes: file.size,
    type: file.type,
    name: file.name.slice(0, 120),
    createdAt: serverTimestamp(),
  });
  remember(created.id, data);
  return { id: created.id, ref: `${REF}${created.id}`, data, bytes: file.size, name: file.name };
}

export async function deleteSiteImage(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await deleteDoc(doc(db, COLLECTION, id));
  remember(id, "");
}
