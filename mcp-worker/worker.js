/**
 * MiniSites MCP server (Cloudflare Worker).
 *
 * An AI app connects to https://<worker>/mcp/<key> and writes the pages of one website. The files are
 * kept in Firestore (aiSites/<key>) and copied to KV (live:<owner>), which the public website reads, so
 * changes show without the owner doing anything. Website Builder later saves them into the connected
 * folder and the website's own storage. The key in the address is the only secret: firestore.rules
 * lets it change nothing but that one document.
 */

const MAX_CHARS = 300_000;
const MAX_PAGES = 20;
const FILE = /^(?!\/)(?!.*\.\.)[\w\- /]+\.(html?|css)$/i;

const GUIDE = `You are writing a small static website hosted on MiniSites.
Rules:
- Only .html and .css files. No .js files, no frameworks, no build step. Small inline <script> is allowed only when CSS cannot do it.
- index.html is the home page. Other pages are files such as about.html, and links are relative: <a href="about.html">.
- At most ${MAX_PAGES} pages, ${MAX_CHARS / 1000}k characters in all.
- Put shared styles in style.css. Repeat the header and footer in every page.
- Every page: <!DOCTYPE html>, <meta charset="utf-8">, <meta name="viewport" content="width=device-width, initial-scale=1">, its own <title>.
- Design for phones and desktops, support light and dark, keep animations gentle and respect prefers-reduced-motion.
- Pictures: use https image addresses. Never invent facts, prices, phone numbers or reviews; ask the user.
- To save tokens change existing files with edit_file, not write_files.
Call list_files first: the site may already exist.`;

const str = { type: "string" };
const tool = (name, description, properties = {}) => ({
  name,
  description,
  inputSchema: { type: "object", properties, required: Object.keys(properties) },
});

const TOOLS = [
  tool("get_guide", "Rules for building the website. Read this before writing files."),
  tool("list_files", "The files of the website now, with their sizes."),
  tool("read_file", "The content of one file.", { path: str }),
  tool("write_files", "Create or replace whole files. Use for new pages.", {
    files: { type: "array", items: { type: "object", properties: { path: str, content: str }, required: ["path", "content"] } },
  }),
  tool("edit_file", "Change part of a file: replace `find` (which must occur exactly once) with `replace`. Cheaper than rewriting.", { path: str, find: str, replace: str }),
  tool("delete_file", "Remove a file.", { path: str }),
  tool("undo", "Put back the files as they were before the last change."),
];

class Refused extends Error {}

/* ------------------------------------------------------------ Firestore */

const docUrl = (env, key) =>
  `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/aiSites/${key}?key=${env.FIREBASE_API_KEY}`;

async function load(env, key) {
  const res = await fetch(docUrl(env, key));
  if (res.status === 404) throw new Refused("This MiniSites address is switched off or was reset. Copy the new one from Website Builder.");
  if (!res.ok) throw new Refused(`MiniSites could not read the website (${res.status}).`);
  const doc = await res.json();
  const f = doc.fields ?? {};
  return {
    updateTime: doc.updateTime,
    files: JSON.parse(f.data?.stringValue || "{}"),
    prev: f.prev?.stringValue || "",
    deleted: JSON.parse(f.deleted?.stringValue || "[]"),
    rev: Number(f.rev?.integerValue ?? 0),
    owner: f.owner?.stringValue || "",
  };
}

/** What the owner's website is set to, so the answer to the AI is true. */
async function profileOf(env, owner) {
  const url = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/users/${owner}?mask.fieldPaths=profile.username&mask.fieldPaths=profile.buildMode&mask.fieldPaths=profile.aiDirect&key=${env.FIREBASE_API_KEY}`;
  const res = await fetch(url).catch(() => null);
  if (!res?.ok) return {};
  const p = (await res.json()).fields?.profile?.mapValue?.fields ?? {};
  return { username: p.username?.stringValue || "", buildMode: p.buildMode?.stringValue || "", direct: p.aiDirect?.booleanValue === true };
}

/** "Saved", with a link to every page that changed. */
async function report(env, owner, changed) {
  const p = await profileOf(env, owner);
  if (!p.username) return "Saved, but the website has no address yet. Ask the user to save a username here: https://minisites.codelove.in/dashboard/profile";
  const home = `https://minisites.codelove.in/${p.username}`;
  const pages = changed.filter((f) => /\.html?$/i.test(f)).map((f) => {
    const path = f.replace(/(^|\/)index\.html?$/i, "$1").replace(/\.html?$/i, "").replace(/\/$/, "");
    return path ? `${home}/${path.split("/").map(encodeURIComponent).join("/")}` : home;
  });
  const links = [...new Set(pages.length ? pages : [home])].join("\n");
  const live = p.direct && p.buildMode === "folder";
  return `Saved. ${live ? "It is live within a minute" : "It goes live after the user presses Make live in Website Builder"}. Always give the user these links:\n${links}\nTo take this change back, call undo.`;
}

