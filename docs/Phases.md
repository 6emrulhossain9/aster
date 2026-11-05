# Phases.md

Tracks roadmap status. Do not start Phase N+1 until Phase N's exit criteria are all checked.

## Phase 0 — Foundation
**Exit criteria: User can sign up, log in, log out.**

- [x] Repo scaffold (Next.js 15 + TS + Tailwind)
- [x] CI pipeline (GitHub Actions: lint, typecheck, build)
- [x] Supabase project config (`.env.example` documented — you must create the actual project)
- [x] Initial schema + RLS (`supabase/migrations/0001_init.sql`)
- [x] Auth flow: sign up, log in, log out (Server Actions + middleware session refresh)
- [x] Health check endpoint (`/api/health`)
- [ ] **Manual step required:** create a Supabase project, run the migration, set env vars in Vercel, connect GitHub repo to Vercel for auto-deploy

**Status: code complete, pending your Supabase/Vercel account setup (see README "Deploy" section).**

## Phase 1 — Identity & Safety
**Exit criteria: Safety features fully functional before any public content exists.**

- [ ] Onboarding flow (interest selection min 5, age bracket, instant match screen)
- [ ] Block / mute / report UI wired to `reports` table
- [ ] Panic-button "restrict account" toggle (schema field `is_restricted` already exists)
- [ ] Rate limiting via Upstash Redis on auth + friend-request endpoints
- [ ] Full `friendships`/`user_interests` RLS review

## Phase 2 — Core Social
**Exit criteria: User can post and see others' posts.**

- [ ] Feed UI (cursor-paginated, not OFFSET)
- [ ] Post creation (text/image), comments, reactions tables + RLS
- [ ] Soft-delete + 30-day recovery window job

## Phase 3 — Matching Engine
**Exit criteria: User can find and add a matched friend.**

- [ ] Discover tab (age bracket + interest overlap filtering)
- [ ] Mutual-interest score display
- [ ] Friend request → accept → chat unlock

## Phase 4 — Messaging
**Exit criteria: Two friends can chat in realtime.**

- [ ] `conversations`/`messages` tables + RLS
- [ ] Supabase Realtime or Ably wiring (decision recorded in Architecture.md)
- [ ] Typing indicators, read receipts (toggleable), Web Push notifications

## Phase 5 — Stories & Media
**Exit criteria: Stories post/expire correctly.**

- [ ] `stories` table, media pipeline, storage choice finalized
- [ ] Vercel Cron for story expiry cleanup

## Phase 6 — AI Layer
**Exit criteria: Toxic content flagged pre-publish in local testing.**

- [ ] §8 decision made and documented (sidecar vs rule-based v1)
- [ ] Moderation prompts recorded in `Prompts.md`
- [ ] Recommendation ranking heuristic for feed/discover

## Phase 7 — Polish & Launch
**Exit criteria: Lighthouse ≥ 90 all categories, error tracking live.**

- [ ] Performance pass, accessibility audit
- [ ] i18n scaffold (next-intl)
- [ ] Sentry wired, alert thresholds set
