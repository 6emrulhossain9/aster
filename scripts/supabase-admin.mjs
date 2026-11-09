#!/usr/bin/env node
/**
 * Server-side Supabase setup helper.
 *
 * Usage:
 *   node scripts/supabase-admin.mjs migrate
 *   node scripts/supabase-admin.mjs seed
 *   node scripts/supabase-admin.mjs create-demo-auth
 *   node scripts/supabase-admin.mjs link-accounts
 *   node scripts/supabase-admin.mjs reset-production [--force]
 *   node scripts/supabase-admin.mjs configure-auth [site-url]
 *   node scripts/supabase-admin.mjs set-email-confirmation <on|off>
 *
 * Reads .env.local from the repository root. Never prints secret values.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const env = Object.fromEntries(
  (await readFile(path.join(root, ".env.local"), "utf8"))
    .split(/\r?\n/)
    .filter((line) => /^[A-Z0-9_]+=/.test(line))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index), line.slice(index + 1).trim()];
    }),
);

const projectRef = env.NEXT_PUBLIC_SUPABASE_URL?.replace("https://", "").split(".")[0];
const managementToken = env.SUPABASE_ACCESS_TOKEN;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;

if (!projectRef || !managementToken || !serviceKey || !supabaseUrl) {
  throw new Error("Missing Supabase values in .env.local");
}

function authHeaders() {
  return {
    Authorization: `Bearer ${managementToken}`,
    "Content-Type": "application/json",
  };
}

function restHeaders() {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };
}

async function runSql(sql) {
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ query: sql }),
    },
  );
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`SQL failed (${response.status}): ${text.slice(0, 1200)}`);
  }
  return text ? JSON.parse(text) : null;
}

async function rpc(name, body) {
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: restHeaders(),
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`RPC ${name} failed (${response.status}): ${text.slice(0, 1200)}`);
  }
  return text ? JSON.parse(text) : null;
}

const STORAGE_BUCKET = "media";

async function listStorage(prefix) {
  const items = [];
  for (let offset = 0; ; offset += 1000) {
    const response = await fetch(
      `${supabaseUrl}/storage/v1/object/list/${STORAGE_BUCKET}`,
      {
        method: "POST",
        headers: restHeaders(),
        body: JSON.stringify({
          prefix,
          limit: 1000,
          offset,
          sortBy: { column: "name", order: "asc" },
        }),
      },
    );
    const text = await response.text();
    if (!response.ok) {
      throw new Error(
        `Could not list storage/${prefix || "/"} (${response.status}): ${text.slice(0, 800)}`,
      );
    }
    const page = text ? JSON.parse(text) : [];
    items.push(...page);
    if (page.length < 1000) break;
  }
  return items;
}

async function storagePathsUnder(prefix) {
  const paths = [];
  for (const item of await listStorage(prefix)) {
    const child = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id) {
      paths.push(child);
    } else {
      paths.push(...(await storagePathsUnder(child)));
    }
  }
  return paths;
}

async function deleteStorageObjects(paths) {
  for (let index = 0; index < paths.length; index += 100) {
    const batch = paths.slice(index, index + 100);
    const response = await fetch(
      `${supabaseUrl}/storage/v1/object/${STORAGE_BUCKET}`,
      {
        method: "DELETE",
        headers: restHeaders(),
        body: JSON.stringify({ prefixes: batch }),
      },
    );
    if (!response.ok) {
      throw new Error(
        `Could not delete storage objects (${response.status}): ${(await response.text()).slice(0, 800)}`,
      );
    }
  }
}

const command = process.argv[2];

if (command === "migrate") {
  const directory = path.join(root, "supabase", "migrations");
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const sql = await readFile(path.join(directory, file), "utf8");
    await runSql(sql);
    console.log(`applied ${file}`);
  }
} else if (command === "seed") {
  const data = JSON.parse(
    await readFile(path.join(root, ".data", "aster-demo.json"), "utf8"),
  );
  await rpc("aster_replace_all", { p_data: data });
  console.log(
    `seeded ${data.users.length} users, ${data.posts.length} posts, ${data.messages.length} messages`,
  );
} else if (command === "create-demo-auth") {
  const password = env.ASTER_DEMO_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error(
      "Set ASTER_DEMO_PASSWORD (12+ chars) in .env.local before creating preview accounts.",
    );
  }

  const people = [
    { email: "maya@aster.place", name: "Maya Chen" },
    { email: "jonas@aster.place", name: "Jonas Weber" },
    { email: "amara@aster.place", name: "Amara Okafor" },
  ];

  for (const person of people) {
    const create = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: "POST",
      headers: restHeaders(),
      body: JSON.stringify({
        email: person.email,
        password,
        email_confirm: true,
        user_metadata: { name: person.name },
      }),
    });

    if (create.ok) {
      console.log(`created auth user ${person.email}`);
      continue;
    }

    const body = await create.text();
    if (!body.includes("already") && !body.includes("registered")) {
      throw new Error(`Could not create ${person.email}: ${body.slice(0, 800)}`);
    }

    const list = await fetch(
      `${supabaseUrl}/auth/v1/admin/users?page=1&per_page=200`,
      { headers: restHeaders() },
    );
    if (!list.ok) throw new Error(`Could not list auth users: ${await list.text()}`);
    const users = (await list.json()).users ?? [];
    const existing = users.find(
      (user) => user.email?.toLowerCase() === person.email.toLowerCase(),
    );
    if (!existing) throw new Error(`Existing auth user not found for ${person.email}`);
    const update = await fetch(
      `${supabaseUrl}/auth/v1/admin/users/${existing.id}`,
      {
        method: "PUT",
        headers: restHeaders(),
        body: JSON.stringify({
          password,
          email_confirm: true,
          user_metadata: { name: person.name },
        }),
      },
    );
    if (!update.ok) {
      throw new Error(
        `Could not update ${person.email}: ${(await update.text()).slice(0, 800)}`,
      );
    }
    console.log(`updated auth user ${person.email}`);
  }
} else if (command === "link-accounts") {
  const result = await runSql(`
    insert into public.aster_accounts (auth_user_id, profile_id, email)
    select u.id, p.key, lower(u.email)
    from auth.users u
    join public.aster_users p on lower(p.data->>'email') = lower(u.email)
    on conflict (auth_user_id) do update
      set profile_id = excluded.profile_id,
          email = excluded.email
    returning profile_id;
  `);
  console.log(`linked ${Array.isArray(result) ? result.length : 0} accounts`);
} else if (command === "reset-production") {
  const keepEmails = (env.ASTER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  if (keepEmails.length === 0) {
    throw new Error(
      "Set ASTER_ADMIN_EMAILS in .env.local to the owner email before resetting production.",
    );
  }

  const listResponse = await fetch(
    `${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`,
    { headers: restHeaders() },
  );
  if (!listResponse.ok) {
    throw new Error(`Could not list auth users: ${await listResponse.text()}`);
  }
  const authUsers = (await listResponse.json()).users ?? [];

  const demoUsers = authUsers.filter((user) =>
    (user.email ?? "").toLowerCase().endsWith("@aster.place"),
  );

  const remainingAuth = authUsers.filter(
    (user) => !demoUsers.some((demo) => demo.id === user.id),
  );
  const remainingAuthEmails = new Set(
    remainingAuth
      .map((user) => (user.email ?? "").trim().toLowerCase())
      .filter(Boolean),
  );
  const keptAdminEmails = [...remainingAuthEmails].filter((email) =>
    keepEmails.includes(email),
  );
  if (keptAdminEmails.length === 0) {
    throw new Error(
      "None of the ASTER_ADMIN_EMAILS addresses match an existing auth user. Refusing to reset.",
    );
  }

  const state = await rpc("aster_state", {});
  const users = state?.data?.users ?? [];
  const keptProfiles = users
    .filter((user) =>
      remainingAuthEmails.has((user.email ?? "").trim().toLowerCase()),
    )
    .map((user) =>
      keepEmails.includes((user.email ?? "").trim().toLowerCase())
        ? { ...user, role: "admin" }
        : user,
    );

  if (keptProfiles.length === 0) {
    throw new Error(
      "No Aster profile matches a remaining real auth user. Refusing to reset.",
    );
  }
  if (
    !keptProfiles.some((user) =>
      keepEmails.includes((user.email ?? "").trim().toLowerCase()),
    )
  ) {
    throw new Error(
      "No kept profile matches ASTER_ADMIN_EMAILS. Refusing to reset.",
    );
  }

  const realNonAdmin = keptProfiles.filter(
    (user) =>
      !keepEmails.includes((user.email ?? "").trim().toLowerCase()),
  );
  const force = process.argv.includes("--force");
  if (realNonAdmin.length > 0 && !force) {
    throw new Error(
      `Refusing to reset: ${realNonAdmin.length} real account(s) (${realNonAdmin
        .map((user) => user.email)
        .join(", ")}) would lose their content. Re-run with --force to confirm.`,
    );
  }

  for (const user of demoUsers) {
    const response = await fetch(
      `${supabaseUrl}/auth/v1/admin/users/${user.id}`,
      { method: "DELETE", headers: restHeaders() },
    );
    if (!response.ok) {
      throw new Error(
        `Could not delete ${user.email}: ${(await response.text()).slice(0, 800)}`,
      );
    }
    console.log(`deleted QA auth user ${user.email}`);
  }

  await rpc("aster_replace_all", { p_data: { users: keptProfiles } });

  await runSql(`
    delete from public.aster_accounts
    where profile_id not in (select key from public.aster_users);
  `);
  await runSql(`
    insert into public.aster_accounts (auth_user_id, profile_id, email)
    select u.id, p.key, lower(u.email)
    from auth.users u
    join public.aster_users p on lower(p.data->>'email') = lower(u.email)
    on conflict (auth_user_id) do update
      set profile_id = excluded.profile_id,
          email = excluded.email;
  `);

  const keptProfileIds = new Set(keptProfiles.map((profile) => profile.id));
  let removedObjects = 0;
  try {
    const topLevel = await listStorage("");
    for (const item of topLevel) {
      if (keptProfileIds.has(item.name)) continue;
      const paths = await storagePathsUnder(item.name);
      if (paths.length > 0) {
        await deleteStorageObjects(paths);
        removedObjects += paths.length;
      }
    }
  } catch (error) {
    console.warn(
      `Storage cleanup skipped: ${error instanceof Error ? error.message : error}`,
    );
  }

  console.log(
    `production reset: kept ${keptProfiles.length} real profile(s) (${keptProfiles
      .map((user) => user.email)
      .join(", ")}), removed all content, ${demoUsers.length} QA auth user(s), and ${removedObjects} storage object(s)`,
  );
} else if (command === "configure-auth") {
  const siteUrl =
    process.argv[3] ||
    env.NEXT_PUBLIC_SITE_URL ||
    "https://aster.aster-social.workers.dev";
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/config/auth`,
    {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({
        site_url: siteUrl,
        uri_allow_list: `${siteUrl},${siteUrl}/**`,
      }),
    },
  );
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Could not update auth config (${response.status}): ${text.slice(0, 1200)}`);
  }
  console.log(`auth site_url and allow list now point at ${siteUrl}`);
} else if (command === "set-email-confirmation") {
  const mode = (process.argv[3] ?? "").toLowerCase();
  if (mode !== "on" && mode !== "off") {
    throw new Error(
      "Usage: node scripts/supabase-admin.mjs set-email-confirmation <on|off>",
    );
  }
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/config/auth`,
    {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ mailer_autoconfirm: mode === "off" }),
    },
  );
  const text = await response.text();
  if (!response.ok) {
    throw new Error(
      `Could not update email confirmation (${response.status}): ${text.slice(0, 1200)}`,
    );
  }
  console.log(
    mode === "on"
      ? "email confirmation enabled: new accounts must click the link before signing in"
      : "email confirmation disabled: new accounts are signed in immediately",
  );
} else {
  console.log(
    "Usage: node scripts/supabase-admin.mjs <migrate|seed|create-demo-auth|link-accounts|reset-production [--force]|configure-auth [site-url]|set-email-confirmation <on|off>>",
  );
  process.exitCode = 1;
}
