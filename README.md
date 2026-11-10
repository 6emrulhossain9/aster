# Aster

**Your people, in orbit.**

Aster is a warm, editorial social world: a home feed, stories, short reels, rooms with forum-style discussions, direct messages, message requests, notifications, bookmarks, creator tools, and a moderation queue — designed to feel calm rather than noisy.

**Live:** https://aster.aster-social.workers.dev

---

## Stack

| Layer | Choice |
|---|---|
| App | Next.js 16 App Router, React 19, TypeScript |
| Hosting | Cloudflare Workers Free via `@opennextjs/cloudflare` |
| Auth | Supabase Auth — email + password |
| Database | Supabase Postgres, per-entity JSONB tables behind server-only RPCs |
| Media | Supabase Storage bucket `media` |
| Tests | Vitest + Playwright |

No paid hosting is required. The public app runs on the free `*.workers.dev` domain.

---

## What is live

| Area | Included |
|---|---|
| **Auth & onboarding** | Real signup with email confirmation, sign-in, sign-out, four-step onboarding, age confirmation, theme and motion preferences |
| **Home** | Chronological For You/Following feeds, text and media posts, polls, comments and replies, likes, reposts, bookmarks, share/copy, reports |
| **Stories** | Story rail, full-screen viewer, reactions, 24-hour expiry, image upload |
| **Reels** | Vertical video feed, likes, saves, comments, share, reports, upload composer |
| **Explore & search** | People, posts, rooms, and threads |
| **Profiles & follows** | Covers, portraits, bios, links, posts/media/about tabs, followers/following, follow and Orbit (close friends) |
| **Messages** | Direct conversations, unread state, read receipts, search, All/Unread/Requests filters, message requests, mute/read actions |
| **Rooms** | Communities with forums, threads, replies, likes, joining/leaving, and room creation |
| **Notifications** | Real notifications for follows, likes, comments, replies, messages, requests, and community joins; filters and read state |
| **Bookmarks** | Saved-post collections, create/move/remove, filtering |
| **Creator studio** | Real follower/like/reply/post counts, weekly activity, moderation queue with role guard and report actions |
| **System** | Responsive shell, dark theme, reduced motion, toast feedback, loading/error/not-found states, image/video upload endpoint |

**Deferred:** real 1:1 WebRTC calls. The fake local call UI was removed for launch, and no call button is shown.

---

## Architecture

```
Browser
  │  HTTPS, Supabase auth cookies
  ▼
Cloudflare Worker (Next.js via OpenNext)
  │
  ├─ lib/actions/*        server actions, Zod validation, session checks
  ├─ lib/demo/queries.ts  read models, privacy filtering, view builders
  ├─ lib/demo/mutations.ts domain mutations, notifications, admin bootstrap
  ├─ lib/demo/store.ts    aster_state / aster_apply_changes RPC adapter
  └─ lib/supabase/*       server and browser Supabase clients
        │
        ▼
Supabase
  ├─ Auth
  ├─ Postgres (aster_* tables, RLS, service-role-only RPCs)
  └─ Storage (media)
```

All database access is server-side. Browser clients use only the Supabase publishable key for auth, and the `aster_*` tables have RLS enabled with direct grants revoked. Writes go through validated server actions and revision-checked RPC calls so concurrent edits cannot silently overwrite each other.

See `docs/Architecture.md`, `docs/Database.md`, and `docs/Security.md`.

---

## Local development

Requirements: Node.js 20+ (tested on Node 24).

```bash
npm install
npm run dev
```

Open **http://localhost:3000**.

Create `.env.local` from `.env.example` and fill in the Supabase values. The app needs a reachable Supabase project; it does not fall back to seeded demo data.

To run the built Worker locally:

```bash
npm run build:worker
npx wrangler dev --port 8787
```

Worker-local secrets and vars go in `.dev.vars` (gitignored).

For a fresh Supabase project, apply the migration and configure the owner account:

```bash
node scripts/supabase-admin.mjs migrate
node scripts/supabase-admin.mjs configure-auth https://your-worker-url
```

Set `ASTER_ADMIN_EMAILS` to the owner email before the first sign-in. The first account created on an empty deployment also becomes an admin.

---

## Environment

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Worker var | Canonical URL used for metadata and auth redirects |
| `NEXT_PUBLIC_SUPABASE_URL` | Worker var | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Worker var | Browser auth key (safe to expose) |
| `SUPABASE_SERVICE_ROLE_KEY` | Worker secret | Server-only database, auth admin, and storage access |
| `ASTER_ADMIN_EMAILS` | Worker secret | Comma-separated owner emails promoted to admin on sign-in |

