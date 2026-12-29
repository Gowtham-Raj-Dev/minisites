"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  Atom,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  FileText,
  FileUp,
  ImageIcon,
  Files,
  Link2,
  Plus,
  Radio,
  Scissors,
  Search,
  Trash2,
  Wand2,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { FindBar, FindMarks, findMatches } from "@/components/builder/code-find";
import { CodeImages } from "@/components/builder/code-images";
import { buildCodeDoc } from "@/components/site/code-frame";
import { CODE_SNIPPETS, CODE_VARIABLES } from "@/lib/code-snippets";
import {
  BLANK_FILES,
  CODE_MODES,
  canSplit,
  convertFiles,
  editingMode,
  fileHasCode,
  filesOf,
  hasCode,
  isFullHtmlDoc,
  liveMode,
  makeLive,
  saveFiles,
  sourcesFor,
  splitFiles,
} from "@/lib/custom-code";
import { embedPhotos } from "@/lib/site-images";
import { fontStack, getTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";
import type { AppData, CustomCodeFiles, CustomCodeFormat } from "@/lib/types";

const BLOCK_LIMIT = 20000;
const SITE_LIMIT = 120000;
const SAVE_DELAY = 500;

type FileKey = keyof CustomCodeFiles;

interface ModeInfo {
  label: string;
  hint: string;
  icon: LucideIcon;
  /** Files this mode always has. The others can be connected when needed. */
  files: FileKey[];
  optional: FileKey[];
  names: Record<FileKey, string>;
  placeholder: string;
}

const NAMES: Record<FileKey, string> = { html: "index.html", css: "style.css", js: "script.js" };

const MODES: Record<CustomCodeFormat, ModeInfo> = {
  auto: {
    label: "HTML + CSS",
    hint: "Separate HTML, CSS and JS files. They are joined for you on the website.",
    icon: Files,
    files: ["html", "css", "js"],
    optional: [],
    names: NAMES,
    placeholder: "<header>…</header>\n<main>…</main>\n<footer>…</footer>",
  },
  single: {
    label: "Single File",
    hint: "One complete .html file with its own styles and scripts. Outside libraries such as Three.js, GSAP and Google Fonts work.",
    icon: FileCode2,
    files: ["html"],
    optional: ["css", "js"],
    names: NAMES,
    placeholder: "<!DOCTYPE html>\n<html>\n  <head>…</head>\n  <body>…</body>\n</html>",
  },
  tailwind: {
    label: "Tailwind CSS",
    hint: "Tailwind is loaded for you. Write HTML with utility classes.",
    icon: Wind,
    files: ["html"],
    optional: ["css", "js"],
    names: NAMES,
    placeholder: '<div class="min-h-screen bg-slate-950 text-white p-8">…</div>',
  },
  react: {
    label: "React + JSX",
    hint: "React 18 and Tailwind are loaded for you. Write your components in App.jsx.",
    icon: Atom,
    files: ["js"],
    optional: ["css", "html"],
    names: { ...NAMES, js: "App.jsx" },
    placeholder:
      'const { useState } = React;\n\nfunction App() {\n  return <h1 className="text-2xl font-bold">Hello</h1>;\n}\n\nReactDOM.createRoot(document.getElementById("root")).render(<App />);',
  },
  markdown: {
    label: "Markdown",
    hint: "No HTML needed. Write headings, lists, tables, links and quotes as plain text.",
    icon: FileText,
    files: ["html"],
    optional: ["css"],
    names: { ...NAMES, html: "content.md" },
    placeholder: "# Hi, I’m …\n\nWrite your page here.",
  },
};

/* ------------------------------------------------------------------ editor */

interface EditorProps {
  files: CustomCodeFiles;
  onSave: (files: CustomCodeFiles) => void;
  /** Set for a full website; a custom code section has no mode. */
  mode?: CustomCodeFormat;
  isLive?: boolean;
  onImport?: (mode: CustomCodeFormat, files: CustomCodeFiles) => void;
  onExport?: (files: CustomCodeFiles) => void;
  /** Other modes whose code can be copied in while this one is empty. */
  sources?: CustomCodeFormat[];
  onBring?: (from: CustomCodeFormat) => CustomCodeFiles;
}

/** File tabs + code area. Used by the code studio (per mode) and by custom code sections. */
export function CodeEditor({ files, onSave, mode, isLive = false, onImport, onExport, sources = [], onBring }: EditorProps) {
  const fullPage = mode !== undefined;
  const info = MODES[mode ?? "auto"];
  const limit = fullPage ? SITE_LIMIT : BLOCK_LIMIT;
  const snippets = useMemo(() => CODE_SNIPPETS.filter((s) => (s.format ?? "auto") === (mode ?? "auto")), [mode]);

  const [draft, setDraft] = useState(files);
  const [tab, pickTab] = useState<FileKey>(info.files[0]);
  const [showImages, setShowImages] = useState(false);
  const [opened, setOpened] = useState<FileKey[]>([]);
  const [snippet, setSnippet] = useState(snippets[fullPage ? 0 : 1]?.id ?? "");
  const [copied, setCopied] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const gutter = useRef<HTMLPreElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const marks = useRef<HTMLDivElement>(null);
  const [find, setFind] = useState({ open: false, replacing: false, query: "", matchCase: false, index: 0, asked: 0 });
  const timer = useRef<number | null>(null);
  const waiting = useRef<CustomCodeFiles | null>(null);
  const save = useRef(onSave);
  const { confirm, dialog } = useConfirm();
  const { showToast } = useToast();

  useEffect(() => {
    save.current = onSave;
  });

  const setTab = (k: FileKey) => {
    pickTab(k);
    setShowImages(false);
  };

  const flush = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    if (waiting.current) save.current(waiting.current);
    waiting.current = null;
  };
  // Leaving the mode or the page must not lose the last keystrokes.
  useEffect(() => flush, []);

  const commit = (next: CustomCodeFiles, now = false) => {
    setDraft(next);
    waiting.current = next;
    if (timer.current) window.clearTimeout(timer.current);
    if (now) flush();
    else timer.current = window.setTimeout(flush, SAVE_DELAY);
  };

  const tabs: FileKey[] = [...info.files, ...info.optional.filter((k) => fileHasCode(draft, k) || opened.includes(k))];
  const toConnect = info.optional.filter((k) => !tabs.includes(k));
  const empty = !hasCode(draft);
  const value = draft[tab];
  const lineCount = useMemo(() => value.split("\n").length, [value]);
  const numbers = useMemo(() => Array.from({ length: lineCount }, (_, i) => i + 1).join("\n"), [lineCount]);
  const chosen = snippets.find((s) => s.id === snippet);
  const extras = mode === "single" && isFullHtmlDoc(draft.html) ? tabs.filter((k) => k !== "html" && fileHasCode(draft, k)) : [];

  const matches = useMemo(() => (find.open ? findMatches(value, find.query, find.matchCase) : []), [find.open, find.query, find.matchCase, value]);
  const at = Math.min(find.index, Math.max(0, matches.length - 1));

  const syncScroll = () => {
    const el = area.current;
    if (!el) return;
    if (gutter.current) gutter.current.style.transform = `translateY(${-el.scrollTop}px)`;
    if (marks.current) marks.current.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
  };
  useLayoutEffect(syncScroll, [tab, showImages, find.open]);

  // Bring the current match into view.
  useEffect(() => {
    const el = area.current;
    const mark = marks.current?.querySelector<HTMLElement>("[data-current]");
    if (!el || !mark) return;
    const top = (mark.offsetParent as HTMLElement).offsetTop;
    const left = mark.offsetLeft;
    // Keep it clear of the find box, which covers the top right corner.
    if (top < el.scrollTop + 90 || top > el.scrollTop + el.clientHeight - 50) el.scrollTop = Math.max(0, top - el.clientHeight / 2);
    const fits = left + mark.offsetWidth < el.clientWidth - 30;
    el.scrollLeft = fits ? 0 : left < el.scrollLeft || left + mark.offsetWidth > el.scrollLeft + el.clientWidth - 30 ? left - 80 : el.scrollLeft;
    syncScroll();
  }, [find.query, find.matchCase, find.asked, at, tab]);

  const openFind = (replacing: boolean) => {
    const el = area.current;
    const picked = el ? el.value.slice(el.selectionStart, el.selectionEnd) : "";
    const query = picked && !picked.includes("\n") ? picked : find.query;
    const list = findMatches(value, query, find.matchCase);
    const next = list.findIndex((m) => m.start >= (el?.selectionStart ?? 0));
    setShowImages(false);
    // Pressing Ctrl+H while finding keeps the place.
    const index = find.open && query === find.query ? at : Math.max(0, next);
    setFind((f) => ({ ...f, open: true, replacing: replacing || f.replacing, query, index, asked: f.asked + 1 }));
  };

  const closeFind = () => {
    const m = matches[at];
    setFind((f) => ({ ...f, open: false, replacing: false }));
    area.current?.focus({ preventScroll: true });
    if (m) area.current?.setSelectionRange(m.start, m.end);
  };

  const step = (dir: 1 | -1) => matches.length && setFind((f) => ({ ...f, index: (at + dir + matches.length) % matches.length }));

  const replaceFound = (text: string, all: boolean) => {
    const el = area.current;
    const m = matches[at];
    if (!el || !m) return;
    const next = all
      ? matches.reduceRight((out, x) => out.slice(0, x.start) + text + out.slice(x.end), value)
      : value.slice(0, m.start) + text + value.slice(m.end);
    if (tooLong(next)) return;
    const back = document.activeElement as HTMLElement | null;
    const { scrollTop, scrollLeft } = el;
    // Through the textarea itself, so Ctrl+Z brings the old text back.
    el.focus({ preventScroll: true });
    if (all) el.select();
    else el.setSelectionRange(m.start, m.end);
    const added = all ? next : text;
    document.execCommand(added ? "insertText" : "delete", false, added);
    el.scrollTop = scrollTop;
    el.scrollLeft = scrollLeft;
    back?.focus({ preventScroll: true });
    if (all) showToast(`Replaced ${matches.length.toLocaleString()} ${matches.length === 1 ? "match" : "matches"}`);
    else {
      // The new text may contain the search word: continue after it.
      const after = findMatches(next, find.query, find.matchCase).findIndex((x) => x.start >= m.start + text.length);
      setFind((f) => ({ ...f, index: Math.max(0, after) }));
    }
  };

  const onShortcut = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    const key = e.key.toLowerCase();
    if (key !== "f" && key !== "h") return;
    e.preventDefault();
    openFind(key === "h");
  };

  const tooLong = (text: string) => {
    if (text.length <= limit) return false;
    showToast(`Too long: one file can have ${limit.toLocaleString()} characters`);
    return true;
  };

  const edit = (text: string) => {
    if (text.length > value.length && tooLong(text)) return;
    commit({ ...draft, [tab]: text });
  };

  const replaceAll = (next: CustomCodeFiles) => {
    commit(next, true);
    setOpened([]);
    setTab(info.files[0]);
  };

  const applySnippet = async () => {
    if (!chosen) return;
    if (!empty && !(await confirm({ title: `Use "${chosen.name}"?`, message: "This replaces the code you have here now.", confirmLabel: "Replace code", tone: "default" }))) return;
    replaceAll({ html: chosen.html, css: chosen.css, js: chosen.js });
  };

  const bring = (from: CustomCodeFormat) => {
    const next = onBring?.(from);
    if (!next || Object.values(next).some(tooLong)) return;
    replaceAll(next);
    showToast(`Copied from ${MODES[from].label}. The original is unchanged.`);
  };

  const split = () => {
    const next = splitFiles(draft);
    if (Object.values(next).some(tooLong)) return;
    commit(next, true);
    showToast("Styles and scripts moved to their own files");
  };

  const disconnect = async (k: FileKey) => {
    if (fileHasCode(draft, k)) {
      const ok = await confirm({ title: `Remove ${info.names[k]}?`, message: `Its code is deleted from ${info.label}. Your other files stay as they are.`, confirmLabel: "Remove file" });
      if (!ok) return;
      commit({ ...draft, [k]: "" }, true);
    }
    setOpened((list) => list.filter((x) => x !== k));
    if (tab === k) setTab(info.files[0]);
  };

  const importFile = async (file: File | undefined) => {
    if (!file || !mode) return;
    const text = await file.text();
    if (tooLong(text)) return;
    const name = file.name.toLowerCase();
    const part: FileKey | null = name.endsWith(".css") ? "css" : name.endsWith(".js") && mode !== "markdown" ? "js" : null;
    if (part) {
      if (fileHasCode(draft, part) && !(await confirm({ title: `Replace ${info.names[part]}?`, message: `${file.name} takes its place.`, confirmLabel: "Replace file", tone: "default" }))) return;
      commit({ ...draft, [part]: text }, true);
      setTab(part);
      showToast(`Loaded ${file.name}`);
      return;
    }
    const target: CustomCodeFormat = /\.(md|markdown)$/.test(name)
      ? "markdown"
      : name.endsWith(".jsx")
        ? "react"
        : isFullHtmlDoc(text)
          ? "single"
          : mode === "tailwind" || mode === "single"
            ? mode
            : "auto";
    const next = target === "react" ? { ...BLANK_FILES, js: text } : { ...BLANK_FILES, html: text };
    if (target !== mode) {
      flush();
      onImport?.(target, next);
      return;
    }
    if (!empty && !(await confirm({ title: `Replace your ${info.label} code?`, message: `${file.name} takes its place.`, confirmLabel: "Replace code", tone: "default" }))) return;
    replaceAll(next);
    showToast(`Loaded ${file.name}`);
  };

  const clearAll = async () => {
    const ok = await confirm({
      title: `Clear ${info.label}?`,
      message: isLive ? "This mode is live, so your website will be empty until you add code again." : "Only this mode is cleared. Your other modes and the live website stay as they are.",
      confirmLabel: "Clear code",
    });
    if (ok) replaceAll(BLANK_FILES);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    // Still the only way to insert text in a textarea and keep Ctrl+Z working.
    document.execCommand("insertText", false, "  ");
  };

  const copy = (text: string, id: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(id);
    window.setTimeout(() => setCopied(""), 1200);
  };

  return (
    <div className="space-y-4">
      {dialog}

      <div className="flex flex-wrap items-end gap-2">
        {snippets.length > 0 && (
          <>
            <div className="min-w-[220px] flex-1">
              <Label className="text-xs">Start from a ready example</Label>
              <Select
                aria-label="Ready example"
                value={snippet}
                onChange={setSnippet}
                options={snippets.map((s) => ({ value: s.id, label: s.name, hint: s.desc }))}
              />
            </div>
            <Button type="button" size="sm" variant="outline" className="h-10" onClick={applySnippet}>
              <Wand2 className="h-3.5 w-3.5" /> Use it
            </Button>
          </>
        )}
        {fullPage && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".html,.htm,.css,.js,.jsx,.md,.markdown,.svg,.txt"
              className="hidden"
              onChange={(e) => {
                void importFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <Button type="button" size="sm" variant="outline" className="h-10" onClick={() => fileRef.current?.click()}>
              <FileUp className="h-3.5 w-3.5" /> Import
            </Button>
            <Button type="button" size="sm" variant="outline" className="h-10" disabled={empty} onClick={() => onExport?.(draft)}>
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
          </>
        )}
      </div>

      {fullPage && empty && sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border px-3.5 py-3 text-xs text-muted-foreground">
          <span className="flex min-w-[200px] flex-1 items-center gap-2">
            <Link2 className="h-4 w-4 shrink-0 text-primary" />
            {info.label} is empty. Start fresh, or copy your code from another mode.
          </span>
          {sources.map((s) => (
            <Button key={s} type="button" size="sm" variant="outline" className="h-8 px-3 text-xs" onClick={() => bring(s)}>
              Copy from {MODES[s].label}
            </Button>
          ))}
        </div>
      )}

      {extras.length > 0 && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
          {extras.map((k) => info.names[k]).join(" and ")} {extras.length > 1 ? "are" : "is"} connected and applied on top of your single file. If the colours or layout look wrong, remove{" "}
          {extras.length > 1 ? "them" : "it"} with the × on the file tab.
        </p>
      )}

      <div onKeyDown={onShortcut} className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 focus-within:border-indigo-500/60">
        <div className="flex items-center gap-2 border-b border-zinc-800 bg-zinc-900/60 pr-2">
          <div className="no-scrollbar flex min-w-0 flex-1 items-stretch overflow-x-auto overflow-y-hidden">
            {tabs.map((k) => (
              <span key={k} className={cn("flex shrink-0 items-center border-r border-zinc-800", tab === k && !showImages ? "bg-zinc-950 text-white" : "text-zinc-400 hover:text-zinc-200")}>
                <button type="button" aria-pressed={tab === k && !showImages} onClick={() => setTab(k)} className="flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap px-3.5 font-mono text-xs font-medium">
                  {info.names[k]}
                  {fileHasCode(draft, k) && <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" aria-label="has code" />}
                </button>
                {info.optional.includes(k) && (
                  <button type="button" onClick={() => void disconnect(k)} title={`Remove ${info.names[k]}`} aria-label={`Remove ${info.names[k]}`} className="mr-2 cursor-pointer rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}
            {toConnect.map((k) => (
              <button
                key={k}
                type="button"
                title={`Connect a ${info.names[k]} to this mode`}
                onClick={() => {
                  setOpened((list) => [...list, k]);
                  setTab(k);
                }}
                className="flex h-10 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap px-3 font-mono text-xs text-zinc-400 hover:text-zinc-100"
              >
                <Plus className="h-3 w-3" /> {info.names[k]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => (find.open ? closeFind() : openFind(false))}
            title="Find and replace (Ctrl+F)"
            aria-label="Find and replace"
            aria-pressed={find.open}
            className={cn("cursor-pointer rounded-md p-1.5 hover:bg-zinc-800 hover:text-white", find.open ? "bg-zinc-800 text-white" : "text-zinc-400")}
          >
            <Search className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-pressed={showImages}
            onClick={() => setShowImages((v) => !v)}
            className={cn(
              "flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors",
              showImages ? "bg-indigo-500 text-white" : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700",
            )}
          >
            <ImageIcon className="h-3.5 w-3.5" /> Images
          </button>
          <button
            type="button"
            disabled={!value || showImages}
            onClick={() => copy(value, "file")}
            title="Copy this file"
            aria-label="Copy this file"
            className="cursor-pointer rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:cursor-default disabled:opacity-40"
          >
            {copied === "file" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showImages && <CodeImages markdown={mode === "markdown"} />}
        <div className={cn("relative resize-y overflow-hidden", fullPage ? "h-[540px] min-h-[280px]" : "h-[320px] min-h-[200px]", showImages ? "hidden" : "flex")}>
          <div className="w-12 shrink-0 select-none overflow-hidden border-r border-zinc-900 bg-zinc-950" aria-hidden>
            <pre ref={gutter} className="py-3 pr-2.5 text-right font-mono text-xs leading-5 text-zinc-600">
              {numbers}
            </pre>
          </div>
          {find.open && (
            <FindBar
              query={find.query}
              onQuery={(query) => setFind((f) => ({ ...f, query, index: 0 }))}
              matchCase={find.matchCase}
              onMatchCase={(matchCase) => setFind((f) => ({ ...f, matchCase, index: 0 }))}
              total={matches.length}
              current={at}
              onStep={step}
              onClose={closeFind}
              onReplace={replaceFound}
              replacing={find.replacing}
              onReplacing={(replacing) => setFind((f) => ({ ...f, replacing }))}
              focusKey={find.asked}
            />
          )}
          <div className="relative min-w-0 flex-1 overflow-hidden">
            {find.open && (
              <div ref={marks} aria-hidden className="pointer-events-none absolute left-3 top-3 font-mono text-xs leading-5" style={{ tabSize: 2, fontVariantLigatures: "none" }}>
                <FindMarks text={value} matches={matches} current={at} />
              </div>
            )}
            <textarea
              key={tab}
              ref={area}
              value={value}
              onChange={(e) => edit(e.target.value)}
              onKeyDown={onKeyDown}
              onBlur={flush}
              onScroll={syncScroll}
              aria-label={info.names[tab]}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              wrap="off"
              placeholder={tab === info.files[0] ? info.placeholder : tab === "css" ? "body { margin: 0; }" : tab === "js" ? "// Your JavaScript" : '<div id="root"></div>'}
              className="code-scroll relative block h-full w-full resize-none bg-transparent px-3 py-3 font-mono text-xs leading-5 text-zinc-100 outline-none placeholder:text-zinc-600"
              style={{ tabSize: 2, fontVariantLigatures: "none" }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-zinc-800 bg-zinc-900/60 px-3 py-1.5 font-mono text-[11px] text-zinc-400">
          <span>
            {lineCount.toLocaleString()} {lineCount === 1 ? "line" : "lines"} · {value.length.toLocaleString()} / {limit.toLocaleString()}
          </span>
          <span className="flex items-center gap-1">
            {(mode ?? "auto") === "auto" && canSplit(draft.html) && (
              <button type="button" onClick={split} className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 hover:bg-zinc-800 hover:text-white">
                <Scissors className="h-3 w-3" /> Split into CSS / JS files
              </button>
            )}
            {!empty && (
              <button type="button" onClick={() => void clearAll()} className="flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-red-400 hover:bg-red-500/10">
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            )}
          </span>
        </div>
      </div>

      {mode !== "single" && (
        <details className="group rounded-xl border border-border bg-background text-xs text-muted-foreground">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-3 font-medium [&::-webkit-details-marker]:hidden">
            Template colours and fonts for your CSS
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="flex flex-wrap gap-1.5 px-3.5 pb-3.5">
            {CODE_VARIABLES.map((v) => (
              <button
                key={v}
                type="button"
                title="Copy"
                onClick={() => copy(`var(${v})`, v)}
                className="cursor-pointer rounded-md border border-border bg-muted/50 px-2 py-1 font-mono text-[11px] text-foreground hover:border-primary/50"
              >
                {copied === v ? "copied!" : `var(${v})`}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ studio */

/** Own-code website: pick a mode, write its files, choose which mode visitors see. */
export function CodeStudio({ data, update }: { data: AppData; update: (fn: (prev: AppData) => AppData) => void }) {
  const { profile } = data;
  const live = liveMode(profile);
  const mode = editingMode(profile);
  const codeIsLive = profile.buildMode === "custom";
  const isLive = codeIsLive && mode === live;
  const liveName = codeIsLive ? MODES[live].label : profile.buildMode === "folder" ? "your uploaded folder" : "your template website";
  const files = filesOf(profile, mode);
  const title = profile.displayName || profile.username || "My website";
  // An import into the open mode's neighbour changes files from outside: a new key reloads the editor.
  const [loads, setLoads] = useState(0);
  const { confirm, dialog } = useConfirm();
  const { showToast } = useToast();

  const patch = (fn: (p: AppData["profile"]) => AppData["profile"]) => update((prev) => ({ ...prev, profile: fn(prev.profile) }));
  const open = (m: CustomCodeFormat) => patch((p) => ({ ...p, customEditing: m }));

  const importInto = async (target: CustomCodeFormat, next: CustomCodeFiles) => {
    const { label } = MODES[target];
    if (hasCode(filesOf(profile, target)) && !(await confirm({ title: `Replace your ${label} code?`, message: `This file belongs in ${label}, which already has code.`, confirmLabel: "Replace code", tone: "default" }))) return;
    patch((p) => ({ ...saveFiles(p, target, next), customEditing: target }));
    setLoads((n) => n + 1);
    showToast(`Opened in ${label}`);
  };

  const goLive = async () => {
    const ok = await confirm({
      title: `Make ${MODES[mode].label} live?`,
      message: !codeIsLive || hasCode(filesOf(profile, live))
        ? `Visitors will see this version instead of ${liveName}, which stays saved. You can switch back.`
        : "Visitors will see this version.",
      confirmLabel: "Make live",
      tone: "default",
    });
    if (!ok) return;
    patch((p) => ({ ...makeLive(p, mode), buildMode: "custom" }));
    showToast(`${MODES[mode].label} is live`);
  };

  const exportHtml = async (f: CustomCodeFiles) => {
    const t = getTheme(data.themeId);
    const doc = buildCodeDoc(
      f.html,
      f.css,
      f.js,
      {
        accent: t.colors.accent,
        accentText: t.colors.accentText,
        text: t.colors.text,
        muted: t.colors.muted,
        bg: t.colors.bg,
        surface: t.colors.surface,
        border: t.colors.border,
        radius: t.radius,
        font: fontStack(t.font),
        headFont: fontStack(t.headingFont),
      },
      mode,
      false,
    );
    const full = await embedPhotos(doc).catch(() => null);
    if (full === null) {
      showToast("Could not load your photos. Please try again.");
      return;
    }
    const url = URL.createObjectURL(new Blob([full], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.username || "minisite"}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="space-y-5 p-4 sm:p-5">
      {dialog}

      <div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-5">
          {CODE_MODES.map((m) => {
            const { label, icon: ModeIcon } = MODES[m];
            const filled = hasCode(filesOf(profile, m));
            const on = m === mode;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => open(m)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/40",
                )}
              >
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  <ModeIcon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{label}</span>
                  <span className={cn("flex items-center gap-1.5 text-xs", codeIsLive && m === live && filled ? "font-semibold text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
                    {codeIsLive && m === live && filled && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                    {!filled ? "Empty" : codeIsLive && m === live ? "Live" : "Saved"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{MODES[mode].hint}</p>
      </div>

      {!isLive && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-3.5 py-3">
          <p className="min-w-[200px] flex-1 text-xs leading-relaxed">
            <span className="font-semibold">Only you see this version.</span>{" "}
            <span className="text-muted-foreground">
              Visitors still see {liveName}.{!hasCode(files) && " Add code here before you make it live."}
            </span>
          </p>
          <Button type="button" size="sm" disabled={!hasCode(files)} onClick={() => void goLive()}>
            <Radio className="h-3.5 w-3.5" /> Make live
          </Button>
        </div>
      )}

      <CodeEditor
        key={`${mode}-${loads}`}
        mode={mode}
        isLive={isLive}
        files={files}
        onSave={(next) => patch((p) => saveFiles(p, mode, next))}
        onImport={(target, next) => void importInto(target, next)}
        onExport={(f) => void exportHtml(f)}
        sources={sourcesFor(mode).filter((m) => hasCode(filesOf(profile, m)))}
        onBring={(from) => convertFiles(filesOf(profile, from), from, mode, title)}
      />
    </Card>
  );
}
