"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, CaseSensitive, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Match {
  start: number;
  end: number;
}

export function findMatches(text: string, query: string, matchCase: boolean): Match[] {
  if (!query) return [];
  const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), matchCase ? "g" : "gi");
  return [...text.matchAll(re)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
}

function IconButton({ label, onClick, disabled, pressed, children }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-300 hover:bg-zinc-700 hover:text-white disabled:cursor-default disabled:opacity-40",
        pressed && "bg-indigo-500 text-white hover:bg-indigo-500",
      )}
    >
      {children}
    </button>
  );
}

const FIELD = "h-7 min-w-[100px] flex-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-indigo-400";

/** Find and replace box in the corner of the code area (Ctrl+F, Ctrl+H). */
export function FindBar({
  query,
  onQuery,
  matchCase,
  onMatchCase,
  total,
  current,
  onStep,
  onClose,
  onReplace,
  replacing,
  onReplacing,
  focusKey,
}: {
  query: string;
  onQuery: (q: string) => void;
  matchCase: boolean;
  onMatchCase: (on: boolean) => void;
  total: number;
  current: number;
  onStep: (dir: 1 | -1) => void;
  onClose: () => void;
  onReplace: (text: string, all: boolean) => void;
  replacing: boolean;
  onReplacing: (on: boolean) => void;
  /** Changes on every Ctrl+F, so the box takes focus again. */
  focusKey: number;
}) {
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, [focusKey]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Enter" && e.target === input.current) {
      e.preventDefault();
      onStep(e.shiftKey ? -1 : 1);
    }
  };

  return (
    <div
      role="search"
      onKeyDown={onKeyDown}
      className="absolute right-3 top-2 z-10 w-[min(360px,calc(100%-4rem))] space-y-1.5 rounded-lg border border-zinc-700 bg-zinc-900 p-1.5 shadow-xl shadow-black/50"
    >
      <div className="flex flex-wrap items-center gap-0.5">
        <IconButton label={replacing ? "Hide replace" : "Show replace (Ctrl+H)"} onClick={() => onReplacing(!replacing)}>
          <ChevronRight className={cn("h-3.5 w-3.5 transition-transform", replacing && "rotate-90")} />
        </IconButton>
        <input ref={input} value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Find" aria-label="Find in this file" spellCheck={false} className={FIELD} />
        <span aria-live="polite" className={cn("min-w-[58px] whitespace-nowrap px-1 text-center font-mono text-[11px]", query && !total ? "text-red-400" : "text-zinc-400")}>
          {!query ? "" : total ? `${current + 1} / ${total}` : "None"}
        </span>
        <IconButton label="Match case" pressed={matchCase} onClick={() => onMatchCase(!matchCase)}>
          <CaseSensitive className="h-4 w-4" />
        </IconButton>
        <IconButton label="Previous (Shift+Enter)" disabled={!total} onClick={() => onStep(-1)}>
          <ArrowUp className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton label="Next (Enter)" disabled={!total} onClick={() => onStep(1)}>
          <ArrowDown className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton label="Close (Esc)" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </IconButton>
      </div>
      {replacing && (
        <div className="flex items-center gap-1 pl-[30px]">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !total) return;
              e.preventDefault();
              onReplace(text, false);
            }}
            placeholder="Replace with"
            aria-label="Replace with"
            spellCheck={false}
            className={FIELD}
          />
          {[false, true].map((all) => (
            <button
              key={String(all)}
              type="button"
              disabled={!total}
              onClick={() => onReplace(text, all)}
              className="h-7 shrink-0 cursor-pointer rounded-md bg-zinc-800 px-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:cursor-default disabled:opacity-40"
            >
              {all ? "All" : "Replace"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** How many marks are drawn around the current one; enough for any screen. */
const DRAWN = 200;

/** Marks behind the see-through textarea. Each one repeats the text before it, so any letter width lines up. */
export function FindMarks({ text, matches, current }: { text: string; matches: Match[]; current: number }) {
  const from = Math.max(0, current - DRAWN);
  const drawn = matches.slice(from, current + DRAWN);
  const before = drawn.length ? text.slice(0, drawn[0].start) : "";
  let line = before.split("\n").length - 1;
  let at = before.length;
  return drawn.map((m, i) => {
    line += text.slice(at, m.start).split("\n").length - 1;
    at = m.start;
    const on = from + i === current;
    return (
      <div key={m.start} className="absolute left-0 h-5 whitespace-pre" style={{ top: line * 20 }}>
        <span className="invisible">{text.slice(text.lastIndexOf("\n", m.start - 1) + 1, m.start)}</span>
        <mark data-current={on || undefined} className={cn("rounded-[2px] text-transparent", on ? "bg-amber-400/70 ring-1 ring-amber-300" : "bg-indigo-400/35")}>
          {text.slice(m.start, m.end)}
        </mark>
      </div>
    );
  });
}
