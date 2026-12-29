"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  FolderSync,
  FolderUp,
  Loader2,
  Radio,
  Trash2,
  Unplug,
  UploadCloud,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/lib/auth-context";
import {
  FolderError,
  isJunk,
  MAX_FOLDER_IMAGES,
  MAX_PAGES,
  MAX_SOURCE_BYTES,
  prepareFolder,
  prettyPath,
  type PreparedFolder,
  type SourceFile,
} from "@/lib/folder-site";
import { deleteFolder, folderZip, forgetHandle, loadFolderSite, packFolder, savedHandle, saveHandle, uploadFolder, type FolderHandle } from "@/lib/folder-store";
import { readZip } from "@/lib/zip";
import { AiConnect, NeedsPermission } from "@/components/builder/ai-connect";
import { isAiFile, type AiSite } from "@/lib/ai-connect";
import { cn } from "@/lib/utils";
import type { AppData, FolderSite } from "@/lib/types";

interface Staged {
  site: FolderSite;
  zip: Uint8Array;
  folder: PreparedFolder;
  handle?: FolderHandle;
}

const SYNC_MS = 2000;
const HOST = "minisites.codelove.in";

const canConnect = () => typeof window !== "undefined" && "showDirectoryPicker" in window;

const fromFile = (path: string, file: File): SourceFile => ({
  path,
  size: file.size,
  stamp: `${file.size}-${file.lastModified}`,
  read: async () => new Uint8Array(await file.arrayBuffer()),
});

async function walkHandle(dir: FolderHandle, base = ""): Promise<SourceFile[]> {
  const out: SourceFile[] = [];
  for await (const entry of dir.values()) {
    const path = base + entry.name;
    if (isJunk(path)) continue;
    if (entry.kind === "directory") out.push(...(await walkHandle(entry, `${path}/`)));
    else out.push(fromFile(path, await entry.getFile()));
  }
  return out;
}

async function walkEntry(entry: FileSystemEntry, base = ""): Promise<SourceFile[]> {
  const path = base + entry.name;
  if (isJunk(path)) return [];
  if (entry.isFile) return [fromFile(path, await new Promise<File>((ok, no) => (entry as FileSystemFileEntry).file(ok, no)))];
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  const out: SourceFile[] = [];
  for (;;) {
    // readEntries gives at most 100 at a time.
    const batch = await new Promise<FileSystemEntry[]>((ok, no) => reader.readEntries(ok, no));
    if (!batch.length) return out;
    for (const e of batch) out.push(...(await walkEntry(e, `${path}/`)));
  }
}

const withoutTop = (files: SourceFile[]) => files.map((f) => ({ ...f, path: f.path.slice(f.path.indexOf("/") + 1) }));

const signature = (files: SourceFile[]) => files.map((f) => `${f.path}|${f.stamp}`).sort().join("\n");

function reason(err: unknown): string {
  if (err instanceof FolderError) return err.message;
  if ((err as { code?: string })?.code === "permission-denied") return "Folder websites are not switched on for this account yet. Please try again later.";
  return err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.";
}

/** Writes the AI's pages into the connected folder, next to its index.html. */
async function writeToFolder(handle: FolderHandle, ai: AiSite) {
  const homes = (await walkHandle(handle)).map((f) => f.path).filter((p) => /(^|\/)index\.html?$/i.test(p));
  const home = homes.sort((a, b) => a.split("/").length - b.split("/").length || a.length - b.length)[0] ?? "index.html";
  const base = home.split("/").slice(0, -1);
  const locate = async (path: string, create: boolean) => {
    const parts = [...base, ...path.split("/")];
    const name = parts.pop() as string;
    let dir = handle;
    for (const part of parts) dir = await dir.getDirectoryHandle(part, { create });
    return { dir, name };
  };
  for (const [path, content] of Object.entries(ai.files)) {
    const { dir, name } = await locate(path, true);
    const file = await dir.getFileHandle(name, { create: true });
    if ((await (await file.getFile()).text()) === content) continue;
    const out = await file.createWritable();
    await out.write(content);
    await out.close();
  }
  for (const path of ai.deleted.filter(isAiFile)) {
    await locate(path, false)
      .then(({ dir, name }) => dir.removeEntry(name))
      .catch(() => {}); // already gone
  }
}

