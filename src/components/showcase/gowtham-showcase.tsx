"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Braces, Check, Code2, Copy, Eye, Globe, LayoutGrid, Palette, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { CodeFrame, type CodeTheme } from "@/components/site/code-frame";
import { founderShot } from "@/lib/photos";
import { CodeView, countLines } from "./code-view";

export interface EcosystemSiteItem {
  name: string;
  url: string;
  category: "3D & Design" | "Games" | "Video & Audio" | "Creator & Web";
  summary: string;
  /** Screenshot in public/founder (desktop; most also have -phone). */
  shot: string;
}

export const CODELOVE_24_ECOSYSTEM: EcosystemSiteItem[] = [
  { name: "CodeLove Hub", url: "https://codelove.in", category: "Creator & Web", summary: "Central portal, guides, blog & search directory for every tool.", shot: "codelove" },
  { name: "Gowtham Portfolio", url: "https://gowtham.codelove.in", category: "Creator & Web", summary: "Full-stack developer portfolio & architecture showcase.", shot: "gowtham" },
  { name: "Free 3D Models", url: "https://models.codelove.in", category: "3D & Design", summary: "Instant no-login .GLB & .GLTF 3D assets with Three.js preview.", shot: "models" },
  { name: "VOLTARC Arcade", url: "https://voltarc.codelove.in", category: "Games", summary: "3,100+ instant HTML5 & WebGL games with ratings & replies.", shot: "voltarc" },
  { name: "3D Browser Games", url: "https://games.codelove.in", category: "Games", summary: "Unblocked instant 3D browser games built for desktop & mobile.", shot: "games" },
  { name: "MiniSites Studio", url: "https://minisites.codelove.in", category: "Creator & Web", summary: "Multi-section website builder with custom HTML/CSS/JS sandboxes.", shot: "minisites" },
  { name: "LinkinBio Maker", url: "https://linkinbio.codelove.in", category: "Creator & Web", summary: "Free bio link pages with QR code, themes & real-time click tracking.", shot: "linkinbio" },
  { name: "Insta Downloader", url: "https://downloader.codelove.in", category: "Video & Audio", summary: "Fast Instagram Reels, video & photo saver without logins.", shot: "downloader" },
  { name: "Apps & Utilities", url: "https://apps.codelove.in", category: "Creator & Web", summary: "Web utilities & Android tools built for speed.", shot: "apps" },
  { name: "Video to Images", url: "https://videotoimages.codelove.in", category: "Video & Audio", summary: "Extract lossless video frames & compress MP4 locally in browser.", shot: "videotoimages" },
  { name: "AI Video Maker", url: "https://videomaker.codelove.in", category: "Video & Audio", summary: "Turn scripts into talking character or text explainer videos.", shot: "videomaker" },
  { name: "Video Cut", url: "https://videocut.codelove.in", category: "Video & Audio", summary: "Split, trim & batch-export vertical shorts fast.", shot: "videocut" },
  { name: "Video to GIF", url: "https://videotogif.codelove.in", category: "Video & Audio", summary: "Convert clips to lightweight GIF animations client-side.", shot: "videotogif" },
  { name: "Satisfying Video Maker", url: "https://satisfying-video-maker.codelove.in", category: "Video & Audio", summary: "Real-time physics & ASMR canvas simulation studio.", shot: "satisfying-video-maker" },
  { name: "uTubeFlow", url: "https://utubeflow.codelove.in", category: "Video & Audio", summary: "YouTube workflow automation, bulk scheduling & metadata tools.", shot: "utubeflow" },
  { name: "JavaPlay J2ME", url: "https://javaplay.codelove.in", category: "Games", summary: "Play classic retro J2ME mobile games directly in the browser.", shot: "javaplay" },
  { name: "Toolkit Converters", url: "https://toolkit.codelove.in", category: "Creator & Web", summary: "Browser-side PDF, image & code formatting utilities.", shot: "iloveconvert" },
  { name: "Webly SEO Tools", url: "https://webly.codelove.in", category: "Creator & Web", summary: "Website audits, rank trackers, sitemaps & technical checkers.", shot: "webly" },
  { name: "AI Noise Remover", url: "https://noiseremover.codelove.in", category: "Video & Audio", summary: "Clean voice recordings, cut, join & export studio audio.", shot: "noiseremover" },
  { name: "Audio to Text", url: "https://audiototext.codelove.in", category: "Video & Audio", summary: "Timestamped Tamil, Tanglish & English transcription tool.", shot: "audiototext" },
  { name: "Audio Translator", url: "https://audiotranslator.codelove.in", category: "Video & Audio", summary: "Translate audio & subtitles cleanly between regional & English.", shot: "audiotranslator" },
  { name: "Free SVG Icons", url: "https://icons.codelove.in", category: "3D & Design", summary: "Crisp downloadable SVG icon sets for web & app UI.", shot: "icons" },
  { name: "Free HDRI Maps", url: "https://hdri.codelove.in", category: "3D & Design", summary: "360° high-dynamic-range environment maps for 3D lighting.", shot: "hdri" },
  { name: "PBR Textures", url: "https://pbr-textures.codelove.in", category: "3D & Design", summary: "Seamless Blender/Unity/Unreal PBR material texture packs.", shot: "pbr-textures" },
];

interface DemoModule {
  id: string;
  title: string;
  /** Short name for the module picker. */
  short: string;
  tagline: string;
  /** File name shown in the editor title bar. */
  file: string;
  icon: typeof LayoutGrid;
  html: string;
  css: string;
  js: string;
}

