// node mcp-worker/test.mjs : the server against a pretend Firestore.
import assert from "node:assert/strict";
import worker from "./worker.js";

const key = "a".repeat(64);
let doc = { updateTime: "t0", fields: { data: { stringValue: "{}" }, rev: { integerValue: "0" }, owner: { stringValue: "u1234567" } } };
let profile = { username: { stringValue: "demo" }, buildMode: { stringValue: "folder" }, aiDirect: { booleanValue: true } };
globalThis.fetch = async (url, init) => {
  if (url.includes("/users/u1234567")) return new Response(JSON.stringify({ fields: { profile: { mapValue: { fields: profile } } } }));
  if (!url.includes(key)) return new Response("{}", { status: 404 });
  if (init?.method === "PATCH") doc = { updateTime: `t${Math.random()}`, fields: { ...doc.fields, ...JSON.parse(init.body).fields } };
  return new Response(JSON.stringify(doc));
};

const kv = new Map();
const env = { FIREBASE_PROJECT_ID: "p", FIREBASE_API_KEY: "k", LIVE: { put: async (k, v) => void kv.set(k, v), get: async (k) => kv.get(k) ?? null } };
const post = async (body, path = `/mcp/${key}`) => {
  const res = await worker.fetch(new Request(`https://x${path}`, { method: "POST", body: JSON.stringify(body) }), env);
  return { status: res.status, body: res.status === 200 ? await res.json() : null };
};
const run = async (name, args = {}, path) => (await post({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, path)).body.result;
const files = () => JSON.parse(doc.fields.data.stringValue);

assert.equal((await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } })).body.result.protocolVersion, "2025-03-26");
assert.equal((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
assert.equal((await post({ jsonrpc: "2.0", id: 2, method: "tools/list" })).body.result.tools.length, 7);
assert.match((await run("list_files")).content[0].text, /no files/);
assert.equal((await run("write_files", { files: [{ path: "about.html", content: "a" }] })).isError, true); // no index.html
for (const path of ["app.js", "../x.html", "/x.html"]) assert.equal((await run("write_files", { files: [{ path, content: "1" }] })).isError, true, path);
assert.match((await run("write_files", { files: [{ path: "index.html", content: "<h1>Hi</h1>" }, { path: "about.html", content: "About" }] })).content[0].text, /Saved[\s\S]*\/demo/);
await run("edit_file", { path: "index.html", find: "Hi", replace: "Hello $1" });
assert.equal(files()["index.html"], "<h1>Hello $1</h1>");
assert.equal((await run("edit_file", { path: "index.html", find: "zzz", replace: "" })).isError, true);
await run("delete_file", { path: "about.html" });
assert.deepEqual(Object.keys(files()), ["index.html"]);
assert.deepEqual(JSON.parse(doc.fields.deleted.stringValue), ["about.html"]);
await run("undo");
assert.equal(files()["about.html"], "About");
assert.deepEqual(JSON.parse(doc.fields.deleted.stringValue), []);
assert.equal(doc.fields.rev.integerValue, "4");
assert.equal((await run("list_files", {}, `/mcp/${"b".repeat(64)}`)).isError, true);
assert.equal((await post({}, "/mcp/short")).status, 404);
const live = await (await worker.fetch(new Request("https://x/live/u1234567"), env)).json();
assert.deepEqual(live.files, files());
assert.equal(await (await worker.fetch(new Request("https://x/live/nobody99"), env)).json(), null);
const said = (await run("write_files", { files: [{ path: "about.html", content: "B" }] })).content[0].text;
assert.match(said, /live within a minute/);
assert.match(said, /https:\/\/minisites\.codelove\.in\/demo\/about\n/);
profile = {};
assert.match((await run("edit_file", { path: "about.html", find: "B", replace: "C" })).content[0].text, /save a username/);
console.log("MCP server: all checks passed");
