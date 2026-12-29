// node mcp-worker/test.mjs : the server against a pretend Firestore.
import assert from "node:assert/strict";
import worker from "./worker.js";

const key = "a".repeat(64);
let doc = { updateTime: "t0", fields: { data: { stringValue: "{}" }, rev: { integerValue: "0" }, username: { stringValue: "demo" } } };
globalThis.fetch = async (url, init) => {
  if (!url.includes(key)) return new Response("{}", { status: 404 });
  if (init?.method === "PATCH") doc = { updateTime: `t${Math.random()}`, fields: { ...doc.fields, ...JSON.parse(init.body).fields } };
  return new Response(JSON.stringify(doc));
};

const env = { FIREBASE_PROJECT_ID: "p", FIREBASE_API_KEY: "k" };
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
assert.match((await run("write_files", { files: [{ path: "index.html", content: "<h1>Hi</h1>" }, { path: "about.html", content: "About" }] })).content[0].text, /Saved.*\/demo/);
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
console.log("MCP server: all checks passed");
