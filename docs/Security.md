# Security.md

## Threat Model (Phase 0 scope)

| Threat | Mitigation | Status |
|---|---|---|
| Credential stuffing / weak passwords | Supabase Auth enforces min length via `signUpSchema` (Zod, ≥8 chars) before hitting the provider; hashing handled by Supabase (bcrypt) | Done |
| Session hijack via stolen cookie | HTTPS-only cookies set by `@supabase/ssr`, `SameSite=Lax` default | Done |
| Client bypassing authorization | RLS enabled on every table; publishable key used for normal app access (server-only admin tasks use a separate secret key) | Done |
| Client forging another user's data (e.g. writing another user's profile) | RLS `using (id = auth.uid())` / `with check` on every mutation policy | Done |
| Underage signup | Zod schema rejects DOB implying age < 16 at signup time (server-side, not just client `<input>` constraint) | Done — revisit exact minimum per jurisdiction before launch |
| Public exposure of exact birthdate | `profiles.date_of_birth` never selected in public-facing queries; `age_bracket` generated column is the only age data intended for public API responses | Done at schema level — **audit every future query to confirm `date_of_birth` is never selected client-side** |
| CSRF on state-changing requests | Next.js Server Actions include built-in CSRF protection (origin check) | Done |
| Secrets committed to repo | `.env` gitignored, `.env.example` has no real values, service role key never referenced in any client component | Done |
| Spam / harassment via friend requests or DMs | Rate limiting (Upstash Redis) | **Gap — Phase 1** |
| Malicious file upload (media) | File-type allowlist, size caps, EXIF/geolocation stripping | **Gap — Phase 5, media pipeline not built yet** |
| Toxic/harmful content pre-publish | Local-LLM or rule-based pre-publish screen | **Gap — Phase 6** |
| E2E encryption for 1:1 chat | Not implemented; TLS in transit + Postgres at-rest encryption (Supabase default) only for v1 | **Gap — documented per master prompt §3.6, explicitly deferred, not silently dropped** |

## Auth Flow Diagram

See `Architecture.md` → "Auth Flow (Phase 0)".

## Known Gaps (explicit, tracked)

1. No rate limiting yet on any endpoint — auth endpoints are currently only protected by Supabase's own default abuse protections. Do not ship public signup at scale before Phase 1 rate limiting lands.
2. No moderation queue dashboard yet — `reports` table exists and is RLS-locked, but nothing consumes it yet (Phase 6/Admin).
3. No CSP headers configured yet in `next.config.js` — add before Phase 7 launch polish.
4. Chat is not end-to-end encrypted (see table above) — must be disclosed to users in a privacy policy before Phase 4 ships, per master prompt §3.6.
