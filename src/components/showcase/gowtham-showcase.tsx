"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Code2, Copy, Eye, Globe, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { CodeFrame, type CodeTheme } from "@/components/site/code-frame";
import { founderShot } from "@/lib/photos";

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
          I built {SITE_COUNT} free websites.{" "}
          <span className="block bg-clip-text pb-1 text-transparent" style={{ backgroundImage: `linear-gradient(100deg, #f7e3b3, ${GOLD} 45%, #c99a4e)` }}>
            This is one of them.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
          Hi, I&apos;m Gowtham. I make simple tools that open fast on any phone, need no login and stay free: video tools, 3D libraries,
          games, creator pages and this website builder.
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
      <section className="py-16 sm:py-24">
        <Container className="space-y-4 lg:max-w-7xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Live HTML, CSS and JavaScript</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                These run inside the MiniSites code sandbox, the same one your own code uses. Switch modules or read the source.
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
                    activeMod === idx ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"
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
                      viewMode === tab.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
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
                <CodeFrame title={mod.title} html={mod.html} css={mod.css} js={mod.js} theme={SANDBOX_THEME} />
              </div>
            ) : (
              <pre className="max-h-[420px] overflow-auto bg-zinc-950 p-5 font-mono text-xs leading-relaxed text-zinc-200">
                <code>{viewMode === "html" ? mod.html : viewMode === "css" ? mod.css : mod.js}</code>
              </pre>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
