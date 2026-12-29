/**
 * Where folder websites are kept.
 *
 * The site is one ZIP, cut into up to 4 Firestore documents (siteFiles/<uid>_<slot><n>), so a visitor
 * costs 1-4 reads however many files it has. There are two slots: a new version is written to the free
 * one and the website switches to it only when all of it is there. Browsers keep the last version they
 * loaded in IndexedDB.
 */

import { Bytes, deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase";
import { fileMap, MAX_SITE_BYTES, tooBig, type FileMap, type PreparedFolder } from "@/lib/folder-site";
import type { FolderSite } from "@/lib/types";
import { concat, makeZip, readZip } from "@/lib/zip";

const COLLECTION = "siteFiles";
const PART_BYTES = 900_000;
const MAX_PARTS = 4;
const MAX_UNPACKED = 40 * 1024 * 1024;

const partId = (site: Pick<FolderSite, "owner" | "slot">, n: number) => `${site.owner}_${site.slot}${n}`;

/* ------------------------------------------------------------ IndexedDB */

function idb<T>(store: "sites" | "handles", mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return new Promise((resolve) => {
    try {
      const open = indexedDB.open("minisites-folders", 1);
      open.onupgradeneeded = () => {
        open.result.createObjectStore("sites");
        open.result.createObjectStore("handles");
      };
      open.onerror = () => resolve(undefined);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction(store, mode);
        const req = run(tx.objectStore(store));
        tx.oncomplete = () => {
          db.close();
          resolve(req.result);
        };
        tx.onerror = tx.onabort = () => {
          db.close();
          resolve(undefined);
        };
      };
    } catch {
      resolve(undefined); // private windows: work without the cache
    }
  });
}

/* ------------------------------------------------------------ load */

const memory = new Map<string, Promise<FileMap | null>>();

async function fetchZip(site: FolderSite): Promise<Uint8Array | null> {
  const saved = await idb<{ v: string; zip: Uint8Array }>("sites", "readonly", (s) => s.get(site.owner));
  if (saved?.v === site.v) return saved.zip;
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) return null;
  const snaps = await Promise.all(Array.from({ length: site.parts }, (_, n) => getDoc(doc(db, COLLECTION, partId(site, n)))));
  const parts = snaps.map((s) => s.data() as { v: string; data: Bytes } | undefined);
  if (parts.some((p) => p?.v !== site.v)) return null; // replaced by a newer version meanwhile
  const zip = concat(parts.map((p) => (p as { data: Bytes }).data.toUint8Array()));
  void idb("sites", "readwrite", (s) => s.put({ v: site.v, zip }, site.owner));
  return zip;
}

/** The files of a folder site; null when this version is no longer there. */
export function loadFolderSite(site: FolderSite): Promise<FileMap | null> {
  const hit = memory.get(site.v);
  if (hit) return hit;
  const job = fetchZip(site).then(async (zip) => (zip ? fileMap(await readZip(zip, MAX_UNPACKED)) : null));
  memory.set(site.v, job);
  const forget = () => memory.delete(site.v);
  job.then((files) => !files && forget(), forget);
  return job;
}

export const folderZip = (site: FolderSite) => fetchZip(site);

/** Files that are not stored yet (pages the AI just wrote), under the version name `v`. */
export function rememberFiles(v: string, files: FileMap): void {
  memory.set(v, Promise.resolve(files));
}

/* ------------------------------------------------------------ save */

/** Packs a folder and makes it ready for the preview. Nothing is online yet. */
export async function packFolder(uid: string, folder: PreparedFolder, live?: FolderSite): Promise<{ site: FolderSite; zip: Uint8Array }> {
  const zip = await makeZip(folder.files);
  if (zip.length > MAX_SITE_BYTES) throw tooBig(folder.files, zip.length);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", zip as BufferSource));
  const v = [...digest.subarray(0, 10)].map((b) => b.toString(16).padStart(2, "0")).join("");
  memory.set(v, Promise.resolve(fileMap(folder.files)));
  const site: FolderSite = {
    owner: uid,
    slot: live?.slot === "a" ? "b" : "a",
    v,
    parts: Math.ceil(zip.length / PART_BYTES),
    bytes: zip.length,
    name: folder.name.slice(0, 80),
    home: folder.home,
    pages: folder.pages,
    text: folder.text,
    at: new Date().toISOString(),
  };
  return { site, zip };
}

/** Puts a packed site online. The website shows it once `site` is saved in the profile. */
export async function uploadFolder(site: FolderSite, zip: Uint8Array): Promise<void> {
  const db = getFirebaseDb();
  if (db && isFirebaseConfigured) {
    await Promise.all(
      Array.from({ length: site.parts }, (_, n) =>
        setDoc(doc(db, COLLECTION, partId(site, n)), {
          owner: site.owner,
          v: site.v,
          data: Bytes.fromUint8Array(zip.subarray(n * PART_BYTES, (n + 1) * PART_BYTES)),
        }),
      ),
    );
  }
  await idb("sites", "readwrite", (s) => s.put({ v: site.v, zip }, site.owner));
}

export async function deleteFolder(uid: string): Promise<void> {
  await idb("sites", "readwrite", (s) => s.delete(uid));
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) return;
  await Promise.all(
    (["a", "b"] as const).flatMap((slot) => Array.from({ length: MAX_PARTS }, (_, n) => deleteDoc(doc(db, COLLECTION, partId({ owner: uid, slot }, n))))),
  );
}

/* ------------------------------------------------------------ connected folder */

/** The parts of the File System Access API used here (Chrome and Edge on a computer). */
export interface FolderHandle {
  kind: "directory";
  name: string;
  values: () => AsyncIterable<FolderHandle | FileInFolder>;
  queryPermission: (o: { mode: "read" | "readwrite" }) => Promise<PermissionState>;
  requestPermission: (o: { mode: "read" | "readwrite" }) => Promise<PermissionState>;
  getDirectoryHandle: (name: string, o?: { create?: boolean }) => Promise<FolderHandle>;
  getFileHandle: (name: string, o?: { create?: boolean }) => Promise<FileInFolder>;
  removeEntry: (name: string) => Promise<void>;
}

export interface FileInFolder {
  kind: "file";
  name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }>;
}

export const savedHandle = (uid: string) => idb<FolderHandle>("handles", "readonly", (s) => s.get(uid));
export const saveHandle = (uid: string, handle: FolderHandle) => idb("handles", "readwrite", (s) => s.put(handle, uid));
export const forgetHandle = (uid: string) => idb("handles", "readwrite", (s) => s.delete(uid));
