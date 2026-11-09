# QA checklist

## Automated

```bash
npm run lint
npm run typecheck
npm test -- --run
npm run test:e2e
npm run build:worker
```

- Vitest covers formatting, handle normalization, URL safety, validation boundaries, and seed referential integrity.
- Playwright covers the public landing page, login/signup forms, redirect guards, and (with `ASTER_E2E_EMAIL` / `ASTER_E2E_PASSWORD`) a real signed-in navigation pass.
- `npm run test:e2e` starts the dev server unless `PLAYWRIGHT_BASE_URL` points at an existing server.

## Production Worker pass

Rebuild, restart, then run against `http://127.0.0.1:8787`:

```bash
npm run build:worker
npx wrangler dev --port 8787
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:8787'; npx playwright test tests/e2e/smoke.spec.ts
```

The full launch QA used two temporary `@aster.place` accounts and covered:

- [x] Landing has no preview/demo entry.
- [x] Signup → confirmation email link → onboarding (profile, interests, people, finish) → home.
- [x] Text + image post; uploaded media returns 200.
- [x] Like, comment, and bookmark persist after reload.
- [x] Explore/search and public profile render real data.
- [x] Privacy toggle persists.
- [x] Studio shows real counts and hides non-moderators from moderation.
- [x] Story upload and viewer.
- [x] Community creation, thread creation, and replies.
- [x] Sign out and sign back in.
- [x] Second account follows the first; first receives a follow notification.
- [x] Second account sends a message request; first accepts and replies; both sides see messages.
- [x] Admin moderation surface renders after promotion and is removed after demotion.
- [x] No console errors, page errors, or 5xx responses.

## Live pass

```bash
$env:PLAYWRIGHT_BASE_URL='https://aster.aster-social.workers.dev'; npx playwright test tests/e2e/smoke.spec.ts
```

Then verify a real signup, email confirmation, onboarding, post, and sign-out against the deployed Worker, and run `reset-production` afterward.

Email confirmation is on in production. For automated passes, either generate a link with the Supabase admin `generate_link` API and open `/auth/confirm?token_hash=...&type=signup`, or run `node scripts/supabase-admin.mjs set-email-confirmation off`, complete the pass, and turn it back on.

## Manual browser pass

Viewports: 390×844 and 1440×1000. Test both light and dark themes.

- [x] Landing, login, signup, and onboarding render without demo copy.
- [x] Feed tabs, post menus, like/repost/bookmark, comment/reply, poll vote.
- [x] Compose text, media, poll, visibility; new post appears.
- [x] Story viewer opens, advances, closes; keyboard arrows work; reaction sends.
- [x] Reels navigate, play, like/save, comment, report.
- [x] Search filters people/posts/rooms/threads.
- [x] Profile tabs, follow, Orbit, message, share/copy, report.
- [x] Messages filters, new message, accept request, reply, mute, read receipt.
- [x] Notifications mark one/all read and show caught-up state.
- [x] Bookmark collections create, move, remove.
- [x] Rooms join/leave, create, post, thread, reply, like.
- [x] Studio stats and moderation resolve/dismiss.
- [x] Settings profile save, image upload, theme, privacy, sign out.
- [x] No unintended horizontal page scroll at 390px.
- [x] Bottom navigation does not cover the composer.
- [x] Desktop three-column shell collapses cleanly.
- [x] Focus-visible styles and keyboard navigation work.
- [x] Reduced-motion preference is respected.
- [x] Images and reels lazy-load without layout jumps.

## Cleanup before handoff

```bash
node scripts/supabase-admin.mjs reset-production
```

Confirm:

- No `@aster.place` auth users or profiles remain.
- Only real accounts remain (the owner plus any real signups), and at least one owner is admin.
- 0 posts, messages, follows, notifications, communities, stories, reels.
- 0 Storage objects under removed QA profile folders.
- Live URL still serves the landing page.
