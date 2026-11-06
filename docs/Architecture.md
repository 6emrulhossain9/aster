# Architecture

Aster is a Next.js App Router application with a deliberately isolated data layer. The current local preview uses a single-file JSON store; the production target replaces that layer with Supabase without rewriting the UI.

## Current runtime

```
Browser
  │  Server Components + Server Actions (same-origin POSTs)
  ▼
Next.js 16 on Node (local)
  │
  ├─ lib/actions/*       validated write boundaries
  ├─ lib/demo/queries    read models and view builders
  ├─ lib/demo/mutations  domain mutations
  ├─ lib/demo/store      cached snapshot + serialised atomic writes
  └─ .data/aster-demo.json
```

Uploads use `POST /api/upload`, which validates type/size and writes to `public/uploads/<userId>/` for local use.

### Layers

| Layer | Responsibility |
|---|---|
| **Route / page** | Authentication guard, query composition, metadata, layout |
| **View builder** | `lib/demo/queries.ts` turns raw entities into view models (counts adjusted for the current viewer, privacy filtering, comment trees) |
| **Server action** | Session check, Zod validation, rate limiting, mutation call, revalidation, redirect/result |
| **Domain mutation** | Business rules (e.g. message-request gating, follow/orbit toggles) |
| **Store** | In-memory cache, atomic temp-file rename, serialised writes through a promise queue |

### Why a local JSON store

The app needed to be fully interactive before Supabase credentials existed. The JSON store makes every flow inspectable without a backend, and keeps a clean seam for a future database adapter. It is not intended for multi-user or multi-instance deployment.

### Freshness and persistence

- The store loads once per Node process and serves `structuredClone` snapshots so callers cannot mutate live state.
- Writes are serialised through `store.queue` and persisted with `fs.writeFile` + `fs.rename`.
- Server actions call `revalidatePath` for affected routes.
- In-memory rate limits are process-local and reset on restart.

## Production target

```
Browser ── HTTPS ──► Vercel / Next.js
                         │  @supabase/ssr (cookie session)
                         ▼
                    Supabase
                    ├─ Auth
                    ├─ Postgres + RLS
                    ├─ Storage (media)
                    └─ Realtime (messages, presence)
                         ▲
                         │ signaling + TURN
                    WebRTC peers
```

### Adapter plan

The current modules already expose the right seams:

- Replace `readData`/`mutateData` calls with repository functions backed by Supabase.
- Keep view builders; they are pure transformations over domain rows.
- Replace `lib/session.ts` with `@supabase/ssr` session helpers and middleware refresh.
- Move uploads to Supabase Storage with signed URLs; keep the same client `uploadFile` contract.
- Add Realtime subscriptions inside the messaging client for message inserts and read receipts.
- Add a signaling table/channel plus TURN credentials for WebRTC; do not claim remote calls until this exists.

### Open decisions

- Durable rate limiting: Upstash Redis or Postgres-backed token buckets.
- Media processing: Supabase image transforms vs. an external pipeline.
- Moderation: keep deterministic rules for v1; add human review SLAs before AI classification.
- Push notifications: Web Push vs. native wrappers.
