# Architecture.md

_Last updated: Phase 0_

## System Overview

```
┌─────────────┐      HTTPS       ┌──────────────────────┐
│   Browser    │ ───────────────▶│  Vercel (Next.js 15)  │
│ (Next client)│◀─────────────── │  App Router + API     │
└─────────────┘                  │  routes / Server      │
                                  │  Actions               │
                                  └──────────┬────────────┘
                                             │ Supabase JS (publishable key, RLS-enforced)
                                             ▼
                                  ┌──────────────────────┐
                                  │      Supabase          │
                                  │  Postgres + Auth +     │
                                  │  Storage + Realtime     │
                                  └──────────────────────┘
                                             ▲
                                             │ service role key (server-only)
                                  ┌──────────┴────────────┐
                                  │  Inference sidecar      │
                                  │  (Fly.io/Render free tier,│
                                  │   Ollama, small model)  │
                                  │  — added in Phase 6     │
                                  └──────────────────────┘
```

## Hosting Topology

| Component | Provider | Tier |
|---|---|---|
| Frontend + API routes + Server Actions | Vercel | Hobby (free) |
| Database, Auth, Storage, Realtime | Supabase | Free (500MB DB, pauses after 7 days inactivity) |
| Local/dev-time AI | Ollama on dev machine | Free |
| Runtime AI (Phase 6+) | Fly.io/Render sidecar running quantized Ollama model, called over HTTPS from Vercel | Free tier |
| Error tracking | Sentry | Free (5k events/mo) |
| Rate limiting | Upstash Redis | Free tier — added Phase 1 |

## Tech Stack Decisions (Phase 0)

| Decision | Rationale |
|---|---|
| Next.js 15 App Router | SSR/ISR support, native Vercel deploy, Server Actions remove need for a separate API layer for simple mutations |
| Supabase (not Neon+NextAuth) | Bundles Postgres + Auth + Storage + Realtime in one free project — fewer moving parts for a $0 budget |
| `@supabase/ssr` | Official cookie-based session helper compatible with Next Server Components/middleware |
| Zod at every API boundary | Prevents malformed/malicious input from reaching Postgres; single source of truth for validation |
| RLS enabled from table #1 | Per the "Do Not" list — retrofitting RLS later is far more expensive than authoring it with the schema |
| Server Actions for auth (not client-side fetch to `/api`) | Fewer round trips, CSRF-safe by default in Next 15, less client bundle |

## Auth Flow (Phase 0)

1. User submits sign-up form → `signUpAction` (Server Action) validates via Zod → `supabase.auth.signUp()`.
2. Postgres trigger `handle_new_user` auto-creates a matching `profiles` row from auth metadata (display name, DOB) — the client never writes DOB directly into `profiles`.
3. Session cookie is set via `@supabase/ssr`; `middleware.ts` refreshes it on every request.
4. Protected routes (`/feed`, `/discover`, `/messages`, `/settings`) redirect to `/login` if no session — enforced in `middleware.ts`, not just client-side.
5. Logout is a POST to `/api/auth/logout`, which calls `supabase.auth.signOut()` and clears the cookie.

## Local AI Constraint (§8)

Not yet wired — reserved for Phase 6. Decision on Option A (sidecar) vs Option B (rule-based v1 + batched LLM review) will be made and documented here before Phase 6 begins, per the master prompt's §8 requirement not to assume unlimited local inference in production.

## Scheduled Jobs

None yet. Phase 5 will add a Vercel Cron job for story expiry cleanup — will be documented here when implemented.

## Open Decisions / Gaps

- Object storage: Supabase Storage vs Cloudflare R2 — deferred to Phase 5 (media pipeline).
- Realtime: Supabase Realtime vs Ably — deferred to Phase 4 (messaging).
- i18n scaffolding (next-intl) — deferred to Phase 7, noted so it isn't forgotten.
