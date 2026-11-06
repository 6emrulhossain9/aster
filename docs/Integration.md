# Supabase + Vercel integration checklist

This is the handoff plan for the blocked production phase. Nothing here is connected yet. Do not deploy until the local preview is approved and credentials are provided.

## Credentials needed

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server-only
NEXT_PUBLIC_SITE_URL=             # Vercel URL + localhost
```

Optional for calls over restrictive networks:

```bash
NEXT_PUBLIC_TURN_URL=
NEXT_PUBLIC_TURN_USERNAME=
NEXT_PUBLIC_TURN_CREDENTIAL=
```

Use a **new** Supabase project. Do not reuse `FINDFRIEND-source` or any database containing live user data.

## Phase 1 — Supabase project

1. Create the project and choose a region close to the primary audience.
2. Enable email auth; decide whether email confirmation is required.
3. Create storage buckets: `avatars`, `covers`, `posts`, `stories`, `reels`.
4. Add schema migrations for users/profiles, follows, posts, comments, polls, stories, reels, communities, forums, threads, replies, conversations, messages, notifications, bookmarks, reports, and moderation audit.
5. Enable RLS on every table.
6. Add policy tests for:
   - private profiles and Orbit-only posts,
   - conversation membership and message-request reply gating,
   - admin-only report transitions,
   - storage object ownership.
7. Add triggers for profile creation, updated timestamps, and counters if used.
8. Seed a separate production/demo dataset; never copy the local JSON blindly.

## Phase 2 — App integration

1. Add `@supabase/ssr` browser/server clients and middleware session refresh.
2. Replace demo session helpers with Supabase Auth.
3. Implement repository functions behind the existing query/mutation interfaces.
4. Move uploads to Storage; keep the `uploadFile` client contract and add progress/error states.
5. Add Realtime subscriptions for messages and read receipts.
6. Add WebRTC signaling through Supabase Realtime (or a dedicated table) plus TURN; gate remote calling behind a feature flag until tested.
7. Add durable rate limiting and server-side logging with PII redaction.
8. Remove or clearly mark demo-only routes/data. Do not ship demo auth to production.

## Phase 3 — Vercel

1. Import the repository into Vercel.
2. Add environment variables for Production and Preview.
3. Set the site URL and Supabase redirect URLs (`/auth/callback`, reset password).
4. Build locally with `npm run build`; fix any server/client boundary issues.
5. Deploy a **preview** first.
6. Run the Playwright smoke suite against the preview URL.
7. Test signup, email confirmation, sign-in, sign-out, upload, messaging, moderation permissions, and a real 1:1 call between two devices.
8. Only then promote to production, with explicit approval.

## Rollback

- Keep the local JSON preview branch/tag available.
- Vercel can instantly roll back to the previous deployment.
- Supabase migrations should be additive and reversible; back up before destructive changes.
- Feature-flag remote calls and any Realtime-dependent UI.

## Definition of done

- No demo credentials or local-only copy in production.
- RLS verified with automated tests.
- Uploads persist across deployments.
- Real calls connect between two devices or the call UI is disabled.
- Privacy policy, terms, and age policy published.
- Error monitoring and rate limiting active.
- Preview smoke test and accessibility pass complete.