const CAT_KEY: Record<EcosystemSiteItem["category"], string> = {
  "Creator & Web": "web",
  "Video & Audio": "media",
  "3D & Design": "design",
  Games: "games",
};

/** The explorer's data, written out from the same list the page uses. */
const EXPLORER_SITES = CODELOVE_24_ECOSYSTEM.map(
  (s) => `  { name: ${JSON.stringify(s.name)}, url: "${s.url}", cat: "${CAT_KEY[s.category]}", shot: "${s.shot}", about: ${JSON.stringify(s.summary)} },`,
).join("\n");

const SANDBOX_THEME: CodeTheme = {
  accent: "#818cf8",
  accentText: "#0b1020",
  text: "#f8fafc",
  muted: "#94a3b8",
  bg: "#0b0f19",
  surface: "#111827",
  border: "rgba(148,163,184,0.18)",
  radius: 16,
  font: "ui-sans-serif, system-ui, sans-serif",
  headFont: "ui-sans-serif, system-ui, sans-serif",
};

const DEMO_MODULES: DemoModule[] = [
  {
    id: "ecosystem-explorer",
    title: "CodeLove 24-Site Interactive Explorer",
    short: "24-Site Explorer",
    tagline: "Real screenshots, filters and search in plain JavaScript.",
    file: "site-explorer.html",
    icon: LayoutGrid,
    html: `<section class="explorer">
  <header class="head">
    <div>
      <span class="eyebrow"><i></i>Live network</span>
      <h2>Explore the CodeLove sites</h2>
      <p>Free websites built by one developer. Filter, search, then open any site in a new tab.</p>
    </div>
    <p class="stat"><b id="count">24</b><span>of 24 sites<br>shown</span></p>
  </header>

  <div class="bar">
    <div class="filters" id="filters" role="group" aria-label="Filter by category">
      <button type="button" class="on" data-cat="all">All <b></b></button>
      <button type="button" data-cat="web"><i></i>Creator &amp; Web <b></b></button>
      <button type="button" data-cat="media"><i></i>Video &amp; Audio <b></b></button>
      <button type="button" data-cat="design"><i></i>3D &amp; Design <b></b></button>
      <button type="button" data-cat="games"><i></i>Games <b></b></button>
    </div>
    <label class="search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="Search sites" autocomplete="off">
    </label>
  </div>

  <div class="grid" id="grid"></div>
  <p class="empty" id="empty" hidden>No site matches that search.</p>
  <button type="button" class="more" id="more" hidden></button>
</section>`,
    css: `.explorer {
  --web: #818cf8;
  --media: #f472b6;
  --design: #34d399;
  --games: #fbbf24;
  color: var(--text);
}

/* Heading */
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font: 600 11px/1 var(--font);
  letter-spacing: .08em;
  text-transform: uppercase;
  color: #a5b4fc;
}
.eyebrow i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  animation: pulse 2s ease-in-out infinite;
}
h2 {
  margin: 10px 0 6px;
  font-size: clamp(20px, 3vw, 26px);
  letter-spacing: -.02em;
  color: #fff;
}
.head p {
  margin: 0;
  max-width: 460px;
  font-size: 14px;
  color: var(--muted);
}
.head .stat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: rgba(255, 255, 255, .03);
}
.stat b {
  font-size: 28px;
  line-height: 1;
  color: #fff;
  font-variant-numeric: tabular-nums;
}
.stat span {
  font-size: 12px;
  line-height: 1.3;
}

/* Filters and search */
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}
.filters {
  display: flex;
  flex: 1 1 auto;
  gap: 8px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.filters button {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255, 255, 255, .03);
  color: #cbd5e1;
  font: 500 13px var(--font);
  white-space: nowrap;
  cursor: pointer;
  transition: background .2s, color .2s, border-color .2s;
}
.filters button:hover {
  border-color: rgba(148, 163, 184, .45);
  color: #fff;
}
.filters button.on {
  border-color: #fff;
  background: #fff;
  color: #0b1020;
}
.filters i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c);
}
.filters b {
  font-weight: 600;
  opacity: .5;
}
[data-cat="web"] { --c: var(--web); }
[data-cat="media"] { --c: var(--media); }
[data-cat="design"] { --c: var(--design); }
[data-cat="games"] { --c: var(--games); }

.search {
  display: flex;
  flex: 0 1 230px;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255, 255, 255, .03);
  transition: border-color .2s;
}
.search:focus-within {
  border-color: var(--accent);
}
.search svg {
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: var(--muted);
  stroke-width: 2;
  stroke-linecap: round;
}
.search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  color: #fff;
  font: 13px var(--font);
}
.search input::placeholder {
  color: var(--muted);
}

/* Site cards */
.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, .14);
  border-radius: 16px;
  background: #101626;
  color: inherit;
  text-decoration: none;
  animation: rise .45s ease backwards;
  animation-delay: calc(var(--i) * 35ms);
  transition: transform .25s ease, border-color .25s, box-shadow .25s;
}
.card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  z-index: 2;
  height: 3px;
  background: var(--c);
}
.card:hover,
.card:focus-visible {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--c) 55%, transparent);
  box-shadow: 0 22px 40px -20px color-mix(in srgb, var(--c) 70%, transparent);
  outline: none;
}
.shot {
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: linear-gradient(135deg, color-mix(in srgb, var(--c) 45%, #0b1020), #0b1020);
}
.shot::before {
  content: attr(data-initials);
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font: 800 30px var(--font);
  color: #fff;
}
.shot img {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  transition: transform .6s ease;
}
.card:hover .shot img {
  transform: scale(1.06);
}
.shot::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, #101626, transparent 45%);
}
.tag {
  position: absolute;
  left: 10px;
  bottom: 8px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border-radius: 999px;
  background: rgba(9, 13, 22, .8);
  backdrop-filter: blur(6px);
  font: 600 10.5px/1 var(--font);
  color: #e2e8f0;
}
.tag i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--c);
}
.go {
  position: absolute;
  top: 12px;
  right: 10px;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #fff;
  color: #0b1020;
  font-size: 15px;
  opacity: 0;
  transform: translateY(6px) scale(.9);
  transition: opacity .25s, transform .25s;
}
.card:hover .go,
.card:focus-visible .go {
  opacity: 1;
  transform: none;
}
.body {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 10px 14px 16px;
}
.mark {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--c) 18%, #101626);
  color: var(--c);
  font: 700 12px var(--font);
}
/* Initials sit behind the favicon and show if it cannot load */
.mark::before {
  content: attr(data-initials);
}
.mark img {
  position: absolute;
  inset: 7px;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--c) 18%, #101626);
}
.text {
  min-width: 0;
}
.text strong {
  display: block;
  font-size: 14.5px;
  line-height: 1.3;
  color: #fff;
}
.text small {
  display: block;
  margin-top: 2px;
  overflow: hidden;
  font: 11px ui-monospace, Menlo, monospace;
  color: var(--muted);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.text em {
  display: -webkit-box;
  margin-top: 8px;
  overflow: hidden;
  font-size: 12.5px;
  font-style: normal;
  line-height: 1.5;
  color: #94a3b8;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.empty {
  margin: 28px 0;
  text-align: center;
  font-size: 14px;
  color: var(--muted);
}
.more {
  display: block;
  width: 100%;
  height: 42px;
  margin-top: 16px;
  border: 1px dashed rgba(148, 163, 184, .35);
  border-radius: 12px;
  background: transparent;
  color: #e2e8f0;
  font: 600 13px var(--font);
  cursor: pointer;
  transition: background .2s, border-color .2s;
}
.more:hover {
  border-color: rgba(148, 163, 184, .6);
  background: rgba(255, 255, 255, .04);
}
.more[hidden] {
  display: none;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(10px); }
}
@keyframes pulse {
  50% { opacity: .35; }
}

@media (max-width: 900px) {
  .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 620px) {
  .head { margin-bottom: 16px; }
  .head .stat { padding: 8px 12px; }
  .stat b { font-size: 22px; }
  .search { flex: 1 1 100%; }
  .filters {
    padding-right: 28px;
    -webkit-mask-image: linear-gradient(to right, #000 85%, transparent);
    mask-image: linear-gradient(to right, #000 85%, transparent);
  }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .body { padding: 8px 11px 12px; }
  .mark, .text em { display: none; }
  .text strong { font-size: 13px; }
  .tag { left: 8px; bottom: 6px; padding: 4px 7px; font-size: 9.5px; }
}
@media (hover: none) {
  .go { width: 26px; height: 26px; font-size: 13px; opacity: 1; transform: none; }
}`,
    js: `// One object per site
const sites = [
${EXPLORER_SITES}
];

const SHOTS = "https://minisites.codelove.in/founder/";
const LABEL = { web: "Creator & Web", media: "Video & Audio", design: "3D & Design", games: "Games" };

const grid = document.getElementById("grid");
const count = document.getElementById("count");
const empty = document.getElementById("empty");
const more = document.getElementById("more");
const search = document.getElementById("q");
const filters = document.getElementById("filters");

let cat = "all";
let showAll = false;

// How many sites sit behind each filter chip
for (const b of filters.querySelectorAll("button")) {
  const c = b.dataset.cat;
  b.querySelector("b").textContent = c === "all" ? sites.length : sites.filter((s) => s.cat === c).length;
}

// "Free 3D Models" -> "FM": first letters of the words that start with a letter
const initials = (name) => name.split(" ").filter((w) => w[0] > "9").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const columns = () => getComputedStyle(grid).gridTemplateColumns.split(" ").length;

function card(s, i) {
  return \`<a class="card" data-cat="\${s.cat}" href="\${s.url}" target="_blank" rel="noopener" style="--i:\${i}">
    <span class="shot" data-initials="\${initials(s.name)}">
      <img src="\${SHOTS + s.shot}.webp" alt="\${s.name} website" loading="lazy">
      <span class="tag"><i></i>\${LABEL[s.cat]}</span>
      <span class="go" aria-hidden="true">&#8599;</span>
    </span>
    <span class="body">
      <span class="mark" data-initials="\${initials(s.name)}"><img src="\${s.url}/favicon.ico" alt="" loading="lazy"></span>
      <span class="text">
        <strong>\${s.name}</strong>
        <small>\${s.url.replace("https://", "")}</small>
        <em>\${s.about}</em>
      </span>
    </span>
  </a>\`;
}

function draw() {
  const q = search.value.trim().toLowerCase();
  const list = sites.filter((s) =>
    (cat === "all" || s.cat === cat) &&
    (!q || (s.name + " " + s.url + " " + s.about).toLowerCase().includes(q))
  );
  // "All" opens with two rows; a filter or a search shows every match
  const rows = columns() * 2;
  const folded = cat === "all" && !q && list.length > rows;
  grid.innerHTML = (folded && !showAll ? list.slice(0, rows) : list).map(card).join("");
  count.textContent = list.length;
  empty.hidden = list.length > 0;
  more.hidden = !folded;
  more.textContent = showAll ? "Show fewer" : \`Show all \${list.length} sites\`;
}

// A screenshot or favicon that cannot load leaves the coloured initials behind it
grid.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG") e.target.remove();
}, true);

filters.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  filters.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
  cat = b.dataset.cat;
  draw();
});
search.addEventListener("input", draw);
more.addEventListener("click", () => {
  showAll = !showAll;
  draw();
});

// Redraw only when the number of columns changes
let cols = columns();
addEventListener("resize", () => {
  if (columns() !== cols) {
    cols = columns();
    draw();
  }
});
draw();`,
  },
  {
    id: "theme-studio",
    title: "Live CSS Variable Design Token Customizer",
    short: "Design Token Studio",
    tagline: "CSS variables that restyle a whole page as you change them.",
    file: "theme-studio.html",
    icon: Palette,
    html: `<section class="studio" id="studio">
  <aside class="panel">
    <header>
      <span class="eyebrow">Design tokens</span>
      <h3>Theme studio</h3>
      <p>MiniSites templates read a few CSS variables. Change one and the page updates at once.</p>
    </header>

    <div class="field">
      <span class="label">Accent colour</span>
      <div class="swatches" data-token="accent">
        <button type="button" class="on" data-v="#6366f1" style="--s:#6366f1" aria-label="Indigo"></button>
        <button type="button" data-v="#0ea5e9" style="--s:#0ea5e9" aria-label="Sky"></button>
        <button type="button" data-v="#10b981" style="--s:#10b981" aria-label="Emerald"></button>
        <button type="button" data-v="#f59e0b" style="--s:#f59e0b" aria-label="Amber"></button>
        <button type="button" data-v="#f43f5e" style="--s:#f43f5e" aria-label="Rose"></button>
        <button type="button" data-v="#a855f7" style="--s:#a855f7" aria-label="Purple"></button>
      </div>
    </div>

    <label class="field">
      <span class="label">Corner radius <output id="radiusOut">14px</output></span>
      <input id="radius" type="range" min="0" max="28" value="14">
    </label>

    <div class="field">
      <span class="label">Page</span>
      <div class="seg" data-token="mode">
        <button type="button" class="on" data-v="dark">Dark</button>
        <button type="button" data-v="light">Light</button>
      </div>
    </div>

    <div class="field">
      <span class="label">Font</span>
      <div class="seg" data-token="font">
        <button type="button" class="on" data-v="sans">Sans</button>
        <button type="button" data-v="serif">Serif</button>
        <button type="button" data-v="mono">Mono</button>
      </div>
    </div>

    <pre class="out" id="out"></pre>
  </aside>

  <div class="stage">
    <div class="browser">
      <div class="chrome"><i></i><i></i><i></i><span>minisites.codelove.in/priya-bakes</span></div>
      <div class="site" id="site">
        <nav>
          <span class="logo"><i></i>Priya Bakes</span>
          <span class="links"><span>Menu</span><span>Story</span><span>Visit</span></span>
          <span class="btn small">Order</span>
        </nav>
        <div class="hero">
          <span class="chip">Open today, 7 am to 9 pm</span>
          <h4>Fresh bread, baked every morning</h4>
          <p>Sourdough, buns and birthday cakes from a small home kitchen. Order before noon and pick up the same day.</p>
          <div class="actions">
            <span class="btn">Order on WhatsApp</span>
            <span class="btn ghost">See the menu</span>
          </div>
        </div>
        <div class="tiles">
          <div><b>4.9</b><span>Google rating</span></div>
          <div><b>30+</b><span>Bakes a day</span></div>
          <div><b>6 yrs</b><span>In the area</span></div>
        </div>
      </div>
    </div>
  </div>
</section>`,
    css: `.studio {
  --accent: #6366f1;
  --on-accent: #fff;
  --radius: 14px;
  display: grid;
  grid-template-columns: minmax(0, 300px) minmax(0, 1fr);
  gap: 20px;
  color: var(--text);
}

/* Controls */
.panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: rgba(255, 255, 255, .03);
  font-family: ui-sans-serif, system-ui, sans-serif;
}
.eyebrow {
  font: 600 11px/1 ui-sans-serif, system-ui, sans-serif;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--accent);
  transition: color .3s;
}
h3 {
  margin: 10px 0 6px;
  font-size: 20px;
  letter-spacing: -.01em;
  color: #fff;
}
header p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--muted);
}
.field {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: #cbd5e1;
}
.label output {
  font: 12px ui-monospace, Menlo, monospace;
  color: var(--muted);
}
.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.swatches button {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  background: var(--s);
  cursor: pointer;
  transition: transform .2s, box-shadow .2s;
}
.swatches button:hover {
  transform: scale(1.1);
}
.swatches button.on {
  box-shadow: 0 0 0 3px #0e1322, 0 0 0 5px var(--s);
}
input[type="range"] {
  width: 100%;
  margin: 0;
  accent-color: var(--accent);
  cursor: pointer;
}
.seg {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: rgba(255, 255, 255, .04);
}
.seg button {
  height: 32px;
  border: 0;
  border-radius: 7px;
  background: none;
  color: var(--muted);
  font: 600 12.5px ui-sans-serif, system-ui, sans-serif;
  cursor: pointer;
  transition: background .2s, color .2s;
}
.seg button.on {
  background: var(--accent);
  color: var(--on-accent);
}
.out {
  margin: 0;
  padding: 14px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #060912;
  font: 12px/1.7 ui-monospace, Menlo, monospace;
  color: #e2e8f0;
}
.out i { font-style: normal; color: #7dd3fc; }
.out b { font-weight: 400; color: #fdba74; }

/* Live page */
.stage {
  display: grid;
  place-items: center;
  padding: 28px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background:
    radial-gradient(60% 60% at 85% 0%, color-mix(in srgb, var(--accent) 32%, transparent), transparent 70%),
    radial-gradient(rgba(148, 163, 184, .14) 1px, transparent 1px) 0 0 / 18px 18px;
}
.browser {
  width: 100%;
  max-width: 640px;
  overflow: hidden;
  border-radius: 14px;
  box-shadow: 0 30px 60px -25px rgba(0, 0, 0, .8), 0 0 0 1px rgba(255, 255, 255, .08);
}
.chrome {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  background: #1c2132;
}
.chrome i {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #475569;
}
.chrome span {
  flex: 1;
  min-width: 0;
  margin-left: 8px;
  padding: 4px 10px;
  overflow: hidden;
  border-radius: 6px;
  background: rgba(0, 0, 0, .25);
  font: 11px ui-monospace, Menlo, monospace;
  color: #94a3b8;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.site {
  --page: #0f1422;
  --ink: #f8fafc;
  --soft: #94a3b8;
  --card: #171e30;
  --line: rgba(148, 163, 184, .16);
  padding: 18px 24px 26px;
  background: var(--page);
  color: var(--ink);
  font-family: var(--font);
  transition: background-color .35s, color .35s;
}
.site.light {
  --page: #fffaf5;
  --ink: #1c1917;
  --soft: #57534e;
  --card: #ffffff;
  --line: rgba(28, 25, 23, .1);
}
nav {
  display: flex;
  align-items: center;
  gap: 18px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
}
.logo i {
  width: 22px;
  height: 22px;
  border-radius: calc(var(--radius) / 2);
  background: var(--accent);
}
.links {
  display: flex;
  gap: 18px;
  margin-left: auto;
  font-size: 13px;
  color: var(--soft);
}
.btn {
  display: inline-flex;
  align-items: center;
  height: 42px;
  padding: 0 18px;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--on-accent);
  font-size: 14px;
  font-weight: 600;
  transition: background-color .3s, color .3s;
}
.btn.small {
  height: 32px;
  padding: 0 14px;
  font-size: 12.5px;
}
.btn.ghost {
  background: transparent;
  color: var(--ink);
  box-shadow: inset 0 0 0 1px var(--line);
}
.hero {
  padding: 32px 0 26px;
}
.chip {
  display: inline-block;
  padding: 5px 11px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
}
h4 {
  max-width: 460px;
  margin: 14px 0 10px;
  font-size: clamp(24px, 4vw, 36px);
  line-height: 1.1;
  letter-spacing: -.02em;
}
.hero p {
  max-width: 440px;
  margin: 0 0 22px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--soft);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.tiles div {
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--card);
  transition: background-color .35s;
}
.tiles b {
  display: block;
  font-size: 22px;
  color: var(--accent);
}
.tiles span {
  font-size: 12px;
  color: var(--soft);
}

@media (max-width: 760px) {
  .studio { grid-template-columns: minmax(0, 1fr); }
  .stage { order: -1; padding: 14px; }
}
@media (max-width: 480px) {
  .links { display: none; }
  .btn.small { margin-left: auto; }
  .site { padding: 14px 16px 18px; }
  .hero { padding: 24px 0 20px; }
  .btn { height: 38px; padding: 0 14px; font-size: 13px; }
  .tiles { gap: 8px; }
  .tiles div { padding: 10px; }
  .tiles b { font-size: 18px; }
  .tiles span { font-size: 11px; }
  .panel { padding: 18px; }
}`,
    js: `const studio = document.getElementById("studio");
const site = document.getElementById("site");
const out = document.getElementById("out");
const radius = document.getElementById("radius");
const radiusOut = document.getElementById("radiusOut");

const FONTS = {
  sans: "ui-sans-serif, system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, Menlo, monospace",
};
const PAGES = { dark: "#0f1422", light: "#fffaf5" };
const tokens = { accent: "#6366f1", radius: 14, mode: "dark", font: "sans" };

// Dark text on a light accent, white text on a deep one
function inkFor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#111827" : "#ffffff";
}

function apply() {
  const vars = {
    "--accent": tokens.accent,
    "--on-accent": inkFor(tokens.accent),
    "--radius": tokens.radius + "px",
    "--font": FONTS[tokens.font],
  };
  for (const [name, value] of Object.entries(vars)) studio.style.setProperty(name, value);
  site.classList.toggle("light", tokens.mode === "light");
  radiusOut.textContent = vars["--radius"];

  // Show the tokens as the CSS a template would read
  const lines = Object.entries({ ...vars, "--page": PAGES[tokens.mode] })
    .map(([name, value]) => \`  <i>\${name}</i>: <b>\${value}</b>;\`);
  out.innerHTML = ":root {\\n" + lines.join("\\n") + "\\n}";
}

// The swatches and both switches share one click handler
studio.addEventListener("click", (e) => {
  const b = e.target.closest("[data-token] button");
  if (!b) return;
  const group = b.parentElement;
  group.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
  tokens[group.dataset.token] = b.dataset.v;
  apply();
});

radius.addEventListener("input", () => {
  tokens.radius = radius.value;
  apply();
});

apply();`,
  },
];

