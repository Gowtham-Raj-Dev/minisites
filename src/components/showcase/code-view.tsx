import { useMemo } from "react";

/** A light, dependency-free syntax colouring for the short demo files on the Founder Sites page. */
export type CodeLang = "html" | "css" | "js";

type Kind = "com" | "str" | "num" | "kw" | "fn" | "prop" | "tag" | "attr" | "sel" | "pun";
interface Tok {
  t: string;
  k?: Kind;
}

const COLOR: Record<Kind, string> = {
  com: "italic text-zinc-500",
  str: "text-emerald-300",
  num: "text-orange-300",
  kw: "text-violet-400",
  fn: "text-sky-400",
  prop: "text-sky-300",
  tag: "text-rose-400",
  attr: "text-amber-300",
  sel: "text-amber-300",
  pun: "text-zinc-500",
};

/** Push every match of `re` with the kind of the group that matched; text between matches stays plain. */
function split(src: string, re: RegExp, kinds: (Kind | undefined)[], out: Tok[]) {
  let last = 0;
  for (const m of src.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ t: src.slice(last, at) });
    const g = m.findIndex((v, i) => i > 0 && v !== undefined);
    out.push({ t: m[0], k: g > 0 ? kinds[g - 1] : undefined });
    last = at + m[0].length;
  }
  if (last < src.length) out.push({ t: src.slice(last) });
}

