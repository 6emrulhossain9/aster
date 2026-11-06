# Roadmap

## Milestone 1 — Interactive local preview (**complete**)

Exit criteria: a reviewer can use every advertised v1 flow in a browser without dead ends.

- [x] Brand system, landing, responsive shell, light/dark themes, reduced motion
- [x] Simulated auth, demo personas, signup, four-step onboarding
- [x] Home feed, post composer, polls, comments/replies, likes/reposts/bookmarks
- [x] Stories with viewer, reactions, expiry metadata, upload
- [x] Reels feed, comments, likes/saves, upload
- [x] Explore/search across people, posts, rooms, threads
- [x] Profiles, follows, Orbit, privacy-aware content
- [x] Messages, requests, group chats, receipts, notifications, bookmarks
- [x] Rooms/communities, forums, threads, replies, joining, creation
- [x] Creator studio and role-guarded moderation queue
- [x] Local 1:1 call preview with real device permissions and honest limitation copy
- [x] Local JSON persistence with atomic writes
- [x] Unit tests, Playwright smoke tests, lint/typecheck/build
- [x] Documentation and QA checklist

Deliberately not in this milestone: production auth, database, storage, real calls, live streaming, group calls, push, AI moderation.

## Milestone 2 — Backend integration (blocked on credentials)

Requires a fresh Supabase project and approval to connect Vercel.

- [ ] Supabase project + environment variables
- [ ] Postgres schema and seed data
- [ ] RLS policies and policy tests
- [ ] Supabase Auth + session middleware
- [ ] Storage buckets and signed uploads
- [ ] Realtime messaging and read receipts
- [ ] WebRTC signaling + TURN for 1:1 calls
- [ ] Durable rate limiting
- [ ] Production moderation audit trail
- [ ] Privacy policy, terms, age-gate policy
- [ ] Vercel preview deployment and smoke test
- [ ] Production deployment after explicit approval

## Milestone 3 — Post-launch

- Live streaming and group calls
- Push notifications and email digests
- Recommendation ranking
- Accessibility audit with assistive technology
- i18n
- Observability and abuse operations
