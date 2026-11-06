# Aster

**Your people, in orbit.**

Aster is a warm, editorial social world: a home feed, stories, short reels, rooms with forum-style discussions, direct messages, message requests, notifications, bookmarks, creator tools, and a moderation queue — designed to feel calm rather than noisy.

This repository currently runs as a **complete, interactive local preview**. It is not deployed, and it is not yet connected to a production backend.

---

## Run it locally

Requirements: Node.js 20+ (tested on Node 24).

```bash
npm install
npm run dev
```

Open **http://localhost:3000**.

No account or environment variables are needed.

- Click **Step inside the preview** on the landing page to enter as **Maya Chen** (`@maya`).
- Or sign in with `maya@aster.place` and any password of six or more characters.
- The login screen lists other demo personas so you can view the app as different people.

Preview data lives in `.data/aster-demo.json` and is created automatically on first run. Delete that file (or run the seed reset described below) to start over.

---

## What is built

| Area | Included |
|---|---|
| **Auth & onboarding** | Simulated sign in/sign up, four-step onboarding, persona switching, age confirmation, theme and motion preferences |
| **Home** | For You/Following feeds, text and media posts, polls, comments and replies, likes, reposts, bookmarks, share/copy, reports |
| **Stories** | Story rail, full-screen viewer with timed progress, keyboard navigation, reactions, 24-hour expiry timestamps, image upload |
| **Reels** | Vertical video feed with keyboard navigation, likes, saves, comments, share, reports, upload composer |
| **Explore & search** | People, posts, rooms, and threads across the demo dataset |
| **Profiles & follows** | Covers, portraits, bios, links, posts/media/about tabs, followers/following, follow and Orbit (close friends) |
| **Messages** | Direct and group conversations, unread state, read receipts, search, All/Unread/Requests filters, message requests, mute/read actions, new-message flow |
| **Calls** | Local camera/microphone preview with device permission handling and call logging (remote WebRTC transport is not wired) |
| **Rooms** | Communities with discussions, forums, threads, replies, likes, joining/leaving, and room creation |
| **Notifications** | Filters, per-item read state, mark-all-read, unread badge |
| **Bookmarks** | Saved-post collections, create/move/remove, filtering |
| **Creator studio** | Dashboard stats, audience/engagement summaries, moderation queue with role guard and report actions |
| **System** | Responsive shell, dark theme, reduced motion, toast feedback, loading/error/not-found states, local image upload endpoint |

The app avoids dead buttons: every visible action either changes local preview state or clearly explains its limitation. Features that are deliberately deferred — remote calls, live streaming, group calls, end-to-end encryption — are not presented as working.

---

## Honest status

### Working in the preview

- Full navigation and interactions across all routes.
- Mutations persist to `.data/aster-demo.json` and survive server restarts.
- Image uploads are written to `public/uploads/<userId>/` and displayed immediately.
- In-memory rate limits protect post, comment, message, story, reel, community, thread, reply, and report actions.
- Reports land in `/studio/moderation`; Maya is an admin persona.
- Message requests block replies until the recipient accepts.

### Deliberately simulated

- **Authentication is demo auth.** No passwords are checked or stored; a seeded email/handle plus any password of six or more characters signs you in. Do not use real credentials.
- **The data layer is a local JSON document**, not a database. It is designed for a single local demo process, not concurrent production traffic.
- **1:1 calls are a local media preview.** `getUserMedia` is real, but media is not sent to another device. WebRTC signaling and TURN come with the Supabase production layer.
- **Uploads on a deployed host are ephemeral** unless object storage is added. On this machine they persist in `public/uploads`.

### Not built yet

- Supabase Auth, Postgres schema/RLS, Storage, and Realtime.
- Cross-device WebRTC signaling, STUN/TURN configuration, and call consent/ringing.
- True end-to-end encryption for messages.
- Live streaming, group calls, push notifications, email delivery.
- Durable rate limiting, audit logs, and production observability.
- AI moderation or recommendations. v1 moderation is deterministic and manual.

---

## Architecture

```
app/
  (app)/                authenticated shell and product routes
  login/ signup/        simulated auth screens
  onboarding/           four-step setup
  api/upload/           local image upload endpoint
components/             feature UI (feed, stories, reels, messages, rooms, settings…)
lib/
  actions/              server actions: auth, social, messaging, moderation, uploads
  demo/                 seed data, query layer, mutation layer, atomic JSON store
  types.ts              domain and view models
  validate.ts           Zod schemas for every write boundary
  session.ts            signed-in cookie helpers
docs/                   architecture, data, security, QA, roadmap
tests/e2e/              Playwright smoke suite
```

**Request flow:** Server Component page → `lib/demo/queries.ts` → cached JSON snapshot → rendered view model. Every write goes through a server action → Zod validation → `lib/demo/mutations.ts` → serialized, atomic file write.

The production target is:

```
Browser → Vercel (Next.js) → Supabase (Auth + Postgres/RLS + Storage + Realtime)
                          ↘ WebRTC signaling + TURN for 1:1 calls
```

Supabase is intentionally not connected yet. Adding placeholder credentials does not switch the adapter; a production data/auth layer still needs to be implemented.

See `docs/Architecture.md` for detail.

---

## Scripts

```bash
npm run dev        # local app with hot reload
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
npm run test       # Vitest unit tests
npm run test:e2e   # Playwright smoke tests (uses Edge; starts dev server if needed)
```

End-to-end tests assume Microsoft Edge is installed because the test config uses the `msedge` channel. Use `npx playwright install chromium` and remove `channel: "msedge"` if you prefer bundled Chromium.

---

## Demo data reset

The authoritative seed is `lib/demo/seed.ts`. To reset a running preview:

1. Stop the dev server.
2. Delete `.data/aster-demo.json`.
3. Start `npm run dev` again.

A fresh seed is written automatically. Do not commit `.data/` or `public/uploads/`; both are ignored.

The original Friendnet Phase 0 scaffold remains in git at commit `ea7eeb7`. `FINDFRIEND-source/` is excluded from version control and is not used by Aster.

---

## Production path

Before this can be deployed:

1. Create a fresh Supabase project (separate from Friendnet and any live data).
2. Add the Postgres schema, RLS policies, storage buckets, and auth triggers.
3. Implement the Supabase adapters behind the existing query/mutation interfaces.
4. Replace demo auth with Supabase Auth and server-side session refresh.
5. Add durable rate limiting and production object storage.
6. Implement WebRTC signaling and TURN for real 1:1 calls.
7. Add a privacy policy, terms, age-gate policy, and data-retention rules.
8. Get explicit approval before deploying to Vercel.

Environment variables are documented in `.env.example`; they are reserved for that production integration and are not active in the current build.