/* ---------- HTML ---------- */
function htmlTokens(src: string): Tok[] {
  const out: Tok[] = [];
  let last = 0;
  for (const m of src.matchAll(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>/g)) {
    const at = m.index ?? 0;
    if (at > last) split(src.slice(last, at), /(&[#\w]+;)/g, ["num"], out);
    const s = m[0];
    const tag = /^(<\/?)([a-zA-Z][\w-]*)([\s\S]*?)(\/?>)$/.exec(s);
    if (s.startsWith("<!--")) out.push({ t: s, k: "com" });
    else if (!tag) out.push({ t: s });
    else {
      out.push({ t: tag[1], k: "pun" }, { t: tag[2], k: "tag" });
      for (const a of tag[3].matchAll(/(\s+)|([^\s=]+)(?:(=)("[^"]*"|'[^']*'|\S+))?/g)) {
        if (a[1]) out.push({ t: a[1] });
        else {
          out.push({ t: a[2], k: "attr" });
          if (a[3]) out.push({ t: "=", k: "pun" }, { t: a[4], k: "str" });
        }
      }
      out.push({ t: tag[4], k: "pun" });
    }
    last = at + s.length;
  }
  if (last < src.length) split(src.slice(last), /(&[#\w]+;)/g, ["num"], out);
  return out;
}

/* ---------- CSS ---------- */
function cssValue(src: string, out: Tok[]) {
  split(
    src,
    /(#[0-9a-fA-F]{3,8}\b)|("[^"]*"|'[^']*')|(--[\w-]+)|([a-zA-Z-]+(?=\())|(-?\d*\.?\d+(?:[a-z]+|%)?)|([(),/])/g,
    ["num", "str", "attr", "fn", "num", "pun"],
    out,
  );
}

function cssTokens(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  let depth = 0;
  let mode: "sel" | "prop" | "val" = "sel";
  while (i < src.length) {
    const ch = src[i];
    if (src.startsWith("/*", i)) {
      const e = src.indexOf("*/", i + 2);
      const end = e < 0 ? src.length : e + 2;
      out.push({ t: src.slice(i, end), k: "com" });
      i = end;
    } else if (ch === "{" || ch === "}") {
      out.push({ t: ch, k: "pun" });
      depth = ch === "{" ? depth + 1 : Math.max(0, depth - 1);
      mode = depth ? "prop" : "sel";
      i++;
    } else if (mode === "val") {
      let j = i;
      while (j < src.length && src[j] !== ";" && src[j] !== "}") j++;
      cssValue(src.slice(i, j), out);
      if (src[j] === ";") {
        out.push({ t: ";", k: "pun" });
        j++;
        mode = "prop";
      }
      i = j;
    } else if (/\s/.test(ch)) {
      let j = i;
      while (j < src.length && /\s/.test(src[j])) j++;
      out.push({ t: src.slice(i, j) });
      i = j;
    } else {
      const rest = src.slice(i);
      // Inside a block, a rule that opens its own block (a nested selector) is still a selector.
      const next = rest.search(/[{;}]/);
      if (mode === "prop" && !(next >= 0 && rest[next] === "{")) {
        const colon = rest.search(/[:;}]/);
        const len = colon < 0 ? rest.length : colon;
        out.push({ t: rest.slice(0, len), k: rest[colon] === ":" ? "prop" : undefined });
        i += len;
        if (rest[colon] === ":") {
          out.push({ t: ":", k: "pun" });
          i++;
          mode = "val";
        }
      } else {
        let j = i;
        while (j < src.length && src[j] !== "{" && !src.startsWith("/*", j)) j++;
        const part: Tok[] = [];
        split(src.slice(i, j), /(@[\w-]+)|(\d+(?:\.\d+)?(?:px|rem|em|%)?)/g, ["kw", "num"], part);
        // Plain text in a selector is the selector itself.
        for (const t of part) out.push(t.k || !t.t.trim() ? t : { t: t.t, k: "sel" });
        mode = "sel";
        i = j;
      }
    }
  }
  return out;
}

/* ---------- JavaScript ---------- */
const KEYWORDS = new Set(
  "const let var function return if else for of in while do break continue new typeof instanceof class extends import export from default async await try catch finally throw switch case null undefined true false this".split(
    " ",
  ),
);

const JS_RE =
  /(\s+)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(=>|===|!==|&&|\|\||[{}()[\];,.:?=+\-*/<>!&|%])|([\s\S])/y;

function jsTokens(src: string, out: Tok[] = []): Tok[] {
  let i = 0;
  while (i < src.length) {
    if (src[i] === "`") {
      i = templateTokens(src, i, out);
      continue;
    }
    JS_RE.lastIndex = i;
    const m = JS_RE.exec(src);
    if (!m) break;
    const [s, ws, com, str, num, word, pun] = m;
    if (ws) out.push({ t: s });
    else if (com) out.push({ t: s, k: "com" });
    else if (str) out.push({ t: s, k: "str" });
    else if (num) out.push({ t: s, k: "num" });
    else if (word) {
      const prev = out.length ? out[out.length - 1].t : "";
      const call = /^\s*\(/.test(src.slice(i + s.length, i + s.length + 4));
      out.push({ t: s, k: KEYWORDS.has(word) && prev !== "." ? "kw" : call ? "fn" : undefined });
    } else if (pun) out.push({ t: s, k: "pun" });
    else out.push({ t: s });
    i += s.length;
  }
  return out;
}

/** A template literal: the text is a string, each ${...} is coloured as code. */
function templateTokens(src: string, start: number, out: Tok[]): number {
  let buf = "`";
  let j = start + 1;
  while (j < src.length) {
    const c = src[j];
    if (c === "\\") {
      buf += src.slice(j, j + 2);
      j += 2;
    } else if (c === "`") {
      buf += c;
      j++;
      break;
    } else if (src.startsWith("${", j)) {
      out.push({ t: buf, k: "str" }, { t: "${", k: "pun" });
      buf = "";
      let depth = 1;
      let k = j + 2;
      while (k < src.length && depth) {
        if (src[k] === "{") depth++;
        else if (src[k] === "}") depth--;
        if (depth) k++;
      }
      jsTokens(src.slice(j + 2, k), out);
      out.push({ t: "}", k: "pun" });
      j = k + 1;
    } else {
      buf += c;
      j++;
    }
  }
  if (buf) out.push({ t: buf, k: "str" });
  return j;
}

function toLines(tokens: Tok[]): Tok[][] {
  const lines: Tok[][] = [[]];
  for (const tok of tokens) {
    tok.t.split("\n").forEach((part, n) => {
      if (n > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ t: part, k: tok.k });
    });
  }
  return lines;
}

export function countLines(code: string) {
  return code.split("\n").length;
}

/** Read-only code with line numbers. Long lines scroll sideways; the numbers stay put. */
export function CodeView({ code, lang }: { code: string; lang: CodeLang }) {
  const lines = useMemo(() => toLines(lang === "html" ? htmlTokens(code) : lang === "css" ? cssTokens(code) : jsTokens(code)), [code, lang]);
  return (
    <div className="max-h-[min(68vh,540px)] overflow-auto overscroll-contain bg-[#0b0f19] [scrollbar-color:rgba(148,163,184,0.25)_transparent]">
      <pre className="min-w-max py-4 font-mono text-[12px] leading-[1.7] text-zinc-300 sm:text-[12.5px]">
        <code>
          {lines.map((line, n) => (
            <span key={n} className="flex hover:bg-white/[0.03]">
              <span aria-hidden className="sticky left-0 w-11 shrink-0 select-none bg-[#0b0f19] pr-4 text-right text-zinc-600 sm:w-14">
                {n + 1}
              </span>
              <span className="whitespace-pre pr-8">
                {line.length ? line.map((tok, i) => (tok.k ? <span key={i} className={COLOR[tok.k]}>{tok.t}</span> : tok.t)) : " "}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
