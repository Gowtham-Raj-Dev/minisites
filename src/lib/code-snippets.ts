/** Ready-made HTML/CSS/JS snippets for the Custom Code block.
 *  They use the template's CSS variables so they match any template:
 *  --accent --accent-text --text --muted --bg --surface --border --radius --font --head-font */

export interface CodeSnippet {
  id: string;
  name: string;
  desc: string;
  html: string;
  css: string;
  js: string;
}

export const CODE_VARIABLES = ["--accent", "--accent-text", "--text", "--muted", "--bg", "--surface", "--border", "--radius", "--font", "--head-font"];

export const CODE_SNIPPETS: CodeSnippet[] = [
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
