/**
 * Pages the AI published that Website Builder has not stored yet: the public website shows them straight
 * from the MCP server, so the owner does not have to open anything.
 */

import { MCP_URL, isAiFile } from "@/lib/ai-connect";
import { loadFolderSite, rememberFiles } from "@/lib/folder-store";
import type { AppData, FolderSite } from "@/lib/types";

interface Live {
  at: string;
  files: Record<string, string>;
}

const titleOf = (html: string, path: string) =>
  /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1].trim() || path.replace(/\.html?$/i, "");

/** `data` with the AI's newer pages in place, or `data` itself when there is nothing newer. */
export async function withAiPages(data: AppData, uid: string): Promise<AppData> {
  const { profile } = data;
  if (!MCP_URL || !profile.aiDirect || profile.buildMode !== "folder") return data;
  const res = await fetch(`${MCP_URL}/live/${uid}`, { signal: AbortSignal.timeout(4000) }).catch(() => null);
  const live = res?.ok ? ((await res.json().catch(() => null)) as Live | null) : null;
  const stored = profile.folderSite;
  if (!live?.files?.["index.html"] || live.at <= (stored?.aiAt ?? "")) return data;

  const base = stored ? await loadFolderSite(stored).catch(() => null) : null;
  if (stored && !base) return data;
  // Photos and fonts stay; pages and styles are the AI's.
  const files = new Map([...(base ?? [])].filter(([path]) => !isAiFile(path)));
  const utf8 = new TextEncoder();
  for (const [path, content] of Object.entries(live.files)) files.set(path, utf8.encode(content));
  const v = `ai-${uid}-${live.at}`;
  rememberFiles(v, files);

  const pages = Object.keys(live.files)
    .filter((path) => /\.html?$/i.test(path))
    .sort()
    .map((path) => ({ path, title: titleOf(live.files[path], path) }));
  const site: FolderSite = {
    owner: uid,
    slot: stored?.slot ?? "a",
    v,
    parts: 0,
    bytes: stored?.bytes ?? 0,
    name: stored?.name ?? "ai-website",
    home: "index.html",
    pages,
    text: stored?.text ?? "",
    at: live.at,
    aiAt: live.at,
  };
  return { ...data, profile: { ...profile, folderSite: site } };
}