/** Editor tabs: short labels on a phone, file names from sm up. */
const VIEWS = [
  { id: "preview", label: "Preview", file: "Preview", dot: "" },
  { id: "html", label: "HTML", file: "index.html", dot: "bg-orange-400" },
  { id: "css", label: "CSS", file: "style.css", dot: "bg-sky-400" },
  { id: "js", label: "JS", file: "script.js", dot: "bg-yellow-300" },
] as const;

const PHONE_SHOTS = new Set(CODELOVE_24_ECOSYSTEM.map((s) => s.shot).filter((s) => s !== "codelove" && s !== "gowtham"));
const CATEGORIES = ["All", "Creator & Web", "Video & Audio", "3D & Design", "Games"] as const;
const SITE_COUNT = CODELOVE_24_ECOSYSTEM.length;

/** Phones fanned out in the first screen, left to right. The middle one stands tallest. */
const FAN = ["models", "games", "linkinbio", "voltarc", "utubeflow", "javaplay", "apps"];
const FAN_MID = (FAN.length - 1) / 2;

/** Warm gold from Gowtham's own portfolio, used only in the first screen. */
const GOLD = "#e8c27c";

const hostOf = (url: string) => url.replace("https://", "");
const siteOf = (shot: string) => CODELOVE_24_ECOSYSTEM.find((s) => s.shot === shot)!;

function FounderHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0c0b09] text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_50%_0%,rgba(232,194,124,0.20),transparent_70%),radial-gradient(45%_40%_at_50%_100%,rgba(232,194,124,0.16),transparent_75%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000,transparent)]"
      />

      <Container className="pt-14 text-center sm:pt-20 lg:max-w-7xl">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] py-1 pl-1 pr-4 text-xs font-medium text-white/80 backdrop-blur sm:text-sm">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full font-serif text-sm font-bold text-[#1a1408]"
            style={{ background: `linear-gradient(135deg, #f6dea6, ${GOLD} 55%, #b8893f)` }}
          >
            G
          </span>
          Gowtham, founder of CodeLove
        </span>

        <h1 className="font-display mx-auto mt-6 max-w-4xl text-balance text-[2.5rem] font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
          {SITE_COUNT} Free Websites &amp; Online Tools{" "}
          <span className="block bg-clip-text pb-1 text-transparent" style={{ backgroundImage: `linear-gradient(100deg, #f7e3b3, ${GOLD} 45%, #c99a4e)` }}>
            by CodeLove
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
          Free video tools, 3D model libraries, browser games, creator pages and the MiniSites website builder. Every site opens fast on any phone, needs no login and stays free.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="#founder-sites"
            className="inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-[#1a1408] shadow-lg shadow-[#e8c27c]/20 transition hover:brightness-105 active:scale-[0.98]"
            style={{ background: `linear-gradient(135deg, #f6dea6, ${GOLD})` }}
          >
            <Globe className="h-4 w-4" /> See all {SITE_COUNT} sites
          </a>
          <a
            href="https://gowtham.codelove.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Visit my portfolio <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <dl className="mx-auto mt-10 flex max-w-xl flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-white/55">
          {[
            [String(SITE_COUNT), "live websites"],
            ["3,100+", "browser games"],
            ["₹0", "for every user"],
          ].map(([v, l]) => (
            <div key={l} className="flex items-baseline gap-1.5">
              <dt className="font-display text-xl font-bold text-white">{v}</dt>
              <dd>{l}</dd>
            </div>
          ))}
        </dl>

        {/* Fan of real phone screenshots, cut off by the bottom edge */}
        <div className="relative mx-auto mt-10 aspect-[1.5] max-w-5xl sm:mt-12 sm:aspect-[2.45] lg:aspect-[2.8]">
          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            {FAN.map((shot, i) => {
              const d = i - FAN_MID;
              const far = Math.abs(d);
              const site = siteOf(shot);
              return (
                <a
                  key={shot}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${site.name}, ${hostOf(site.url)}`}
                  className={`group relative -mx-[5%] w-[36%] shrink-0 sm:-mx-[3.4%] sm:w-[22%] lg:-mx-[2.6%] lg:w-[19%] ${far === 3 ? "hidden sm:block" : ""}`}
                  style={{
                    zIndex: 10 - far,
                    transform: `translateY(${far * far * 4 + far * 8}%) rotate(${d * 5}deg)`,
                    transformOrigin: "50% 120%",
                  }}
                >
                  <span
                    className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 font-mono text-[11px] font-medium text-zinc-900 opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{ rotate: `${-d * 5}deg` }}
                  >
                    {hostOf(site.url)}
                  </span>
                  <span className="block translate-y-[10%] rounded-[1.6rem] bg-zinc-900 p-[3.5%] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] ring-1 ring-white/15 transition-transform duration-300 ease-out group-hover:translate-y-[4%] sm:rounded-[2.1rem]">
                    <span className="relative block aspect-[9/19.5] overflow-hidden rounded-[1.35rem] bg-zinc-800 sm:rounded-[1.8rem]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={founderShot(shot, true)}
                        alt=""
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-cover object-top"
                      />
                      <span className={`absolute inset-0 bg-black transition-opacity duration-300 group-hover:opacity-0 ${far === 0 ? "opacity-0" : far === 1 ? "opacity-15" : "opacity-30"}`} />
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-[#0c0b09] to-transparent" />
        </div>
      </Container>
    </section>
  );
}

function FeaturedSiteCard({ site }: { site: EcosystemSiteItem }) {
  const host = hostOf(site.url);
  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group grid overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 sm:col-span-2 lg:col-span-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
    >
      {/* Picture half: browser fills the panel and runs off the bottom edge, phone in front */}
      <div className="relative min-h-[240px] overflow-hidden bg-zinc-950 sm:min-h-[340px] lg:order-2 lg:min-h-[400px]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_70%_at_70%_0%,color-mix(in_srgb,var(--primary)_45%,transparent),transparent_70%)]" />
        <div className="absolute left-[7%] right-[7%] top-[11%] overflow-hidden rounded-t-xl shadow-2xl shadow-black/60 ring-1 ring-white/15 transition-transform duration-500 group-hover:-translate-y-1.5 lg:left-[8%] lg:right-[16%] lg:top-[13%]">
          <div className="flex h-6 items-center gap-1.5 bg-zinc-800 px-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 rounded-full bg-zinc-600" />
            ))}
            <span className="ml-2 truncate font-mono text-[10px] text-zinc-400">{host}</span>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={founderShot(site.shot)} alt={`${site.name} website`} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
          </div>
        </div>
        {PHONE_SHOTS.has(site.shot) && (
          <div className="absolute bottom-[-8%] right-[5%] w-[21%] rounded-[1.4rem] bg-zinc-900 p-[1.2%] shadow-2xl shadow-black/70 ring-1 ring-white/20 transition-transform duration-500 group-hover:-translate-y-3 sm:rounded-[1.8rem] lg:right-[6%] lg:w-[22%]">
            <div className="relative aspect-[9/19] overflow-hidden rounded-[1.15rem] bg-white sm:rounded-[1.5rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={founderShot(site.shot, true)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
            </div>
          </div>
        )}
      </div>

      {/* Words half */}
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:order-1 lg:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">You are here</span>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">{site.category}</span>
        </div>
        <h3 className="font-display mt-4 text-3xl font-bold tracking-tight transition-colors group-hover:text-primary sm:text-4xl">{site.name}</h3>
        <p className="mt-3 max-w-md leading-relaxed text-muted-foreground sm:text-lg">{site.summary}</p>
        <ul className="mt-6 space-y-2.5 text-sm">
          {["Templates made with real photos", "Separate phone and desktop layouts", "Your own HTML, CSS and JavaScript"].map((point) => (
            <li key={point} className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-foreground px-4 text-sm font-semibold text-background transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            Open the site <ArrowUpRight className="h-4 w-4" />
          </span>
          <span className="truncate font-mono text-xs text-muted-foreground">{host}</span>
        </div>
      </div>
    </a>
  );
}

function SiteCard({ site, big = false }: { site: EcosystemSiteItem; big?: boolean }) {
  if (big) return <FeaturedSiteCard site={site} />;
  const host = hostOf(site.url);
  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10"
    >
      <div className="relative overflow-hidden bg-zinc-950 p-3 pb-0 sm:p-4 sm:pb-0">
        <div className="w-full overflow-hidden rounded-t-xl ring-1 ring-white/10">
          <div className="flex h-5 items-center gap-1 bg-zinc-800 px-2.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            ))}
            <span className="ml-2 truncate font-mono text-[9px] text-zinc-400">{host}</span>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={founderShot(site.shot)}
              alt={`${site.name} website`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">{site.category}</span>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
        </div>
        <h3 className="mt-3 font-display text-lg font-bold tracking-tight transition-colors group-hover:text-primary">{site.name}</h3>
        <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">{site.summary}</p>
        <p className="mt-4 truncate font-mono text-xs text-muted-foreground">{host}</p>
      </div>
    </a>
  );
}

export function GowthamShowcase() {
  const [activeMod, setActiveMod] = useState(0);
  const [viewMode, setViewMode] = useState<"preview" | "html" | "css" | "js">("preview");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [copied, setCopied] = useState(false);

  const mod = DEMO_MODULES[activeMod];
  const viewLabel = VIEWS.find((v) => v.id === viewMode)!.label;
  const visibleSites = category === "All" ? CODELOVE_24_ECOSYSTEM : CODELOVE_24_ECOSYSTEM.filter((s) => s.category === category);
  const countOf = (c: (typeof CATEGORIES)[number]) => (c === "All" ? CODELOVE_24_ECOSYSTEM.length : CODELOVE_24_ECOSYSTEM.filter((s) => s.category === c).length);

  const handleCopy = () => {
    const code =
      viewMode === "html"
        ? mod.html
        : viewMode === "css"
          ? mod.css
          : viewMode === "js"
            ? mod.js
            : `<style>\n${mod.css}\n</style>\n${mod.html}\n<script>\n${mod.js}\n</script>`;
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <FounderHero />

      {/* Founder sites */}
      <section id="founder-sites" className="scroll-mt-20 py-16 sm:py-24">
        <Container className="lg:max-w-7xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/[0.07] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                Founder Sites
              </span>
              <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">Every website in the CodeLove network</h2>
              <p className="mt-3 text-muted-foreground sm:text-lg">Open any of them. They are all live, free and used every day.</p>
            </div>
            <div role="group" aria-label="Filter sites" className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`h-10 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${
                    category === cat ? "border-foreground bg-foreground text-background" : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat} <span className="opacity-60">{countOf(cat)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-flow-row-dense grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleSites.map((site) => (
              <SiteCard key={site.url} site={site} big={site.shot === "minisites"} />
            ))}
          </div>
        </Container>
      </section>

      {/* Founder note */}
      <section className="border-y border-border bg-card/45 py-16 sm:py-20">
        <Container className="grid items-center gap-10 lg:max-w-7xl lg:grid-cols-[1.1fr_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={founderShot("gowtham")} alt="Gowtham, founder of CodeLove" loading="lazy" className="w-full rounded-3xl border border-border shadow-xl" />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> From the founder
            </span>
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Small, fast tools that anyone can use</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground sm:text-lg">
              I build every CodeLove site to open fast on a cheap phone, work without an account and stay free. MiniSites is the same idea
              for your own website: pick a template, add your photos and publish.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login?tab=signup">
                <Button className="gap-1.5">Build your website</Button>
              </Link>
              <Link href="/websites">
                <Button variant="outline" className="gap-1.5">
                  <Globe className="h-4 w-4" /> Built with MiniSites
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Live HTML / CSS / JS */}
      <section id="live-code" className="relative isolate overflow-hidden py-16 sm:py-24">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(50%_60%_at_50%_0%,color-mix(in_srgb,var(--primary)_10%,transparent),transparent_75%)]"
        />
        <Container className="lg:max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-end lg:gap-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.07] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <Code2 className="h-3.5 w-3.5" /> Code sandbox
              </span>
              <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">Live HTML, CSS and JavaScript</h2>
              <p className="mt-3 text-muted-foreground sm:text-lg">
                Two small demos running in the MiniSites code sandbox, the same one your own code runs in. Try them, then read or copy the source.
              </p>
            </div>

            <div role="group" aria-label="Choose a demo" className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {DEMO_MODULES.map((m, idx) => {
                const on = activeMod === idx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on}
                    title={m.title}
                    onClick={() => {
                      setActiveMod(idx);
                      setViewMode("preview");
                    }}
                    className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-3 sm:items-start text-left transition-all duration-200 sm:p-4 ${
                      on
                        ? "border-primary bg-primary/[0.06] shadow-lg shadow-primary/10 ring-1 ring-primary"
                        : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors sm:h-10 sm:w-10 ${
                        on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      <m.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className={`block text-sm font-semibold leading-tight ${on ? "text-foreground" : "text-foreground/85"}`}>{m.short}</span>
                      <span className="mt-1 hidden text-xs leading-snug text-muted-foreground sm:block">{m.tagline}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editor window */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-900/10 bg-[#0b0f19] shadow-2xl shadow-zinc-900/20 dark:border-white/10 dark:shadow-black/50 sm:mt-10 sm:rounded-3xl">
            {/* Title bar */}
            <div className="grid h-11 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-white/[0.06] bg-[#111726] px-4">
              <div className="flex gap-1.5" aria-hidden>
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-zinc-400">
                <Braces className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                <span className="truncate">{mod.file}</span>
              </div>
              <span className="hidden items-center gap-1.5 justify-self-end rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5" /> Sandboxed
              </span>
            </div>

            {/* File tabs and copy */}
            <div className="flex items-stretch border-b border-white/[0.06] bg-[#0e1321]">
              <div role="group" aria-label="View" className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto">
                {VIEWS.map((v) => {
                  const on = viewMode === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setViewMode(v.id)}
                      className={`relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-r border-white/[0.06] px-3.5 font-mono text-xs transition-colors sm:px-5 ${
                        on ? "bg-[#0b0f19] text-white" : "text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-300"
                      }`}
                    >
                      {on && <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-primary" />}
                      {v.id === "preview" ? <Eye className="h-3.5 w-3.5" /> : <span aria-hidden className={`h-2 w-2 rounded-full ${v.dot}`} />}
                      <span className="sm:hidden">{v.label}</span>
                      <span className="hidden sm:inline">{v.file}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={viewMode === "preview" ? "Copy full snippet" : `Copy ${viewLabel}`}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-l border-white/[0.06] px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.05] hover:text-white sm:px-4"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{copied ? "Copied" : viewMode === "preview" ? "Copy full snippet" : `Copy ${viewLabel}`}</span>
              </button>
            </div>

            {/* The preview stays loaded while the code is read, so the demo keeps its state. */}
            <div
              className={
                viewMode === "preview"
                  ? "bg-[radial-gradient(70%_60%_at_50%_0%,rgba(99,102,241,0.13),transparent_70%)] p-3 sm:p-6 lg:p-8"
                  : "hidden"
              }
            >
              <CodeFrame title={mod.title} html={mod.html} css={mod.css} js={mod.js} theme={SANDBOX_THEME} />
            </div>
            {viewMode !== "preview" && <CodeView code={mod[viewMode]} lang={viewMode} />}

            {/* Status bar */}
            <div className="flex h-8 items-center justify-between gap-3 border-t border-white/[0.06] bg-[#111726] px-4 font-mono text-[11px] text-zinc-500">
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {viewMode === "preview" ? "Running live" : `${countLines(mod[viewMode])} lines`}
              </span>
              <span className="truncate">
                HTML {countLines(mod.html)} · CSS {countLines(mod.css)} · JS {countLines(mod.js)}
              </span>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
