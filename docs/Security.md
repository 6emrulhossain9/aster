# Security and privacy

Aster is live at https://aster.aster-social.workers.dev. This document describes the current protections and the remaining gaps honestly.

## Current protections

| Area | Implementation |
|---|---|
| Authentication | Supabase Auth, email + password, HTTP-only session cookies via `@supabase/ssr` |
| Email verification | New accounts must confirm their email; `/auth/callback` and `/auth/confirm` exchange the emailed token for a session and can resend links from sign-in |
| Authorization | Server actions verify the session; `aster_*` tables have RLS enabled and direct grants revoked |
| Database access | All reads/writes use server-only RPCs with the service-role key; the browser only sees the publishable key |
| Input validation | Zod schemas at every server-action boundary (`lib/validate.ts`) |
| Concurrency | Revision-checked `aster_apply_changes` prevents silent overwrites |
| Profiles | Private profiles are filtered server-side; unauthenticated visitors are redirected from app routes |
| Message requests | Recipients cannot reply until they accept a request |
| Moderation | `/studio/moderation` checks the admin/moderator role server-side |
| Uploads | MIME allowlist, 8 MB image / 50 MB video caps, randomized UUID filenames, per-profile folders |
| External links | `safeExternalUrl` permits only http/https |
| Secrets | `.env*.local`, `.dev.vars`, `.data/`, and uploads are gitignored; service-role key lives in a Worker secret |
| Transport | HTTPS on the workers.dev domain |
| Admin recovery | `ASTER_ADMIN_EMAILS` promotes configured owner emails on sign-in |

## Explicit limitations

1. **Email confirmation is required.** New accounts cannot sign in until they click the link Supabase emails. Free-tier projects use Supabase's shared mailer, which is rate-limited; configure custom SMTP for reliable delivery.
2. **No password-reset UI yet.** Confirmation emails can be resent from the sign-in page. Admin recovery is handled by the owner allowlist.
3. **No end-to-end encryption.** Messages are encrypted in transit and at rest by Supabase, but the server can read them.
4. **Remote calls do not exist.** The fake call UI and call logging were removed; no call button is rendered.
5. **Rate limiting is per Worker isolate**, not a durable global limiter.
6. **Media objects are public but unguessable** (`<profileId>/<uuid>.<ext>`). Query-level privacy filtering does not make a leaked object URL private. A private bucket plus signed URLs is the next hardening step.
7. **No CSP or production security headers yet.** Add CSP, HSTS, frame-ancestors, and Permissions-Policy.
8. **No block/mute enforcement beyond profile visibility and conversation mute.** Blocking is not exposed as a working control.
9. **No jurisdiction-aware age verification.** Signup asks for a 16+ confirmation.
10. **No moderation audit trail** beyond the report record.
11. **No push or email notifications.**
12. **Supabase Free pauses after 7 days of inactivity.**

## Reporting and moderation

Reports store target type/id, reason, optional detail, reporter, status (`open`, `resolved`, `dismissed`), and resolution metadata. The moderation page is role-guarded. v1 moderation is deterministic and manual; no AI classifier is wired.

## Before broad public launch

- Enable email confirmation and password reset.
- Configure custom SMTP so confirmation mail is reliable and templates are editable.
- Publish privacy policy, terms, and an age policy.
- Move media to a private bucket with signed URLs.
- Add CSP/HSTS/security headers.
- Add durable rate limiting and abuse monitoring.
- Add data export/deletion and retention rules.
- Add PII-redacted logging and alerting.
- Revisit blocking, E2E encryption, and WebRTC signaling/TURN if those features are enabled.
