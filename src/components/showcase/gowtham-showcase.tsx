"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Code2, Copy, Eye, Globe, Layers, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { CodeFrame, type CodeTheme } from "@/components/site/code-frame";

export interface EcosystemSiteItem {
  name: string;
  url: string;
  category: "3D & Design" | "Games" | "Video & Audio" | "Creator & Web";
  summary: string;
}

export const CODELOVE_24_ECOSYSTEM: EcosystemSiteItem[] = [
  { name: "CodeLove Hub", url: "https://codelove.in", category: "Creator & Web", summary: "Central portal, guides, blog & search directory for every tool." },
  { name: "Gowtham Portfolio", url: "https://gowtham.codelove.in", category: "Creator & Web", summary: "Full-stack developer portfolio & architecture showcase." },
  { name: "Free 3D Models", url: "https://models.codelove.in", category: "3D & Design", summary: "Instant no-login .GLB & .GLTF 3D assets with Three.js preview." },
  { name: "VOLTARC Arcade", url: "https://voltarc.codelove.in", category: "Games", summary: "3,100+ instant HTML5 & WebGL games with ratings & replies." },
  { name: "3D Browser Games", url: "https://games.codelove.in", category: "Games", summary: "Unblocked instant 3D browser games built for desktop & mobile." },
  { name: "MiniSites Studio", url: "https://minisites.codelove.in", category: "Creator & Web", summary: "Multi-section website builder with custom HTML/CSS/JS sandboxes." },
  { name: "LinkinBio Maker", url: "https://linkinbio.codelove.in", category: "Creator & Web", summary: "Free bio link pages with QR code, themes & real-time click tracking." },
  { name: "Insta Downloader", url: "https://downloader.codelove.in", category: "Video & Audio", summary: "Fast Instagram Reels, video & photo saver without logins." },
  { name: "Apps & Utilities", url: "https://apps.codelove.in", category: "Creator & Web", summary: "Web utilities & Android tools built for speed." },
  { name: "Video to Images", url: "https://videotoimages.codelove.in", category: "Video & Audio", summary: "Extract lossless video frames & compress MP4 locally in browser." },
  { name: "AI Video Maker", url: "https://videomaker.codelove.in", category: "Video & Audio", summary: "Turn scripts into talking character or text explainer videos." },
  { name: "Video Cut", url: "https://videocut.codelove.in", category: "Video & Audio", summary: "Split, trim & batch-export vertical shorts fast." },
  { name: "Video to GIF", url: "https://videotogif.codelove.in", category: "Video & Audio", summary: "Convert clips to lightweight GIF animations client-side." },
  { name: "Satisfying Video Maker", url: "https://satisfying-video-maker.codelove.in", category: "Video & Audio", summary: "Real-time physics & ASMR canvas simulation studio." },
  { name: "uTubeFlow", url: "https://utubeflow.codelove.in", category: "Video & Audio", summary: "YouTube workflow automation, bulk scheduling & metadata tools." },
  { name: "JavaPlay J2ME", url: "https://javaplay.codelove.in", category: "Games", summary: "Play classic retro J2ME mobile games directly in the browser." },
  { name: "Toolkit Converters", url: "https://toolkit.codelove.in", category: "Creator & Web", summary: "Browser-side PDF, image & code formatting utilities." },
  { name: "Webly SEO Tools", url: "https://webly.codelove.in", category: "Creator & Web", summary: "Website audits, rank trackers, sitemaps & technical checkers." },
  { name: "AI Noise Remover", url: "https://noiseremover.codelove.in", category: "Video & Audio", summary: "Clean voice recordings, cut, join & export studio audio." },
  { name: "Audio to Text", url: "https://audiototext.codelove.in", category: "Video & Audio", summary: "Timestamped Tamil, Tanglish & English transcription tool." },
  { name: "Audio Translator", url: "https://audiotranslator.codelove.in", category: "Video & Audio", summary: "Translate audio & subtitles cleanly between regional & English." },
  { name: "Free SVG Icons", url: "https://icons.codelove.in", category: "3D & Design", summary: "Crisp downloadable SVG icon sets for web & app UI." },
  { name: "Free HDRI Maps", url: "https://hdri.codelove.in", category: "3D & Design", summary: "360° high-dynamic-range environment maps for 3D lighting." },
  { name: "PBR Textures", url: "https://pbr-textures.codelove.in", category: "3D & Design", summary: "Seamless Blender/Unity/Unreal PBR material texture packs." },
];

interface DemoModule {
  id: string;
  title: string;
  tagline: string;
  html: string;
  css: string;
  js: string;
}

