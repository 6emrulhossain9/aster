# Deployment and integration

Aster runs on **Cloudflare Workers Free** with **Supabase Free** for auth, Postgres, and storage. No paid tier or card is required.

Live URL: https://aster.aster-social.workers.dev

## Credentials

Local development reads `.env.local`; the Worker reads vars from `wrangler.jsonc` and secrets set with `wrangler secret put`.

```bash
NEXT_PUBLIC_SITE_URL=             # https://aster.aster-social.workers.dev
NEXT_PUBLIC_SUPABASE_URL=         # project URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # Worker secret, never public
ASTER_ADMIN_EMAILS=               # Worker secret, comma-separated owner emails
```

`.dev.vars` holds the same values for `wrangler dev` and is gitignored.

## Supabase setup

1. Create a project and choose a nearby region.
2. Enable email/password auth and email confirmation. With confirmation on, new accounts must click the emailed link before signing in.
3. Apply the schema:

```bash
node scripts/supabase-admin.mjs migrate
```

4. Point auth redirects at the deployed URL and turn confirmation on:

```bash
node scripts/supabase-admin.mjs configure-auth https://aster.aster-social.workers.dev
node scripts/supabase-admin.mjs set-email-confirmation on
```

`configure-auth` sets the site URL and allows `/**`, which covers `/auth/callback` and `/auth/confirm`. Configure custom SMTP before inviting a real audience; the free tier's shared mailer is rate-limited and does not allow template edits.

5. Set `ASTER_ADMIN_EMAILS` to the owner email. The first profile on an empty deployment becomes admin; configured emails are promoted on every sign-in.
6. Never run the demo `seed` command against production.

The migration creates the `media` Storage bucket as well as the `aster_*` tables and RPCs.

## Cloudflare setup

`wrangler.jsonc` defines:

- Worker name `aster`
- `workers.dev` enabled, preview URLs disabled
- `nodejs_compat` and `global_fetch_strictly_public`
- Static assets from `.open-next/assets`
- Public vars for site URL, Supabase URL, publishable key

Set secrets once:

```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put ASTER_ADMIN_EMAILS
```

Then deploy:

```bash
npm run deploy:worker
```

This runs the OpenNext build and `wrangler deploy`.

## Verify a deployment

```bash
# Public routes
$env:PLAYWRIGHT_BASE_URL='https://aster.aster-social.workers.dev'; npx playwright test tests/e2e/smoke.spec.ts

# Worker build locally
npm run build:worker
npx wrangler dev --port 8787
```

A full production pass should cover: signup, email confirmation, onboarding, post + media upload, like/comment/bookmark persistence, privacy toggle, stories, communities/threads, sign-out/sign-in, follow notification, message request acceptance and reply, and the admin moderation surface. Use temporary `@aster.place` accounts so `reset-production` can remove them. With confirmation enabled, either open the emailed link or generate one with the Supabase admin `generate_link` API; alternatively run `set-email-confirmation off` for the duration of an automated pass and turn it back on afterwards.

## Reset

```bash
node scripts/supabase-admin.mjs reset-production
```

This preserves every real account, promotes the configured admin, and deletes all content, `@aster.place` QA auth users, orphaned account links, and Storage folders owned by removed profiles. It requires `--force` if a real non-admin account would lose content.

## Rollback

- Workers keep previous versions; redeploy an earlier commit with `npm run deploy:worker`.
- Supabase migrations should be additive and reversible. Back up before destructive changes.
- `reset-production` is destructive to non-admin content by design.

## Definition of done

- No demo login, persona switcher, seeded content, or preview labels.
- Only the real owner profile remains after reset.
- Public landing, login, signup, and redirect guards work.
- A real account can sign up, confirm its email, complete onboarding, post, upload media, and sign out.
- Follow/like/comment/message notifications persist.
- Admin moderation is role-guarded.
- No dead call UI; remote calls remain disabled until signaling/TURN exists.
- Privacy policy, terms, and email verification are tracked as pre-broad-launch work.