/** A ticker in a worker: browsers slow down timers of a tab that is in the background. */
function startTicker(fn: () => void): () => void {
  const url = URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${SYNC_MS})`], { type: "text/javascript" }));
  const worker = new Worker(url);
  worker.onmessage = fn;
  return () => {
    worker.terminate();
    URL.revokeObjectURL(url);
  };
}

/** Upload a folder or ZIP of pages, or keep a folder connected so every save goes online. */
export function FolderStudio({
  data,
  update,
  onPreview,
}: {
  data: AppData;
  update: (fn: (prev: AppData) => AppData) => void;
  /** The version waiting to be published, for the preview next to it. */
  onPreview: (site: FolderSite | null) => void;
}) {
  const { user } = useAuth();
  const uid = user?.uid ?? "";
  const { profile } = data;
  const site = profile.folderSite;
  const isLive = profile.buildMode === "folder" && Boolean(site);

  const [staged, setStaged] = useState<Staged | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [handle, setHandle] = useState<FolderHandle | null>(null);
  const [connected, setConnected] = useState(false);
  const [syncedAt, setSyncedAt] = useState("");
  const [syncError, setSyncError] = useState("");
  const [copied, setCopied] = useState("");
  // Read after the first render: the server does not know the browser.
  const [syncable, setSyncable] = useState(false);
  const folderInput = useRef<HTMLInputElement>(null);
  const zipInput = useRef<HTMLInputElement>(null);
  const current = useRef(site);
  const { confirm, dialog } = useConfirm();
  const { showToast } = useToast();

  useEffect(() => {
    current.current = site;
  }, [site]);

  useEffect(() => {
    setSyncable(canConnect());
    folderInput.current?.setAttribute("webkitdirectory", "");
  }, []);

  useEffect(() => {
    onPreview(staged?.site ?? null);
  }, [staged, onPreview]);

  useEffect(() => {
    if (!uid || !canConnect()) return;
    let on = true;
    void savedHandle(uid).then(async (h) => {
      if (!h || !on) return;
      setHandle(h);
      if ((await h.queryPermission({ mode: "read" })) === "granted" && on) setConnected(true);
    });
    return () => {
      on = false;
    };
  }, [uid]);

  const save = useCallback(
    (next: FolderSite, goLive: boolean) => {
      const site = { ...next, aiAt: next.aiAt ?? current.current?.aiAt };
      current.current = site;
      update((prev) => ({ ...prev, profile: { ...prev.profile, folderSite: site, ...(goLive ? { buildMode: "folder" as const } : {}) } }));
    },
    [update],
  );

  /* ------------------------------------------------------------ choose */

  const open = async (name: string, load: () => Promise<SourceFile[]>, from?: FolderHandle) => {
    setError("");
    setBusy("Reading your files…");
    try {
      const folder = await prepareFolder(name, await load());
      const packed = await packFolder(uid, folder, current.current);
      setStaged({ ...packed, folder, handle: from });
    } catch (err) {
      setStaged(null);
      setError(reason(err));
    } finally {
      setBusy("");
    }
  };

  const openZip = (file: File) =>
    open(file.name.replace(/\.zip$/i, ""), async () => {
      if (file.size > MAX_SOURCE_BYTES) throw new FolderError("This ZIP file is too big. Remove files your website does not use.");
      const files = await readZip(new Uint8Array(await file.arrayBuffer()), MAX_SOURCE_BYTES, (p) => !isJunk(p));
      return files.map((f) => ({ path: f.path, size: f.data.length, read: async () => f.data }));
    });

  const connect = async () => {
    let picked: FolderHandle;
    try {
      picked = await (window as unknown as { showDirectoryPicker: (o: object) => Promise<FolderHandle> }).showDirectoryPicker({ id: "minisites", mode: "read" });
    } catch {
      return; // closed the window
    }
    await open(picked.name, () => walkHandle(picked), picked);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const entry = e.dataTransfer.items[0]?.webkitGetAsEntry?.();
    const file = e.dataTransfer.files[0];
    if (entry?.isDirectory) void open(entry.name, async () => withoutTop(await walkEntry(entry)));
    else if (file && /\.zip$/i.test(file.name)) void openZip(file);
    else setError("Drop a folder or a .zip file here.");
  };

  /* ------------------------------------------------------------ publish */

  const publish = async () => {
    if (!staged) return;
    setBusy("Putting your website online…");
    setError("");
    try {
      if (staged.site.v !== current.current?.v) {
        await uploadFolder(staged.site, staged.zip);
        save(staged.site, true);
      } else save(current.current, true);
      if (staged.handle) {
        await saveHandle(uid, staged.handle);
        setHandle(staged.handle);
        setConnected(true);
        setSyncError("");
      } else if (handle) await disconnect(false);
      setStaged(null);
      showToast("Your website is live");
    } catch (err) {
      setError(reason(err));
    } finally {
      setBusy("");
    }
  };

  const disconnect = async (tell = true) => {
    await forgetHandle(uid);
    setHandle(null);
    setConnected(false);
    setSyncError("");
    if (tell) showToast("Folder disconnected. Your website stays online.");
  };

  const reconnect = async () => {
    if (handle && (await handle.requestPermission({ mode: "read" })) === "granted") setConnected(true);
  };

  /* ------------------------------------------------------------ connected folder */

  const working = Boolean(staged) || Boolean(busy);
  useEffect(() => {
    if (!connected || !handle || working || !uid) return;
    let on = true;
    let running = false;
    let seen = "";
    let done = "";
    const check = async () => {
      if (running) return;
      running = true;
      try {
        const files = await walkHandle(handle);
        const now = signature(files);
        const settled = now === seen; // the editor has finished saving
        seen = now;
        if (!on || now === done || !settled) return;
        done = now;
        const folder = await prepareFolder(handle.name, files);
        const { site: next, zip } = await packFolder(uid, folder, current.current);
        if (!on) return;
        if (next.v !== current.current?.v) {
          await uploadFolder(next, zip);
          if (!on) return;
          save(next, false);
          setSyncedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }));
        }
        setSyncError("");
      } catch (err) {
        if (!on) return;
        if ((err as DOMException)?.name === "NotAllowedError") setConnected(false);
        else if ((err as DOMException)?.name === "NotFoundError") {
          done = ""; // a file was moved while reading: look again at the next tick
          setSyncError("The folder is being changed or was moved. Checking again…");
        } else setSyncError(reason(err));
      } finally {
        running = false;
      }
    };
    const stop = startTicker(() => void check());
    return () => {
      on = false;
      stop();
    };
  }, [connected, handle, working, uid, save]);

  /* ------------------------------------------------------------ AI */

  const applyAi = async (ai: AiSite) => {
    if (handle) {
      if ((await handle.queryPermission({ mode: "readwrite" })) !== "granted") throw new NeedsPermission();
      await writeToFolder(handle, ai);
      // Remember that the website has this AI change, so later edits of yours are not covered by it.
      if (current.current) save({ ...current.current, aiAt: ai.at }, false);
      setConnected(true); // the folder watcher publishes it
      return;
    }
    // No folder connected: the published files, with the AI's pages and styles in place of the old ones.
    const before = current.current ? await loadFolderSite(current.current) : null;
    if (current.current && !before) throw new Error("Could not read your current website. Please try again.");
    const files = new Map([...(before ?? [])].filter(([path]) => !isAiFile(path)));
    const utf8 = new TextEncoder();
    for (const [path, content] of Object.entries(ai.files)) files.set(path, utf8.encode(content));
    const source = [...files].map(([path, bytes]) => ({ path, size: bytes.length, read: async () => bytes }));
    const folder = await prepareFolder(current.current?.name ?? "ai-website", source);
    const { site: next, zip } = await packFolder(uid, folder, current.current);
    if (next.v !== current.current?.v) await uploadFolder(next, zip);
    save({ ...next, aiAt: ai.at }, profile.buildMode === "folder" || !current.current);
  };

  const allowWriting = async () => Boolean(handle) && (await handle!.requestPermission({ mode: "readwrite" })) === "granted";

  /* ------------------------------------------------------------ site actions */

  const download = async () => {
    if (!site) return;
    setBusy("Getting your files…");
    const zip = await folderZip(site).catch(() => null);
    setBusy("");
    if (!zip) {
      showToast("Could not get your files. Please try again.");
      return;
    }
    const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: "application/zip" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.username || "website"}.zip`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const remove = async () => {
    const ok = await confirm({
      title: "Remove this folder website?",
      message: `${isLive ? "Visitors will see your template website again. " : ""}The uploaded pages and photos are deleted from MiniSites. The folder on your computer is not touched. To keep a copy, download the ZIP first.`,
      confirmLabel: "Remove website",
    });
    if (!ok) return;
    if (handle) await disconnect(false);
    current.current = undefined;
    update((prev) => ({ ...prev, profile: { ...prev.profile, folderSite: undefined, buildMode: prev.profile.buildMode === "folder" ? "template" : prev.profile.buildMode } }));
    await deleteFolder(uid).catch(() => {});
    showToast("Folder website removed");
  };

  const address = (path: string, home: string) => {
    const p = prettyPath(path, home);
    return `/${profile.username}${p ? `/${p}` : ""}`;
  };

  const pageList = (s: FolderSite, linked: boolean) => (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
      {s.pages.map((p) => {
        const to = address(p.path, s.home);
        return (
          <li key={p.path} className="flex items-center gap-3 px-3.5 py-2.5">
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {p.title}
                {p.path === s.home && <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">Home</span>}
              </span>
              <span className="block truncate font-mono text-[11px] text-muted-foreground">
                {p.path} → {profile.username ? HOST + to : "yourname" + to.slice(1)}
              </span>
            </span>
            {linked && profile.username && (
              <>
                <button
                  type="button"
                  title="Copy link"
                  aria-label={`Copy link of ${p.title}`}
                  className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`https://${HOST}${encodeURI(to)}`);
                    setCopied(p.path);
                    window.setTimeout(() => setCopied(""), 1200);
                  }}
                >
                  {copied === p.path ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </button>
                <a href={to} target="_blank" rel="noopener" title="Open page" aria-label={`Open ${p.title}`} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );

  const note = (title: string, rows: ReactNode[]) => (
    <details className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
      <summary className="cursor-pointer font-semibold">{title}</summary>
      <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto">
        {rows.map((r, i) => (
          <li key={i} className="break-words">
            {r}
          </li>
        ))}
      </ul>
    </details>
  );

  return (
    <Card className="space-y-5 p-4 sm:p-5">
      {dialog}
      <AiConnect
        uid={uid}
        username={profile.username}
        site={site}
        busy={Boolean(staged) || Boolean(busy)}
        apply={applyAi}
        allow={allowWriting}
        direct={profile.aiDirect === true && profile.buildMode === "folder"}
        setDirect={(on) => update((prev) => ({ ...prev, profile: { ...prev.profile, aiDirect: on, ...(on ? { buildMode: "folder" as const } : {}) } }))}
      />
      <input
        ref={folderInput}
        type="file"
        multiple
        className="hidden"
        aria-label="Website folder"
        onChange={(e) => {
          const list = [...(e.target.files ?? [])];
          e.target.value = "";
          if (!list.length) return;
          const name = list[0].webkitRelativePath.split("/")[0] || "website";
          void open(name, async () => withoutTop(list.map((f) => fromFile(f.webkitRelativePath || `x/${f.name}`, f))));
        }}
      />
      <input
        ref={zipInput}
        type="file"
        accept=".zip"
        className="hidden"
        aria-label="Website ZIP"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void openZip(file);
        }}
      />

      {error && (
        <p role="alert" className="flex gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-600 dark:text-red-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span className="min-w-0 break-words">{error}</span>
        </p>
      )}

      {staged ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Check your website</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {staged.folder.pages.length} {staged.folder.pages.length === 1 ? "page" : "pages"}, {staged.folder.files.length} files, {Math.max(1, Math.round(staged.site.bytes / 1024))} KB from{" "}
              <span className="font-semibold text-foreground">{staged.folder.name}</span>. Click through it in the preview, then publish.
            </p>
          </div>
          {pageList(staged.site, false)}
          {staged.folder.missing.length > 0 &&
            note(
              `${staged.folder.missing.length} ${staged.folder.missing.length === 1 ? "file is" : "files are"} missing from the folder`,
              staged.folder.missing.map((m) => (
                <>
                  <span className="font-mono">{m.ref}</span> used in {m.page}
                </>
              )),
            )}
          {staged.folder.skipped.length > 0 &&
            note(
              `${staged.folder.skipped.length} ${staged.folder.skipped.length === 1 ? "file was" : "files were"} left out`,
              staged.folder.skipped.map((s) => (
                <>
                  <span className="font-mono">{s.path}</span>: {s.why}
                </>
              )),
            )}
          {staged.folder.shrunk > 0 && (
            <p className="text-xs text-muted-foreground">
              {staged.folder.shrunk} big {staged.folder.shrunk === 1 ? "photo was" : "photos were"} made smaller so pages open fast. Your own files are not changed.
            </p>
          )}
          {!isLive && (Boolean(data.sections?.length) || profile.buildMode === "custom") ? (
            <p className="text-xs text-muted-foreground">Visitors will see this folder in place of your current website. The current one stays saved.</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" disabled={Boolean(busy)} onClick={() => void publish()}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radio className="h-4 w-4" />} {busy || (staged.handle ? "Publish and stay connected" : "Publish website")}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => setStaged(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          {site && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
                    <span className="truncate">{site.name}</span>
                    <span className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold", isLive ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground")}>
                      {isLive && <span className="h-1.5 w-1.5 rounded-full bg-current" />} {isLive ? "Live" : "Saved"}
                    </span>
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {site.pages.length} {site.pages.length === 1 ? "page" : "pages"} · {Math.max(1, Math.round(site.bytes / 1024))} KB · updated {new Date(site.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!isLive && (
                    <Button type="button" size="sm" onClick={() => save(site, true)}>
                      <Radio className="h-3.5 w-3.5" /> Make live
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void download()}>
                    <Download className="h-3.5 w-3.5" /> Download ZIP
                  </Button>
                  <Button type="button" size="sm" variant="ghost" className="px-2.5" title="Remove this website" aria-label="Remove this website" onClick={() => void remove()}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>

              {!profile.username && (
                <p className="rounded-xl border border-primary/30 bg-primary/5 px-3.5 py-3 text-xs">
                  Your website needs an address.{" "}
                  <Link href="/dashboard/profile" className="font-semibold text-primary hover:underline">
                    Choose your username
                  </Link>
                </p>
              )}

              {handle && (
                <div className={cn("flex flex-wrap items-center gap-3 rounded-xl border px-3.5 py-3", connected && !syncError ? "border-emerald-500/30 bg-emerald-500/10" : "border-amber-500/30 bg-amber-500/10")}>
                  <FolderSync className={cn("h-5 w-5 shrink-0", connected && !syncError ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")} />
                  <p className="min-w-[200px] flex-1 text-xs leading-relaxed" aria-live="polite">
                    <span className="font-semibold">{connected ? `Connected to ${handle.name}` : `${handle.name} is paused`}</span>
                    <br />
                    <span className="text-muted-foreground">
                      {!connected
                        ? "Your browser needs your OK again to read this folder."
                        : syncError || `Save a file and your website updates by itself. Keep this page open while you work.${syncedAt ? ` Last update ${syncedAt}.` : ""}`}
                    </span>
                  </p>
                  {!connected && (
                    <Button type="button" size="sm" className="h-8" onClick={() => void reconnect()}>
                      Reconnect
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="outline" className="h-8" onClick={() => void disconnect()}>
                    <Unplug className="h-3.5 w-3.5" /> Disconnect
                  </Button>
                </div>
              )}

              {pageList(site, isLive)}
            </div>
          )}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn("rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors", dragging ? "border-primary bg-primary/10" : "border-border bg-background")}
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <UploadCloud className="h-6 w-6" />}
            </span>
            <h2 className="mt-4 text-base font-bold">{busy || (site ? "Upload a new version" : "Upload your website folder")}</h2>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
              index.html becomes your home page and links to the other pages, CSS and photos keep working. Drop a folder or ZIP here, or choose one.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button type="button" size="sm" disabled={Boolean(busy)} onClick={() => folderInput.current?.click()}>
                <FolderUp className="h-4 w-4" /> Upload folder
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => zipInput.current?.click()}>
                <FileArchive className="h-4 w-4" /> Upload ZIP
              </Button>
              {syncable && !handle && (
                <Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void connect()}>
                  <FolderSync className="h-4 w-4" /> Connect folder
                </Button>
              )}
            </div>
            <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-muted-foreground">
              {handle
                ? "Uploading a folder or ZIP here disconnects the connected folder."
                : syncable
                ? "Connect folder: every time you save a file in it, your live website updates. Works while this page is open."
                : "To update your website by saving files in a folder, open this page in Chrome or Edge on a computer."}
            </p>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Up to {MAX_PAGES} pages, {MAX_FOLDER_IMAGES} images and 3 MB. HTML and CSS pages only: no .js files, Next.js, React, PHP or databases.
          </p>
        </>
      )}
    </Card>
  );
}
