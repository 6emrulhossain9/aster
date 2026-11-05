# FriendNet — Phase 0

A global friend-making social platform, built per the zero-cost stack spec. This is **Phase 0** only: repo scaffold, CI, auth (sign up / log in / log out), and the initial DB schema with RLS. See `docs/Phases.md` for the full roadmap and exit criteria before continuing to Phase 1.

## Stack

Next.js 15 (App Router) + TypeScript + Tailwind + Supabase (Postgres/Auth). See `docs/Architecture.md` for the full picture.

## Local Setup

1. **Create a free Supabase project** at https://supabase.com/dashboard.
2. In the Supabase SQL editor, run `supabase/migrations/0001_init.sql`.
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project Settings → API
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Project Connect dialog / API Keys
   - `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API (keep secret, server-only)
4. Install and run:
   ```bash
   npm install
   npm run dev
   ```
5. Visit `http://localhost:3000`, click **Get started**, sign up, confirm you land back home logged in.

## Deploy (free tier)

1. Push this repo to GitHub.
2. Import the repo in Vercel (https://vercel.com/new) — it auto-detects Next.js.
3. Add the three env vars from `.env.example` in Vercel → Project → Settings → Environment Variables.
4. Push to `main` → Vercel auto-deploys. Every PR gets a preview deployment.
5. GitHub Actions (`.github/workflows/ci.yml`) runs lint/typecheck/build on every push and PR — add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as GitHub Actions repository secrets so CI builds succeed.

## What's here vs. what's next

Phase 0 exit criterion is "user can sign up, log in, log out" — that's fully implemented. Onboarding, feed, matching, chat, stories, AI moderation, and admin tooling are **not yet built** — see `docs/Phases.md` for the phase-by-phase plan and check items off as you build. Do not skip ahead to later phases without meeting each phase's exit criteria first, per the master prompt's own methodology.


## Docs

- `docs/Architecture.md` — system design, hosting, decisions
- `docs/Phases.md` — roadmap + checkboxes (**start here**)
- `docs/Database.md` — schema reference
- `docs/Security.md` — threat model + known gaps
- `docs/ErrorHandling.md` — error taxonomy
- `docs/Prompts.md` — AI prompt log (empty until Phase 6)
