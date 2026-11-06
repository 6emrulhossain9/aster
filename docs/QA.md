# QA checklist

## Automated

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Unit coverage includes formatting, handle normalization, URL safety, validation boundaries, and seed referential integrity. Playwright covers landing, demo entry, core navigation, sign out/sign in, a conversation composer, and the moderation queue.

## Manual browser pass

Viewports: 390×844 and 1440×1000. Test both light and dark themes.

### Entry

- [x] Landing renders and demo entry signs in as Maya.
- [x] Login accepts `maya@aster.place` + any 6+ char password.
- [x] Signup creates an account and starts onboarding.
- [x] Onboarding profile → interests → people → finish lands on home.
- [x] Sign out returns to landing; sign back in works.
- [x] Not-found and error states are branded.

### Core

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
- [x] Call dialog requests media, toggles mic/camera, logs a message, explains local-only preview.

### Layout

- [x] No unintended horizontal page scroll at 390px.
- [x] Bottom navigation does not cover the composer.
- [x] Desktop three-column shell collapses cleanly.
- [x] Focus-visible styles and keyboard navigation work.
- [x] Reduced-motion preference is respected.
- [x] Images and reels lazy-load without layout jumps.

### Data reset before handoff

1. Stop the dev server.
2. Restore or delete `.data/aster-demo.json`.
3. Restart the server so the in-memory cache reloads.
4. Re-check notifications so unread items are present.
5. Remove `public/uploads/` test files.

## Known preview limitations

- Comment/reply totals include seeded historical counts; the UI labels the visible sample as “latest N of M”.
- Uploaded files persist only on the local machine.
- Calls are local-only.
- Auth is simulated.
