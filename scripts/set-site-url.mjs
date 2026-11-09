#!/usr/bin/env node
/**
 * Point Aster at a new public URL.
 *
 * Usage:
 *   node scripts/set-site-url.mjs https://aster.asterhq.workers.dev
 *   node scripts/set-site-url.mjs https://aster.example.com --skip-auth
 *
 * Updates NEXT_PUBLIC_SITE_URL in the Worker config and local env files,
 * rewrites the old URL in the docs, and (unless --skip-auth is passed)
 * updates Supabase's site_url and redirect allow list.
 *
 * The Cloudflare account's workers.dev subdomain itself must be changed in the
 * dashboard: Workers & Pages -> Change next to "Your subdomain".
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const skipAuth = args.includes("--skip-auth");
const nextUrl = args.find((value) => !value.startsWith("--"))?.replace(/\/$/, "");

if (!nextUrl) {
  console.error("Usage: node scripts/set-site-url.mjs <https-url> [--skip-auth]");
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(nextUrl);
} catch {
  console.error(`Not a valid URL: ${nextUrl}`);
  process.exit(1);
}
if (parsed.protocol !== "https:" && !parsed.hostname.match(/^(localhost|127\.0\.0\.1)$/)) {
  console.error("Use an https:// URL (http:// is only allowed for localhost).");
  process.exit(1);
}
if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
  console.error("Use a bare origin, for example https://aster.asterhq.workers.dev");
  process.exit(1);
}

const wranglerPath = path.join(root, "wrangler.jsonc");
const wrangler = await readFile(wranglerPath, "utf8");
const currentUrl = wrangler.match(/"NEXT_PUBLIC_SITE_URL":\s*"([^"]+)"/)?.[1];

if (currentUrl === nextUrl) {
  console.log(`Already pointing at ${nextUrl}. Nothing to do.`);
  process.exit(0);
}

const envFiles = [".env.local", ".env.production.local", ".dev.vars"];
const docFiles = [
  "README.md",
  "docs/Architecture.md",
  "docs/Integration.md",
  "docs/QA.md",
  "docs/Security.md",
  "scripts/supabase-admin.mjs",
];

const changed = [];

for (const file of [...envFiles, ...docFiles, "wrangler.jsonc"]) {
  const filePath = path.join(root, file);
  let text;
  try {
    text = await readFile(filePath, "utf8");
  } catch {
    continue;
  }

  const before = text;
  if (/^NEXT_PUBLIC_SITE_URL=/m.test(text)) {
    text = text.replace(/^NEXT_PUBLIC_SITE_URL=.*$/m, `NEXT_PUBLIC_SITE_URL=${nextUrl}`);
  }
  if (/"NEXT_PUBLIC_SITE_URL":\s*"[^"]+"/.test(text)) {
    text = text.replace(
      /("NEXT_PUBLIC_SITE_URL":\s*")[^"]+(")/,
      `$1${nextUrl}$2`,
    );
  }
  if (currentUrl) {
    text = text.split(currentUrl).join(nextUrl);
  }

  if (text !== before) {
    await writeFile(filePath, text);
    changed.push(file);
  }
}

if (changed.length === 0) {
  console.error("Nothing matched. Check that wrangler.jsonc still defines NEXT_PUBLIC_SITE_URL.");
  process.exit(1);
}

console.log(`site URL: ${currentUrl ?? "(unset)"} -> ${nextUrl}`);
for (const file of changed) console.log(`  updated ${file}`);

if (skipAuth) {
  console.log("\nSkipped Supabase auth config (--skip-auth).");
} else {
  let env = {};
  try {
    env = Object.fromEntries(
      (await readFile(path.join(root, ".env.local"), "utf8"))
        .split(/\r?\n/)
        .filter((line) => /^[A-Z0-9_]+=/.test(line))
        .map((line) => {
          const index = line.indexOf("=");
          return [line.slice(0, index), line.slice(index + 1).trim()];
        }),
    );
  } catch {
    console.warn("\nNo .env.local found, so Supabase auth config was not updated.");
    process.exit(0);
  }

  const projectRef = env.NEXT_PUBLIC_SUPABASE_URL?.replace("https://", "").split(".")[0];
  if (!projectRef || !env.SUPABASE_ACCESS_TOKEN) {
    console.warn(
      "\nMissing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_ACCESS_TOKEN in .env.local; Supabase auth config was not updated.",
    );
    process.exit(0);
  }

  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/config/auth`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${env.SUPABASE_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        site_url: nextUrl,
        uri_allow_list: `${nextUrl},${nextUrl}/**`,
      }),
    },
  );

  if (!response.ok) {
    const text = await response.text();
    console.error(
      `\nSupabase auth config failed (${response.status}): ${text.slice(0, 600)}`,
    );
    process.exitCode = 1;
  } else {
    console.log(`\nSupabase site_url and redirect allow list -> ${nextUrl}`);
  }
}

console.log("\nNext: npm run deploy:worker");