Never commit `.env.local`, `.env.production.local`, or `.dev.vars`.

---

## Deploy

```bash
# Set secrets once
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put ASTER_ADMIN_EMAILS

# Build and deploy
npm run deploy:worker
```

The Worker name, `*.workers.dev` domain, compatibility flags, and public vars live in `wrangler.jsonc`. Preview URLs are disabled.

### Email confirmation

New accounts must confirm their email before signing in. The flow uses the default Supabase confirmation email, which redirects to `/auth/callback`; custom templates can point at `/auth/confirm` instead.

```bash
node scripts/supabase-admin.mjs set-email-confirmation on
node scripts/supabase-admin.mjs configure-auth https://your-worker-url
```

Supabase's free tier uses a shared mailer with a low hourly limit, and email templates can only be edited after you configure custom SMTP. For a real audience, add SMTP in Supabase Auth settings.

### Changing the public URL

`NEXT_PUBLIC_SITE_URL` is the canonical origin for metadata, auth redirects, and confirmation links. Change it in one step:

```bash
node scripts/set-site-url.mjs https://your-new-origin
```

The script rewrites `wrangler.jsonc`, the local env files, the docs, and Supabase's `site_url` / redirect allow list; pass `--skip-auth` to leave Supabase alone. Then redeploy with `npm run deploy:worker`.

A `workers.dev` address is always `<worker-name>.<account-subdomain>.workers.dev`. The account subdomain is changed in the Cloudflare dashboard (Workers & Pages → **Change** next to "Your subdomain"), not by `wrangler`; the API's create-only `PUT` rejects renames with error 10036.

---

## Tests

```bash
npm run lint
npm run typecheck
npm test -- --run
npm run test:e2e
```

- Vitest covers formatting, handle normalization, URL safety, validation boundaries, and seed referential integrity.
- Playwright covers the public landing/auth pages, redirect guards, and (with `ASTER_E2E_EMAIL` / `ASTER_E2E_PASSWORD`) a real signed-in navigation pass.
- `npm run optimize:images` recompresses the bundled demo photography; run it only when adding large images.
- The full production QA flow was run against the Worker build with two temporary `@aster.place` accounts: signup, onboarding, post + upload, like/comment/bookmark persistence, privacy toggle, stories, communities/threads, sign-out/sign-in, follow notification, message request acceptance and reply, and the admin moderation surface.

---

## Production reset and admin recovery

`reset-production` keeps every real account, deletes all content, all `@aster.place` QA auth users, and orphaned Storage objects:

```bash
node scripts/supabase-admin.mjs reset-production
```

If any real non-admin account exists, the command refuses to run unless you add `--force`, because it clears all content. It also refuses unless at least one `ASTER_ADMIN_EMAILS` address matches an existing auth user and profile. The real owner account (`6emrulhossain9@gmail.com`, profile `usr_a1a91824a537`) is always promoted to admin.

The first profile created on an empty deployment becomes admin. Configured admin emails are re-promoted on every sign-in, so role recovery does not require direct database access.

---

## Known limits

- **1:1 WebRTC calls are deferred.** No signaling/TURN is implemented, so no call UI is shown.
- **Email confirmation is on.** New accounts must click the link Supabase emails before they can sign in. The free tier uses Supabase's shared mailer, which is rate-limited (a few messages per hour) and only suitable for a small audience. Add a custom SMTP provider for reliable delivery.
- **No password-reset UI yet.** Admin recovery is handled through `ASTER_ADMIN_EMAILS`.
- **No push or email notifications.** In-app notifications are real and persisted.
- **Rate limiting is best-effort per Worker isolate**, not a durable global limiter.
- **Media URLs are public but unguessable** (`<profileId>/<uuid>.<ext>`). Privacy filtering is enforced in queries; a private bucket with signed URLs is a future hardening step.
- **No end-to-end encryption.** Messages use TLS plus Supabase encryption at rest.
- **CI is parked.** GitHub refuses to start jobs for this account ("recent account payments have failed or your spending limit needs to be increased"), so `Verify` is manual-dispatch only. Fix Settings → Billing and plans → Actions, then restore the `push` and `pull_request` triggers in `.github/workflows/verify.yml`. Deploys are manual (`npm run deploy:worker`) until then.
- **Supabase Free pauses after 7 days of inactivity.** A periodic request keeps the project awake.
- **Privacy policy, terms, and a jurisdiction-aware age policy are not published yet.**

---

## Repository history

- `ea7eeb7` — original FriendNet Phase 0 scaffold, preserved untouched.
- `c4c6aab` — interactive Aster build before the production integration.
- `FINDFRIEND-source/` is excluded from version control and is not used by Aster.
