# Data model

Aster stores domain entities in per-entity JSONB tables. Each row has a stable key, a JSONB `data` document, and a revision used for optimistic concurrency. The browser never queries these tables directly.

Migration: `supabase/migrations/0001_aster.sql`.

## Tables

| Table | Entity |
|---|---|
| `aster_meta` | Store version |
| `aster_users` | Profiles, settings, roles, presence |
| `aster_accounts` | Auth user ↔ profile link |
| `aster_follows` | Follower → following, optional Orbit flag |
| `aster_posts` | Posts, media, poll, visibility, likes/reposts/bookmarks |
| `aster_comments` | Post/reel comments and replies |
| `aster_stories` | Stories, expiry, viewers, reactions |
| `aster_reels` | Reels, likes, saves, comments |
| `aster_communities` | Communities, forums, moderators, members |
| `aster_threads` | Community threads |
| `aster_thread_replies` | Thread replies and likes |
| `aster_conversations` | Direct conversations, members, reads, mute, request state |
| `aster_messages` | Messages |
| `aster_notifications` | Recipient, actor, type, target, read state |
| `aster_collections` | Bookmark collections |
| `aster_bookmark_entries` | Post ↔ collection entries |
| `aster_trends` | Trend labels and counts |
| `aster_poll_votes` | One vote per user per post |
| `aster_reports` | Reports and moderation resolution |

## RPCs

| RPC | Access | Purpose |
|---|---|---|
| `aster_state()` | service role | Returns all entity arrays plus revisions |
| `aster_apply_changes(p_changes, p_revisions)` | service role | Applies changed rows and rejects stale revisions |
| `aster_replace_all(p_data)` | service role | Replaces the full dataset (seed/reset only) |
| `aster_profile_for_auth(p_auth_id)` | service role | Resolves or creates the profile link |
| `aster_link_account(...)` | service role | Links an auth user to a profile |

RLS is enabled on every `aster_*` table, and `anon`/`authenticated` grants are revoked. Only the service-role key can call the RPCs. This keeps authorization inside validated server actions rather than trusting browser clients.

## View models

`lib/demo/queries.ts` builds typed views (`PostView`, `ThreadView`, `ConversationView`, `UserView`, etc.) with:

- Viewer-specific flags (`liked`, `isFollowing`, `bookmarked`, poll vote).
- Counts from stored base values plus live interactions.
- Nested comment replies.
- Private-profile and Orbit visibility checks.
- `nowActive` based on expiry.
- Unread notification and conversation counts.

## Concurrency

`mutateData` retries when `aster_apply_changes` reports a revision conflict. Each retry reloads state and re-applies the mutation, so concurrent likes, follows, and messages do not overwrite one another.

## Production rules

- Never expose the `aster_*` tables or service-role key to the browser.
- Keep writes behind server actions and Zod validation.
- Use `reset-production` rather than `seed` on the live deployment.
- Media lives in Storage, not in Postgres.

## Reset

```bash
node scripts/supabase-admin.mjs reset-production
```

The command preserves every real account, promotes profiles matching `ASTER_ADMIN_EMAILS`, deletes all content, removes `@aster.place` QA auth users, repairs account links, and purges storage folders that do not belong to a kept profile. It refuses to run if no configured admin profile can be found, and requires `--force` when a real non-admin account would lose content.
