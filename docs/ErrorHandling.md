# ErrorHandling.md

## Error Taxonomy

| Class | Example | Layer | Handling |
|---|---|---|---|
| Validation error | Malformed signup input | API boundary (Zod) | Return field-level message, HTTP 400 equivalent via Server Action state — never throws raw Zod error to UI |
| Auth error | Wrong password, duplicate email | Server Action | Mapped to generic user-safe string ("Invalid email or password"); raw Supabase error text never shown (prevents user enumeration) |
| Authorization error | RLS denies a row | Postgres → Supabase client | Surfaces as empty result set or a generic "not found" — RLS denial should never be distinguishable from "doesn't exist" to avoid leaking existence of private data |
| DB constraint violation | Unique constraint on `friendships` | DB → app | To be mapped to typed errors as each mutation is built (Phase 1+); not yet needed beyond auth in Phase 0 |
| Network/5xx | Supabase outage, Vercel function timeout | Client | Error boundary shows a generic retry UI; logged to Sentry (Phase 7) with request context |

## Current State (Phase 0)

- Client: no custom error boundaries yet beyond Next's default — **add per-route `error.tsx` boundaries starting Phase 1** as routes multiply.
- API: Server Actions return `{ error: string | null }` — a lightweight version of the `{ code, message, requestId }` envelope specified in the master prompt §9. Full envelope with `requestId` correlation will be introduced when true `/api` route handlers are added (Phase 2+, e.g. posts/comments).
- DB: no raw Postgres error text is ever surfaced to the client today — auth errors are pre-mapped in `app/actions/auth.ts`.
- Observability: not wired yet — Sentry integration is Phase 7 scope. Until then, server errors are visible only in Vercel function logs.

## Retry Policy

Not yet applicable — no client-side data fetching with retry semantics exists in Phase 0 (server actions + server components only). Will be defined when Realtime (Phase 4) and client-side mutations (Phase 2+) are introduced.