const SANDBOX_THEME: CodeTheme = {
  accent: "#38bdf8",
  accentText: "#04131c",
  text: "#f8fafc",
  muted: "#94a3b8",
  bg: "#090d16",
  surface: "#111827",
  border: "rgba(148,163,184,0.22)",
  radius: 16,
  font: "ui-sans-serif, system-ui, sans-serif",
  headFont: "ui-sans-serif, system-ui, sans-serif",
};

const DEMO_MODULES: DemoModule[] = [
  {
    id: "ecosystem-radar",
    title: "CodeLove 24-Site Interactive Explorer",
    tagline: "Built with pure CSS Grid, glass gradients & zero-dependency Vanilla JS filtering.",
    html: `<div class="panel">
  <div class="top">
    <div>
      <span class="pill">HTML + CSS + JS ENGINE</span>
      <h2>CodeLove 24-Site Ecosystem Explorer</h2>
      <p>Built by Gowtham — click a stack filter below to inspect modules in real time.</p>
    </div>
    <div class="stat"><b id="count">24</b><span>Live Domains</span></div>
  </div>
  <div class="tabs" id="tabs">
    <button class="active" data-cat="all">All (24)</button>
    <button data-cat="3d">3D &amp; Assets (4)</button>
    <button data-cat="games">Games (3)</button>
    <button data-cat="media">Video &amp; Audio (9)</button>
    <button data-cat="web">Web &amp; SaaS (8)</button>
  </div>
  <div class="grid" id="grid"></div>
</div>`,
    css: `.panel { background: linear-gradient(155deg,#0f172a,#090d16); border:1px solid var(--border); border-radius:20px; padding:22px; }
.top { display:flex; flex-wrap:wrap; justify-content:space-between; gap:14px; align-items:center; margin-bottom:18px; }
.pill { display:inline-block; font:700 11px/1 var(--font); letter-spacing:.08em; padding:5px 10px; border-radius:999px; background:rgba(56,189,248,.14); color:#38bdf8; }
h2 { margin:8px 0 4px; font-size:20px; color:#fff; }
p { margin:0; font-size:13px; color:var(--muted); }
.stat { background:rgba(255,255,255,.04); border:1px solid var(--border); border-radius:14px; padding:10px 16px; text-align:center; }
.stat b { display:block; font-size:24px; color:#38bdf8; line-height:1.1; }
.stat span { font-size:11px; color:var(--muted); }
.tabs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
.tabs button { background:rgba(255,255,255,.05); color:#cbd5e1; border:1px solid var(--border); padding:7px 13px; border-radius:999px; font:600 12px var(--font); cursor:pointer; transition:.2s; }
.tabs button.active,.tabs button:hover { background:#38bdf8; color:#04131c; border-color:#38bdf8; }
.grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(175px,1fr)); gap:10px; }
.card { display:flex; flex-direction:column; gap:4px; text-decoration:none; background:rgba(255,255,255,.035); border:1px solid rgba(255,255,255,.09); border-radius:12px; padding:11px 12px; color:#f8fafc; transition:.18s; }
.card:hover { border-color:#38bdf8; transform:translateY(-2px); background:rgba(56,189,248,.09); }
.card small { font-size:10px; text-transform:uppercase; letter-spacing:.06em; color:#38bdf8; }
.card strong { font-size:13px; }
.card span { font-size:11px; color:var(--muted); }`,
    js: `const sites = [
  {n:"CodeLove Hub",u:"https://codelove.in",c:"web",d:"Main tools hub"},
  {n:"Gowtham",u:"https://gowtham.codelove.in",c:"web",d:"Developer portfolio"},
  {n:"Free 3D Models",u:"https://models.codelove.in",c:"3d",d:".GLB / .GLTF assets"},
  {n:"VOLTARC Arcade",u:"https://voltarc.codelove.in",c:"games",d:"3,100+ browser games"},
  {n:"3D Browser Games",u:"https://games.codelove.in",c:"games",d:"Instant WebGL play"},
  {n:"MiniSites Studio",u:"https://minisites.codelove.in",c:"web",d:"Small site builder"},
  {n:"LinkinBio",u:"https://linkinbio.codelove.in",c:"web",d:"Creator bio pages"},
  {n:"Insta Downloader",u:"https://downloader.codelove.in",c:"media",d:"Reels & video saver"},
  {n:"Apps Portal",u:"https://apps.codelove.in",c:"web",d:"Android & web apps"},
  {n:"Video to Images",u:"https://videotoimages.codelove.in",c:"media",d:"Frames & compressor"},
  {n:"AI Video Maker",u:"https://videomaker.codelove.in",c:"media",d:"AI talking videos"},
  {n:"Video Cut",u:"https://videocut.codelove.in",c:"media",d:"Shorts trimmer"},
  {n:"Video to GIF",u:"https://videotogif.codelove.in",c:"media",d:"Clip to GIF maker"},
  {n:"Satisfying Studio",u:"https://satisfying-video-maker.codelove.in",c:"media",d:"Physics simulations"},
  {n:"uTubeFlow",u:"https://utubeflow.codelove.in",c:"media",d:"YouTube automation"},
  {n:"JavaPlay J2ME",u:"https://javaplay.codelove.in",c:"games",d:"Retro J2ME emulator"},
  {n:"Toolkit",u:"https://toolkit.codelove.in",c:"web",d:"Online converters"},
  {n:"Webly",u:"https://webly.codelove.in",c:"web",d:"SEO & speed audit"},
  {n:"Noise Remover",u:"https://noiseremover.codelove.in",c:"media",d:"AI voice cleaner"},
  {n:"Audio to Text",u:"https://audiototext.codelove.in",c:"web",d:"Tamil & English ASR"},
  {n:"Audio Translator",u:"https://audiotranslator.codelove.in",c:"media",d:"Voice & subtitle AI"},
  {n:"SVG Icons",u:"https://icons.codelove.in",c:"3d",d:"Vector UI icons"},
  {n:"HDRI Studio",u:"https://hdri.codelove.in",c:"3d",d:"360 lighting maps"},
  {n:"PBR Textures",u:"https://pbr-textures.codelove.in",c:"3d",d:"3D material maps"}
];
const grid = document.getElementById("grid");
const count = document.getElementById("count");
function draw(cat){
  const list = cat === "all" ? sites : sites.filter(s => s.c === cat);
  count.textContent = list.length;
  grid.innerHTML = list.map(s =>
    '<a class="card" href="'+s.u+'" target="_blank" rel="noopener"><small>'+s.c+'</small><strong>'+s.n+'</strong><span>'+s.d+'</span></a>'
  ).join("");
}
document.getElementById("tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  document.querySelectorAll("#tabs button").forEach(x => x.classList.remove("active"));
  b.classList.add("active");
  draw(b.dataset.cat);
});
draw("all");`,
  },
  {
    id: "css-theme-studio",
    title: "Live CSS Variable Design Token Customizer",
    tagline: "Interactive HTML + CSS Custom Properties + JS generator powering MiniSites UI styling.",
    html: `<div class="studio">
  <div class="controls">
    <h3>Interactive CSS Token Customizer</h3>
    <p>Switch accent palette and glass radius to see CSS variables update live:</p>
    <div class="swatches" id="swatches">
      <button data-c="#38bdf8" style="background:#38bdf8"></button>
      <button data-c="#a855f7" style="background:#a855f7"></button>
      <button data-c="#10b981" style="background:#10b981"></button>
      <button data-c="#f43f5e" style="background:#f43f5e"></button>
      <button data-c="#f59e0b" style="background:#f59e0b"></button>
    </div>
    <label>Corner Radius: <b id="rv">18px</b>
      <input id="rng" type="range" min="4" max="30" value="18">
    </label>
  </div>
  <div class="preview" id="card">
    <span class="tag">LIVE PREVIEW</span>
    <h4>MiniSites Glass Architecture</h4>
    <p>Every block on MiniSites reads dynamic CSS custom properties for instant responsiveness.</p>
    <a href="https://minisites.codelove.in/websites" target="_blank">Explore Live Websites →</a>
  </div>
</div>`,
    css: `.studio { --tok:#38bdf8; --rad:18px; display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px; background:#0b1120; border:1px solid var(--border); border-radius:20px; padding:22px; }
h3 { margin:0 0 6px; font-size:18px; }
h4 { margin:10px 0 6px; font-size:19px; color:#fff; }
p { margin:0 0 14px; font-size:13px; color:var(--muted); }
.swatches { display:flex; gap:10px; margin-bottom:16px; }
.swatches button { width:28px; height:28px; border-radius:999px; border:2px solid rgba(255,255,255,.35); cursor:pointer; }
label { display:flex; flex-direction:column; gap:6px; font-size:12px; color:#e2e8f0; }
input[type=range] { accent-color:var(--tok); cursor:pointer; }
.preview { background:radial-gradient(circle at top right, color-mix(in srgb,var(--tok) 28%, transparent), rgba(255,255,255,.04)); border:1px solid color-mix(in srgb,var(--tok) 55%, rgba(255,255,255,.15)); border-radius:var(--rad); padding:20px; transition:.2s; }
.tag { display:inline-block; font:700 10px var(--font); letter-spacing:.08em; padding:4px 9px; border-radius:999px; background:var(--tok); color:#04131c; }
.preview a { display:inline-block; margin-top:6px; color:var(--tok); font:600 13px var(--font); text-decoration:none; }`,
    js: `const studio = document.querySelector(".studio");
document.getElementById("swatches").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) studio.style.setProperty("--tok", b.dataset.c);
});
document.getElementById("rng").addEventListener("input", (e) => {
  document.getElementById("rv").textContent = e.target.value + "px";
  studio.style.setProperty("--rad", e.target.value + "px");
});`,
  },
];