async function save(env, key, site, files, changed, removed = []) {
  const data = JSON.stringify(files);
  if (data.length > MAX_CHARS) throw new Refused(`The website would be too big (${data.length} of ${MAX_CHARS} characters). Make the pages shorter.`);
  if (Object.keys(files).filter((p) => /\.html?$/i.test(p)).length > MAX_PAGES) throw new Refused(`A website can have up to ${MAX_PAGES} pages.`);
  const deleted = [...new Set([...site.deleted, ...removed])].filter((p) => !(p in files));
  const mask = ["data", "prev", "deleted", "rev", "at"].map((k) => `updateMask.fieldPaths=${k}`).join("&");
  const at = new Date().toISOString();
  const res = await fetch(`${docUrl(env, key)}&${mask}&currentDocument.updateTime=${encodeURIComponent(site.updateTime)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      fields: {
        data: { stringValue: data },
        prev: { stringValue: JSON.stringify(site.files) },
        deleted: { stringValue: JSON.stringify(deleted) },
        rev: { integerValue: String(site.rev + 1) },
        at: { stringValue: at },
      },
    }),
  });
  if (!res.ok) throw new Refused(res.status === 409 || res.status === 400 ? "The website changed at the same moment. Please try again." : `MiniSites could not save (${res.status}).`);
  if (site.owner) await env.LIVE?.put(`live:${site.owner}`, JSON.stringify({ at, files }));
  return report(env, site.owner, changed);
}

/* ------------------------------------------------------------ tools */

const checkPath = (path) => {
  if (typeof path !== "string" || !FILE.test(path)) throw new Refused(`Not allowed: "${path}". Only .html and .css files, such as index.html or css/style.css.`);
  return path;
};
const existing = (files, path) => {
  if (typeof files[path] !== "string") throw new Refused(`There is no file "${path}". Call list_files.`);
  return files[path];
};

async function call(env, key, name, args) {
  if (name === "get_guide") return GUIDE;
  const site = await load(env, key);
  const files = { ...site.files };
  switch (name) {
    case "list_files":
      return Object.keys(files).length
        ? Object.entries(files).map(([p, c]) => `${p} (${c.length} characters)`).join("\n")
        : "The website has no files yet. Start with index.html.";
    case "read_file":
      return existing(files, args.path);
    case "write_files": {
      if (!Array.isArray(args.files) || !args.files.length) throw new Refused("Give at least one file.");
      for (const f of args.files) {
        if (typeof f?.content !== "string") throw new Refused("Every file needs its content.");
        files[checkPath(f.path)] = f.content;
      }
      if (!files["index.html"]) throw new Refused("The website needs an index.html (the home page).");
      return save(env, key, site, files, args.files.map((f) => f.path));
    }
    case "edit_file": {
      const parts = existing(files, args.path).split(args.find);
      if (!args.find || parts.length !== 2) throw new Refused(`"find" must occur exactly once in ${args.path}; it occurs ${args.find ? parts.length - 1 : 0} times.`);
      files[args.path] = parts.join(String(args.replace ?? ""));
      return save(env, key, site, files, [args.path]);
    }
    case "delete_file": {
      existing(files, args.path);
      if (args.path === "index.html") throw new Refused("index.html is the home page and cannot be removed.");
      delete files[args.path];
      return save(env, key, site, files, [], [args.path]);
    }
    case "undo": {
      if (!site.prev || site.prev === "{}") throw new Refused("There is nothing to undo.");
      const before = JSON.parse(site.prev);
      return save(env, key, site, before, Object.keys(before).filter((p) => before[p] !== files[p]), Object.keys(files).filter((p) => !(p in before)));
    }
    default:
      throw new Refused(`Unknown tool: ${name}`);
  }
}

/* ------------------------------------------------------------ MCP (Streamable HTTP, no sessions) */

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-session-id",
};
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...CORS } });

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const { pathname } = new URL(request.url);
    const owner = /^\/live\/([A-Za-z0-9_-]{6,128})$/.exec(pathname)?.[1];
    if (owner && request.method === "GET") {
      return new Response((await env.LIVE?.get(`live:${owner}`)) ?? "null", { headers: { "content-type": "application/json", "cache-control": "public, max-age=15", ...CORS } });
    }
    const key = /^\/mcp\/([a-f0-9]{64})\/?$/.exec(pathname)?.[1];
    if (!key) return new Response("MiniSites MCP server. Copy your address from Website Builder.", { status: 404, headers: CORS });
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST", ...CORS } });

    let message;
    try {
      message = await request.json();
    } catch {
      return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
    }
    const { id, method, params = {} } = message ?? {};
    if (id === undefined) return new Response(null, { status: 202, headers: CORS }); // a notification
    const reply = (result) => json({ jsonrpc: "2.0", id, result });

    if (method === "initialize") {
      return reply({
        protocolVersion: params.protocolVersion ?? "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "minisites", version: "1.0.0" },
        instructions: "Builds the user's MiniSites website. Call get_guide, then list_files, before writing.",
      });
    }
    if (method === "ping") return reply({});
    if (method === "tools/list") return reply({ tools: TOOLS });
    if (method === "tools/call") {
      try {
        const text = await call(env, key, params.name, params.arguments ?? {});
        return reply({ content: [{ type: "text", text }] });
      } catch (err) {
        const text = err instanceof Refused ? err.message : "Something went wrong. Please try again.";
        return reply({ content: [{ type: "text", text }], isError: true });
      }
    }
    return json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } });
  },
};
