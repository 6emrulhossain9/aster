# Architecture

Aster is a Next.js 16 App Router application deployed as a Cloudflare Worker and backed by Supabase Auth, Postgres, and Storage.

## Runtime

```
Browser
  │  HTTPS + Supabase auth cookies
  ▼
Cloudflare Worker
  │  Next.js 16 via @opennextjs/cloudflare
  │
  ├─ lib/actions/*        server actions, Zod validation, session checks
  ├─ lib/demo/queries.ts  read models, privacy filtering, view builders
  ├─ lib/demo/mutations.ts domain mutations, notifications, admin bootstrap
  ├─ lib/demo/store.ts    aster_state / aster_apply_changes RPC adapter
  ├─ lib/supabase/*       server, browser, and service-role clients
  └─ app/api/upload       validated image/video upload to Supabase Storage
        │
        ▼
Supabase
  ├─ Auth
  ├─ Postgres (aster_* tables, RLS, service-role-only RPCs)
  └─ Storage (bucket: media)
```

## Layers

| Layer | Responsibility |
|---|---|
| **Route / page** | Authentication guard, query composition, metadata, layout |
| **View builder** | `lib/demo/queries.ts` turns stored entities into view models (viewer-specific counts, privacy filtering, comment trees, unread state) |
| **Server action** | Session check, Zod validation, best-effort rate limiting, mutation call, revalidation, redirect/result |
| **Domain mutation** | Business rules such as message-request gating, follow/orbit toggles, notification creation, admin promotion |
| **Store** | Loads `aster_state`, applies a mutation through `aster_apply_changes`, retries on revision conflicts |
| **Database** | Per-entity tables with a revision column; RLS enabled and direct grants revoked from browser roles |

## Data flow

Reads call the `aster_state()` RPC with the service-role key from server-only code. The RPC returns all entity arrays plus a revision map. `lib/demo/queries.ts` builds view models without exposing the raw tables to the browser.

Writes mutate an in-memory snapshot and submit only the changed entities through `aster_apply_changes()`. The RPC rejects stale revisions, and `mutateData` retries with a fresh snapshot. This keeps concurrent writes from silently overwriting each other.

Seeding and full replacement use `aster_replace_all()`, which is only exposed to the service role.

## Sessions

`@supabase/ssr` stores the Supabase session in cookies. Node.js middleware refreshes it on navigation. `lib/session.ts` resolves the signed-in auth user to an Aster profile and enforces the onboarding guard.

New accounts confirm their email through Supabase. The default confirmation link redirects to `/auth/callback`, which exchanges the PKCE code for a session; templates that use `{{ .TokenHash }}` can target `/auth/confirm` instead, which verifies the OTP server-side. Both routes then create the profile and send the user to onboarding.

Every Supabase Auth user is linked to exactly one profile through `aster_accounts`. New profiles are created server-side; the first profile on an empty deployment becomes admin, and emails listed in `ASTER_ADMIN_EMAILS` are promoted on sign-in.

## Performance

The app is read-heavy and every signed-in route is dynamic, so the tuning is about removing round trips rather than caching HTML:

- **One snapshot per request.** `lib/demo/queries.ts` wraps `readData()` in React `cache()`, so the layout, page, and right rail share a single `aster_state` call.
- **Local JWT verification.** The proxy and `lib/session.ts` use `supabase.auth.getClaims()`, which verifies the token against the project's cached JWKS instead of calling the Auth server. The proxy also returns early when no Supabase cookie is present, so public pages skip the client entirely. Sessions are still refreshed when the access token has expired.
- **Client router cache.** `experimental.staleTimes` keeps dynamic page segments for 60 seconds and static ones for five minutes, which makes switching back to a tab effectively instant. Server actions call `revalidatePath`, so mutations still invalidate the affected pages.
- **Full prefetch on primary navigation.** Sidebar and mobile nav links use `prefetch`, so the five main tabs are rendered while the user is idle. Settled navigation dropped from ~500–700 ms to a few milliseconds in production measurement.
- **Smaller images.** Cloudflare Workers Free cannot run the Next image optimizer, so `scripts/optimize-images.mjs` recompresses the bundled demo photography in place (15.4 MB → 7.9 MB).
- **No oversized payloads.** A signed-in page transfers roughly 80 KB total in the measured session; the shared snapshot is ~7 KB.

## Media

`POST /api/upload` checks the session, validates MIME type and size, and uploads to the public `media` bucket under `<profileId>/<uuid>.<ext>`. Images are capped at 8 MB; videos at 50 MB. Next Image optimization is disabled because the Worker does not run the optimizer.

## Deferred work

- Real 1:1 WebRTC calls (signaling, TURN, consent/ringing). No call UI is rendered.
- Durable global rate limiting.
- Realtime subscriptions (messages currently refresh on navigation/action).
- Private media bucket with signed URLs.
- Push/email notifications.
- End-to-end encryption.

See `docs/Database.md`, `docs/Security.md`, and `docs/Integration.md`.