export function GowthamShowcase() {
  const [activeMod, setActiveMod] = useState(0);
  const [viewMode, setViewMode] = useState<"preview" | "html" | "css" | "js">("preview");
  const [category, setCategory] = useState<"All" | EcosystemSiteItem["category"]>("All");
  const [copied, setCopied] = useState(false);

  const mod = DEMO_MODULES[activeMod];
  const visibleSites =
    category === "All"
      ? CODELOVE_24_ECOSYSTEM
      : CODELOVE_24_ECOSYSTEM.filter((s) => s.category === category);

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
    <section className="py-10 sm:py-14">
      <Container className="space-y-12">
        {/* Founder Summary Header */}
        <div className="grid gap-6 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Gowtham Raj · CodeLove Ecosystem Architecture
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              What we built with HTML, CSS &amp; JavaScript across 24 web apps
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              From client-side WebGL 3D viewers and browser video compressors to multi-section websites and bio link platforms — every interactive tool in the CodeLove network runs fast, free and without login walls.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <a href="https://gowtham.codelove.in" target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="gap-1.5">
                  Visit gowtham.codelove.in <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </a>
              <Link href="/dashboard/sections">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Code2 className="h-3.5 w-3.5" /> Build your own HTML/CSS/JS block
                </Button>
              </Link>
              <Link href="/websites">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Globe className="h-3.5 w-3.5" /> Connected Websites
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Live Websites", value: "24", icon: Globe },
              { label: "Website Templates", value: "48", icon: Layers },
              { label: "HTML5 & 3D Games", value: "3,100+", icon: Sparkles },
              { label: "Interactive Code", value: "HTML/CSS/JS", icon: Code2 },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border/80 bg-background/70 p-4"
              >
                <item.icon className="h-4 w-4 text-primary" />
                <p className="mt-2 text-lg font-bold text-foreground">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive HTML / CSS / JS Sandbox */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight">
                Live Interactive HTML / CSS / JS Modules
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Running live inside MiniSites&apos; isolated Custom Code sandbox (`CodeFrame`). Switch modules or inspect the source code.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {DEMO_MODULES.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setActiveMod(idx);
                    setViewMode("preview");
                  }}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeMod === idx
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m.title}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "preview", label: "Live Preview", icon: Eye },
                    { id: "html", label: "HTML", icon: Code2 },
                    { id: "css", label: "CSS", icon: Code2 },
                    { id: "js", label: "JavaScript", icon: Code2 },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      viewMode === tab.id
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <tab.icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : `Copy ${viewMode === "preview" ? "Full Snippet" : viewMode.toUpperCase()}`}
              </button>
            </div>

            {viewMode === "preview" ? (
              <div className="bg-[#090d16] p-4 sm:p-6">
                <CodeFrame
                  title={mod.title}
                  html={mod.html}
                  css={mod.css}
                  js={mod.js}
                  theme={SANDBOX_THEME}
                />
              </div>
            ) : (
              <pre className="max-h-[420px] overflow-auto bg-zinc-950 p-5 font-mono text-xs leading-relaxed text-zinc-200">
                <code>{viewMode === "html" ? mod.html : viewMode === "css" ? mod.css : mod.js}</code>
              </pre>
            )}
          </div>
        </div>

        {/* Full 24 Websites Grid */}
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight">
                All 24 Connected CodeLove Websites
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Every website engineered across the codelove.in domain ecosystem.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["All", "3D & Design", "Games", "Video & Audio", "Creator & Web"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      category === cat
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleSites.map((site) => (
              <a
                key={site.url}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold text-primary">
                      {site.category}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-foreground transition-colors group-hover:text-primary">
                    {site.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {site.summary}
                  </p>
                </div>
                <p className="mt-4 truncate font-mono text-[11px] text-muted-foreground">
                  {site.url.replace("https://", "")}
                </p>
              </a>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
