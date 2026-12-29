// node mcp-worker/deploy.mjs   (once: pnpm --allow-build=esbuild --allow-build=workerd dlx wrangler login)
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const key = /^NEXT_PUBLIC_FIREBASE_API_KEY=["']?([\w-]+)/m.exec(env)?.[1];
if (!key) throw new Error("NEXT_PUBLIC_FIREBASE_API_KEY is not in .env.local");
execSync(`pnpm --allow-build=esbuild --allow-build=workerd dlx wrangler deploy --var FIREBASE_API_KEY:${key}`, { stdio: "inherit", cwd: fileURLToPath(new URL(".", import.meta.url)) });
