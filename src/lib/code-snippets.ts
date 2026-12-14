import type { CustomCodeFormat } from "@/lib/types";

/** Ready-made HTML/CSS/JS/Tailwind/React/Markdown snippets for Custom Code & Full Own Website modes.
 *  They use the template's CSS variables so they match any template:
 *  --accent --accent-text --text --muted --bg --surface --border --radius --font --head-font */

export interface CodeSnippet {
  id: string;
  name: string;
  desc: string;
  format?: CustomCodeFormat;
  html: string;
  css: string;
  js: string;
}

export const CODE_VARIABLES = ["--accent", "--accent-text", "--text", "--muted", "--bg", "--surface", "--border", "--radius", "--font", "--head-font"];

export const CODE_SNIPPETS: CodeSnippet[] = [
  {
    id: "single-file-pro",
    name: "Single-File Full HTML (<!DOCTYPE html>)",
    desc: "Complete standalone website in a single HTML file — paste any exported HTML or AI-generated page directly.",
    format: "single",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Single-File Studio</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #07090e; color: #f4f6fb; line-height: 1.6; }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 24px 20px 64px; }
    .nav { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .brand { font-weight: 800; font-size: 18px; letter-spacing: -0.02em; }
    .links { display: flex; gap: 18px; font-size: 14px; color: #9aa5bc; }
    .hero { padding: 64px 0 40px; max-width: 680px; }
    .tag { display: inline-block; padding: 5px 12px; border-radius: 999px; background: rgba(232,184,90,0.14); color: #e8b85a; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }
    h1 { font-size: clamp(32px, 5vw, 54px); line-height: 1.08; margin: 16px 0; }
    .hero p { color: #9aa5bc; font-size: 17px; margin: 0 0 24px; }
    .btn { display: inline-block; padding: 12px 22px; border-radius: 12px; background: #e8b85a; color: #090b10; font-weight: 700; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; margin-top: 28px; }
    .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); border-radius: 16px; padding: 20px; }
    .card h3 { margin: 0 0 8px; font-size: 17px; }
    .card p { margin: 0; color: #9aa5bc; font-size: 14px; }
    footer { margin-top: 52px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.08); color: #64748b; font-size: 13px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="#top">YourStudio</a>
      <nav class="links"><a href="#work">Work</a><a href="#contact">Contact</a></nav>
    </header>
    <section id="top" class="hero">
      <span class="tag">SINGLE-FILE WEBSITE</span>
      <h1>One HTML file. Zero build steps.</h1>
      <p>Paste any full HTML document, Tailwind page, or Three.js experience right here and publish instantly.</p>
      <a class="btn" href="#work">Explore Projects</a>
    </section>
    <section id="work" class="grid">
      <article class="card"><h3>Mobile &amp; Desktop</h3><p>Responsive layout that scales from 360px phones to wide monitors.</p></article>
      <article class="card"><h3>External CDNs</h3><p>Load Tailwind, Google Fonts, Three.js, GSAP or Lottie in &lt;head&gt;.</p></article>
      <article class="card"><h3>Smooth Navigation</h3><p>In-page #anchor links scroll smoothly inside the live site.</p></article>
    </section>
    <footer id="contact">© 2026 YourStudio · Hosted on Minisites</footer>
  </div>
</body>
</html>`,
    css: ``,
    js: ``,
  },
  {
    id: "tailwind-bento",
    name: "Tailwind CSS · Bento Portfolio",
    desc: "Modern bento-grid layout powered by Tailwind CSS utility classes with zero custom CSS needed.",
    format: "tailwind",
    html: `<div class="min-h-screen bg-slate-950 text-slate-100 px-4 py-10 sm:px-8">
  <div class="mx-auto max-w-5xl space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
      <div class="flex items-center gap-3">
        <div class="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 font-bold text-slate-950">G</div>
        <div>
          <p class="font-bold leading-tight">Your Name</p>
          <p class="text-xs text-slate-400">Designer &amp; Indie Builder</p>
        </div>
      </div>
      <a href="https://wa.me/916369494396" class="rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300">Get in touch ↗</a>
    </header>

    <section class="grid gap-4 md:grid-cols-3">
      <div class="md:col-span-2 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-indigo-950/60 p-7">
        <span class="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">● Available for projects</span>
        <h1 class="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">Crafting fast digital products &amp; interactive web tools.</h1>
        <p class="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">Powered by Tailwind CSS right inside Minisites. Edit utility classes freely for mobile and desktop.</p>
      </div>
      <div class="flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900/80 p-6">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-amber-400">Highlights</p>
          <p class="mt-3 text-4xl font-extrabold">24+</p>
          <p class="text-xs text-slate-400">Live web tools shipped</p>
        </div>
        <div class="mt-6 border-t border-white/10 pt-4 text-xs text-slate-400">Fast · Responsive · Free</div>
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
        <h3 class="font-bold">Web Apps</h3>
        <p class="mt-1 text-xs text-slate-400">Next.js, React &amp; TypeScript products built for speed.</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
        <h3 class="font-bold">3D &amp; Motion</h3>
        <p class="mt-1 text-xs text-slate-400">Three.js scenes, interactive Canvas &amp; WebGL games.</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
        <h3 class="font-bold">AI &amp; Media</h3>
        <p class="mt-1 text-xs text-slate-400">Browser-side video, audio &amp; creator workflows.</p>
      </div>
    </section>
  </div>
</div>`,
    css: ``,
    js: ``,
  },
  {
    id: "react-interactive",
    name: "React + JSX · Interactive App",
    desc: "Write real React 18 components with hooks (useState) and Tailwind CSS.",
    format: "react",
    html: `<div id="root"></div>`,
    css: ``,
    js: `const { useState } = React;

const ITEMS = [
  { name: "3D Models", tag: "3D", desc: "6,900+ free GLB models with live preview." },
  { name: "VOLTARC", tag: "Games", desc: "3,000+ instant HTML5 & WebGL browser games." },
  { name: "Video Cut", tag: "Video", desc: "Crop 9:16 vertical Shorts right in your browser." },
  { name: "Noise Remover", tag: "AI", desc: "Clean background noise privately on-device." },
];

function App() {
  const [filter, setFilter] = useState("All");
  const tags = ["All", "3D", "Games", "Video", "AI"];
  const visible = filter === "All" ? ITEMS : ITEMS.filter((x) => x.tag === filter);

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-12 text-zinc-100">
      <div className="mx-auto max-w-3xl">
        <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-bold text-violet-300">REACT + JSX LIVE</span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Interactive React Showcase</h1>
        <p className="mt-2 text-sm text-zinc-400">Built with React hooks &amp; Tailwind right inside Minisites.</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={\`rounded-full px-4 py-1.5 text-xs font-semibold transition \${
                filter === t ? "bg-amber-400 text-zinc-950" : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
              }\`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {visible.map((item) => (
            <div key={item.name} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">{item.tag}</span>
              <h3 className="mt-1 text-lg font-bold">{item.name}</h3>
              <p className="mt-1 text-xs text-zinc-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);`,
  },
  {
    id: "threejs-3d-hero",
    name: "3D WebGL Hero (Three.js Single File)",
    desc: "Interactive 3D rotating crystal canvas powered by Three.js with glass overlay UI.",
    format: "single",
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, sans-serif; background: #05070d; color: #f8fafc; overflow-x: hidden; }
    .stage { position: relative; min-height: 520px; display: grid; place-items: center; padding: 40px 20px; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .glass { position: relative; z-index: 2; max-width: 560px; text-align: center; padding: 32px 24px; border-radius: 24px; background: rgba(9, 13, 24, 0.65); border: 1px solid rgba(255,255,255,0.14); backdrop-filter: blur(14px); }
    h1 { margin: 12px 0; font-size: clamp(28px, 5vw, 44px); line-height: 1.1; }
    p { color: #cbd5e1; font-size: 15px; margin: 0 0 20px; }
    .pill { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgba(56,189,248,0.18); color: #38bdf8; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }
    .cta { display: inline-block; padding: 12px 22px; border-radius: 12px; background: #38bdf8; color: #04131c; font-weight: 700; text-decoration: none; }
  </style>
</head>
<body>
  <section class="stage">
    <canvas id="scene"></canvas>
    <div class="glass">
      <span class="pill">THREE.JS WEBGL</span>
      <h1>Interactive 3D on your MiniSite.</h1>
      <p>Move your mouse or touch to interact with the live 3D geometry behind this glass card.</p>
      <a class="cta" href="https://models.codelove.in">Explore 3D Models ↗</a>
    </div>
  </section>
  <script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
  <script>
    const canvas = document.getElementById("scene");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5;
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7, 1),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
    );
    scene.add(mesh);
    let tx = 0, ty = 0;
    addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 1.6;
      ty = (e.clientY / innerHeight - 0.5) * 1.6;
    });
    function resize() {
      const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize(); addEventListener("resize", resize);
    function tick() {
      mesh.rotation.y += 0.006 + (tx - mesh.rotation.y) * 0.02;
      mesh.rotation.x += 0.004 + (ty - mesh.rotation.x) * 0.02;
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    tick();
  </script>
</body>
</html>`,
    css: ``,
    js: ``,
  },
  {
    id: "markdown-page",
    name: "Markdown · Zero-Code Website",
    desc: "Write clean Markdown (headings, lists, tables, links) — no HTML or CSS required.",
    format: "markdown",
    html: `# Hi, I’m Gowtham 👋

Independent creative web developer from India building **CodeLove** — 24 free web tools, 3D model libraries & browser games.

> "Build tools people search for daily and ship them free with zero login walls."

## What I’ve Built

| Product | What it does | Link |
| --- | --- | --- |
| **Free 3D Models** | 6,900+ GLB models with live viewer | [models.codelove.in](https://models.codelove.in) |
| **VOLTARC Arcade** | 3,000+ instant browser games | [voltarc.codelove.in](https://voltarc.codelove.in) |
| **AI Video Maker** | Lip-synced cartoon videos in 4 languages | [videomaker.codelove.in](https://videomaker.codelove.in) |
| **CodeLove Toolkit** | 54 private in-browser file converters | [toolkit.codelove.in](https://toolkit.codelove.in) |

## Core Stack

- **Frontend & 3D:** Next.js, React, TypeScript, Tailwind CSS, Three.js
- **Cloud & Media:** Firebase, Vercel, WebAssembly, FFmpeg, Android APKs
- **Growth:** Technical SEO, IndexNow, Sitemaps

---

### Let’s Connect

- WhatsApp: [+91 63694 94396](https://wa.me/916369494396)
- Email: [gowtham@codelove.in](mailto:gowtham@codelove.in)
- 3D Portfolio: [gowtham.codelove.in](https://gowtham.codelove.in)`,
    css: ``,
    js: ``,
  },
  {
    id: "full-site",
    name: "Full Website (Header + Hero + Footer)",
    desc: "Complete custom website starter — design your own navigation header, hero, feature grid and footer in HTML, CSS & JS.",
    html: `<header class="site-header">
  <a class="logo" href="#top">YourBrand</a>
  <nav class="nav-links">
    <a href="#work">Work</a>
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>
</header>

<section id="top" class="hero">
  <span class="pill">CUSTOM HTML · CSS · JS WEBSITE</span>
  <h1>Design every pixel — header, body &amp; footer.</h1>
  <p>Edit this HTML, CSS &amp; JavaScript directly to build your entire website without fixed template restrictions.</p>
  <a class="cta" href="#contact" id="ctaBtn">Get in touch →</a>
</section>

<section id="work" class="grid">
  <article class="card"><h3>Fast &amp; Responsive</h3><p>Fits mobile phones and widescreen desktops automatically.</p></article>
  <article class="card"><h3>Full Control</h3><p>Style your own navbar, cards, gradients, animations &amp; scripts.</p></article>
  <article class="card"><h3>Live Analytics</h3><p>Tracked cleanly on minisites.codelove.in with zero extra setup.</p></article>
</section>

<footer id="contact" class="site-footer">
  <p>© 2026 YourBrand · Built with custom HTML, CSS &amp; JS</p>
</footer>`,
    css: `body { margin: 0; background: #090d16; color: #f8fafc; font-family: var(--font); }
.site-header { display: flex; align-items: center; justify-content: space-between; padding: 18px 24px; border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(9,13,22,0.85); backdrop-filter: blur(12px); position: sticky; top: 0; }
.logo { font: 800 18px var(--head-font); color: #fff; text-decoration: none; }
.nav-links { display: flex; gap: 18px; }
.nav-links a { color: #94a3b8; font-size: 14px; font-weight: 500; text-decoration: none; }
.nav-links a:hover { color: #38bdf8; }
.hero { text-align: center; padding: 72px 24px 48px; max-width: 760px; margin: 0 auto; }
.pill { display: inline-block; padding: 5px 12px; border-radius: 999px; background: rgba(56,189,248,0.14); color: #38bdf8; font-size: 11px; font-weight: 700; letter-spacing: .08em; }
.hero h1 { font-family: var(--head-font); font-size: clamp(28px, 6vw, 52px); line-height: 1.08; margin: 16px 0; }
.hero p { color: #94a3b8; font-size: 16px; margin: 0 auto 26px; max-width: 540px; }
.cta { display: inline-block; padding: 13px 26px; border-radius: 999px; background: #38bdf8; color: #04131c; font-weight: 700; text-decoration: none; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; max-width: 960px; margin: 0 auto 56px; padding: 0 24px; }
.card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 22px; }
.card h3 { margin: 0 0 8px; font-size: 17px; }
.card p { margin: 0; font-size: 13px; color: #94a3b8; }
.site-footer { border-top: 1px solid rgba(255,255,255,0.08); padding: 26px 24px; text-align: center; font-size: 13px; color: #64748b; }`,
    js: `document.getElementById("ctaBtn")?.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
});`,
  },
  {
    id: "starter",
    name: "Blank starter",
    desc: "A simple card to start writing your own code.",
    html: `<div class="box">
  <h2>Hello from my code</h2>
  <p>Write any HTML here. Style it in the CSS tab and add behaviour in the JS tab.</p>
  <button id="btn">Click me</button>
</div>`,
    css: `.box {
  padding: 32px;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
  text-align: center;
}
h2 { font-family: var(--head-font); margin: 0 0 8px; }
p { color: var(--muted); margin: 0 0 20px; }
button {
  background: var(--accent);
  color: var(--accent-text);
  border: 0;
  padding: 12px 22px;
  border-radius: 999px;
  font: 600 15px var(--font);
  cursor: pointer;
}`,
    js: `document.getElementById("btn").addEventListener("click", () => {
  alert("It works!");
});`,
  },
  {
    id: "countdown",
    name: "Countdown timer",
    desc: "Days, hours, minutes and seconds to a launch, sale or event.",
    html: `<div class="cd">
  <p class="label">Sale ends in</p>
  <div class="row">
    <div><b id="d">0</b><span>Days</span></div>
    <div><b id="h">0</b><span>Hours</span></div>
    <div><b id="m">0</b><span>Minutes</span></div>
    <div><b id="s">0</b><span>Seconds</span></div>
  </div>
</div>`,
    css: `.cd { text-align: center; padding: 8px 0; }
.label { color: var(--muted); text-transform: uppercase; letter-spacing: .2em; font-size: 12px; font-weight: 700; margin: 0 0 16px; }
.row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; max-width: 560px; margin: 0 auto; }
.row div { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px 6px; }
b { display: block; font: 700 clamp(28px, 7vw, 48px)/1 var(--head-font); color: var(--accent); }
span { display: block; margin-top: 8px; font-size: 12px; color: var(--muted); }`,
    js: `// Change the date and time below (YYYY-MM-DDTHH:MM:SS)
const end = new Date("2027-01-01T00:00:00").getTime();
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  const left = Math.max(0, end - Date.now());
  document.getElementById("d").textContent = Math.floor(left / 86400000);
  document.getElementById("h").textContent = pad(Math.floor(left / 3600000) % 24);
  document.getElementById("m").textContent = pad(Math.floor(left / 60000) % 60);
  document.getElementById("s").textContent = pad(Math.floor(left / 1000) % 60);
}
tick();
setInterval(tick, 1000);`,
  },
  {
    id: "typing",
    name: "Typing headline",
    desc: "A headline that types and erases words one by one.",
    html: `<h2 class="type">We make <span id="word"></span><i>|</i></h2>`,
    css: `.type { font: 700 clamp(28px, 6vw, 52px)/1.15 var(--head-font); text-align: center; margin: 0; }
#word { color: var(--accent); }
i { font-style: normal; color: var(--accent); animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }`,
    js: `const words = ["websites", "brands", "happy customers"];
let w = 0, i = 0, back = false;
const el = document.getElementById("word");
function step() {
  const word = words[w];
  i += back ? -1 : 1;
  el.textContent = word.slice(0, i);
  if (!back && i === word.length) { back = true; return setTimeout(step, 1400); }
  if (back && i === 0) { back = false; w = (w + 1) % words.length; }
  setTimeout(step, back ? 45 : 90);
}
step();`,
  },
  {
    id: "counters",
    name: "Count-up numbers",
    desc: "Numbers that count up when they scroll into view.",
    html: `<div class="nums">
  <div><b data-to="1200">0</b><span>Happy customers</span></div>
  <div><b data-to="15">0</b><span>Years of work</span></div>
  <div><b data-to="98">0</b><span>% would recommend</span></div>
</div>`,
    css: `.nums { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; text-align: center; }
b { display: block; font: 700 clamp(36px, 8vw, 60px)/1 var(--head-font); color: var(--accent); }
span { color: var(--muted); font-size: 14px; }`,
    js: `const els = document.querySelectorAll("[data-to]");
const run = (el) => {
  const to = Number(el.dataset.to), start = performance.now();
  const frame = (t) => {
    const p = Math.min(1, (t - start) / 1500);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
const io = new IntersectionObserver((list) => list.forEach((e) => {
  if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
}));
els.forEach((el) => io.observe(el));`,
  },
  {
    id: "open-now",
    name: "Open now badge",
    desc: "Shows Open now or Closed from your opening hours.",
    html: `<div class="status" id="status">Checking…</div>`,
    css: `.status {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 12px 20px; border-radius: 999px;
  background: var(--surface); border: 1px solid var(--border);
  font: 600 16px var(--font);
}
.status::before { content: ""; width: 10px; height: 10px; border-radius: 50%; background: var(--dot, #999); }
body { text-align: center; }`,
    js: `// Opening hours per day: [open, close] in 24h time. 0 = Sunday.
const hours = {
  0: null,            // Sunday closed
  1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20],
  6: [10, 18],
};
const now = new Date();
const today = hours[now.getDay()];
const h = now.getHours() + now.getMinutes() / 60;
const open = today && h >= today[0] && h < today[1];
const el = document.getElementById("status");
el.textContent = open ? "Open now · closes at " + today[1] + ":00" : "Closed now";
el.style.setProperty("--dot", open ? "#16a34a" : "#dc2626");`,
  },
  {
    id: "before-after",
    name: "Before / after slider",
    desc: "Drag to compare two photos (makeovers, repairs, edits).",
    html: `<div class="ba" id="ba">
  <img src="https://minisites.codelove.in/bg-images/bg-7.jpg" alt="After">
  <div class="before" id="before"><img src="https://minisites.codelove.in/bg-images/bg-8.jpg" alt="Before"></div>
  <input type="range" min="0" max="100" value="50" id="range" aria-label="Compare">
  <span class="tag l">Before</span><span class="tag r">After</span>
</div>`,
    css: `.ba { position: relative; max-width: 760px; margin: 0 auto; aspect-ratio: 16/10; overflow: hidden; border-radius: var(--radius); }
.ba img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.before { position: absolute; inset: 0; width: 50%; overflow: hidden; border-right: 3px solid #fff; }
.before img { width: 760px; max-width: none; }
input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; margin: 0; }
.tag { position: absolute; top: 12px; background: rgba(0,0,0,.6); color: #fff; font: 600 12px var(--font); padding: 4px 10px; border-radius: 999px; }
.l { left: 12px; } .r { right: 12px; }`,
    js: `const box = document.getElementById("ba");
const before = document.getElementById("before");
const fit = () => (before.firstElementChild.style.width = box.clientWidth + "px");
fit(); addEventListener("resize", fit);
document.getElementById("range").addEventListener("input", (e) => {
  before.style.width = e.target.value + "%";
});`,
  },
  {
    id: "pricing-toggle",
    name: "Monthly / yearly prices",
    desc: "A switch that changes prices between monthly and yearly.",
    html: `<div class="pt">
  <div class="switch"><button class="on" data-p="m">Monthly</button><button data-p="y">Yearly (save 20%)</button></div>
  <div class="cards">
    <div class="card"><h3>Basic</h3><b data-m="₹299" data-y="₹2,870">₹299</b><small data-m="/month" data-y="/year">/month</small></div>
    <div class="card hot"><h3>Pro</h3><b data-m="₹599" data-y="₹5,750">₹599</b><small data-m="/month" data-y="/year">/month</small></div>
  </div>
</div>`,
    css: `.pt { text-align: center; }
.switch { display: inline-flex; background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 4px; margin-bottom: 24px; }
.switch button { border: 0; background: none; padding: 10px 18px; border-radius: 999px; font: 600 14px var(--font); color: var(--text); cursor: pointer; }
.switch .on { background: var(--accent); color: var(--accent-text); }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; max-width: 560px; margin: 0 auto; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; }
.hot { border: 2px solid var(--accent); }
h3 { margin: 0 0 10px; font-family: var(--head-font); }
b { font: 700 40px var(--head-font); }
small { color: var(--muted); }`,
    js: `document.querySelectorAll(".switch button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".switch button").forEach((b) => b.classList.toggle("on", b === btn));
    const p = btn.dataset.p;
    document.querySelectorAll("[data-m]").forEach((el) => (el.textContent = el.dataset[p]));
  });
});`,
  },
  {
    id: "tabs",
    name: "Tabs",
    desc: "Switch between panels, e.g. menu categories or service details.",
    html: `<div class="tabs">
  <div class="bar">
    <button class="on" data-t="1">Breakfast</button>
    <button data-t="2">Lunch</button>
    <button data-t="3">Snacks</button>
  </div>
  <div class="panel" data-p="1">Idli, dosa, pongal and filter coffee from 7am.</div>
  <div class="panel" data-p="2" hidden>Full meals, biryani and variety rice from 12pm.</div>
  <div class="panel" data-p="3" hidden>Bajji, bonda and evening tea from 4pm.</div>
</div>`,
    css: `.bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.bar button { border: 1px solid var(--border); background: var(--surface); color: var(--text); padding: 10px 16px; border-radius: 999px; font: 600 14px var(--font); cursor: pointer; }
.bar .on { background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
.panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; line-height: 1.6; }`,
    js: `document.querySelectorAll(".bar button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".bar button").forEach((b) => b.classList.toggle("on", b === btn));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.dataset.p !== btn.dataset.t));
  });
});`,
  },
  {
    id: "embed",
    name: "Embed a form or booking page",
    desc: "Put a Google Form, Calendly or any embed code here.",
    html: `<!-- Paste your embed code below, for example a Google Form iframe -->
<iframe
  src="https://docs.google.com/forms/d/e/YOUR_FORM_ID/viewform?embedded=true"
  width="100%" height="640" frameborder="0" style="border:0;border-radius:12px">
  Loading…
</iframe>`,
    css: `body { margin: 0; }`,
    js: ``,
  },
];
