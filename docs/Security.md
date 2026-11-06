# Security and privacy

This document describes the **local preview** honestly. It is not a production security claim.

## Current protections

| Area | Implementation |
|---|---|
| Input validation | Every server action parses input with Zod (`lib/validate.ts`) before mutation |
| Session | HTTP-only session cookie; app layout redirects unauthenticated visitors; server actions call `requireUser` |
| Authorization in UI | Admin queue checks the `admin` role; message requests block recipient replies until accepted |
| Uploads | Type allowlist (JPEG/PNG/WebP/AVIF), 8 MB cap, per-user folder, randomized filename |
| Rate limiting | In-memory token buckets on posts, comments, messages, stories, reels, communities, threads, replies, reports |
| Reports | Report dialog on posts, reels, threads, profiles; admin queue with resolve/dismiss |
| Privacy | Private profiles hide content to non-followers; close-friend (`Orbit`) posts are scoped in queries |
| XSS | React escaping by default; external profile links pass through `safeExternalUrl` (http/https only) |
| Secrets | `.env*` ignored; current build reads no secrets |
| Transport | Local HTTP only. Production must be HTTPS-only |

## Explicit limitations

1. **Authentication is simulated.** There is no password verification, hashing, email verification, password reset, or account recovery. Anyone with local access can sign in as any seeded persona. Never enter real credentials.
2. **No database authorization/RLS.** The JSON store has no per-row policies. Production must enforce authorization in Postgres RLS, not only in server actions.
3. **No end-to-end encryption.** Messages are plaintext in `.data/aster-demo.json`. Production v1 is planned as TLS + Supabase encryption at rest; true E2EE is deferred and must be disclosed.
4. **Remote calls do not exist.** The local call dialog requests camera/mic permission and logs a call message. It does not transmit media. No signaling or TURN is configured.
5. **Rate limits are process-local** and reset on restart. They do not protect a multi-instance deployment.
6. **Uploads are not durable on serverless hosts.** Use object storage with signed URLs in production.
7. **No CSP or production security headers.** Add CSP, HSTS, frame-ancestors, and a permissions policy before launch.
8. **No block/mute enforcement beyond profile visibility.** Blocking is not part of v1 and is not exposed as a working control.
9. **No age verification.** Signup asks for a 16+ confirmation. Production needs a jurisdiction-aware age policy and teen-safe defaults.
10. **No audit trail** for moderation actions beyond the report record.

## Reporting and moderation

Reports are stored with type, reason, optional detail, status (`open`, `resolved`, `dismissed`), reporter, and resolution metadata. The moderation page is role-guarded. v1 moderation is deterministic and manual; no AI classifier is wired.

## Production checklist

- Supabase Auth with email verification, secure password storage, recovery flows, and session revocation.
- RLS on every table; automated policy tests for cross-user reads/writes.
- Durable rate limiting at the edge and per-user action.
- Server-side media validation and moderation; strip EXIF; private buckets + signed URLs.
- CSP, HSTS, Referrer-Policy, Permissions-Policy, and CSRF review.
- Call consent, ringing state, blocking, and TURN credentials before enabling remote calls.
- Data export/deletion, retention policy, privacy policy, and terms.
- Logging with PII redaction and alerting.
