/**
 * "Connect AI": the owner's secret MCP address (mcp-worker/) and the document the AI writes into
 * (aiSites/<key>). Website Builder turns what arrives there into the website (components/builder/ai-connect.tsx).
 */

import { collection, deleteDoc, doc, onSnapshot, query, setDoc, updateDoc, where } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import type { FileMap } from "@/lib/folder-site";

/** Where mcp-worker is deployed. Empty: the feature is not shown. */
export const MCP_URL = "https://minisites-mcp.codelove.workers.dev";

const COLLECTION = "aiSites";
/** Same limit as the server and firestore.rules. */
const MAX_CHARS = 300_000;

export type TextFiles = Record<string, string>;

export interface AiSite {
  key: string;
  files: TextFiles;
  /** Files the AI removed. */
  deleted: string[];
  /** Goes up with every change; `applied` is the last one the website already has. */
  rev: number;
  applied: number;
  /** The files before the last change, for "Undo". */
  prev: TextFiles;
  at: string;
}

export const isAiFile = (path: string) => /\.(html?|css)$/i.test(path);
export const aiAddress = (key: string) => `${MCP_URL}/mcp/${key}`;

/** The pages and styles of a folder site, as the AI sees them. */
export function textFiles(files: FileMap): TextFiles {
  const utf8 = new TextDecoder();
  const out: TextFiles = {};
  for (const path of [...files.keys()].sort()) if (isAiFile(path)) out[path] = utf8.decode(files.get(path));
  return out;
}

export const sameFiles = (a: TextFiles, b: TextFiles) =>
  Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);

const ref = (key: string) => doc(getFirebaseDb()!, COLLECTION, key);

export function watchAiSite(uid: string, onChange: (site: AiSite | null) => void, onError: (err: unknown) => void): () => void {
  const db = getFirebaseDb();
  if (!db) return () => {};
  return onSnapshot(
    query(collection(db, COLLECTION), where("owner", "==", uid)),
    (snap) => {
      const found = snap.docs[0];
      if (!found) return onChange(null);
      const v = found.data();
      onChange({
        key: found.id,
        files: JSON.parse((v.data as string) || "{}") as TextFiles,
        deleted: JSON.parse((v.deleted as string) || "[]") as string[],
        rev: (v.rev as number) ?? 0,
        applied: (v.applied as number) ?? 0,
        prev: JSON.parse((v.prev as string) || "{}") as TextFiles,
        at: (v.at as string) ?? "",
      });
    },
    onError,
  );
}

const fit = (files: TextFiles) => {
  const data = JSON.stringify(files);
  if (data.length > MAX_CHARS) throw new Error("Your pages are too big for AI editing (300,000 characters).");
  return data;
};

export async function createAiSite(uid: string, username: string, files: TextFiles): Promise<void> {
  const key = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await setDoc(ref(key), { owner: uid, username, data: fit(files), prev: "", deleted: "[]", rev: 0, applied: 0, at: new Date().toISOString() });
}

/** The website changed some other way: show the AI the files as they are now. */
export const mirrorAiSite = (site: AiSite, files: TextFiles) =>
  updateDoc(ref(site.key), { data: fit(files), deleted: "[]", rev: site.rev + 1, applied: site.rev + 1 });

/** Puts back the files as they were before the last change; calling it again redoes the change. */
export const revertAiSite = (site: AiSite) =>
  updateDoc(ref(site.key), {
    data: fit(site.prev),
    prev: JSON.stringify(site.files),
    deleted: JSON.stringify(Object.keys(site.files).filter((path) => !(path in site.prev))),
    rev: site.rev + 1,
    at: new Date().toISOString(),
  });

export const markApplied = (site: AiSite) => updateDoc(ref(site.key), { applied: site.rev, deleted: "[]" });

export const removeAiSite = (site: AiSite) => deleteDoc(ref(site.key));
