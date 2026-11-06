# Data model

The preview stores one JSON document described by `lib/types.ts` and seeded by `lib/demo/seed.ts`. The conceptual model maps directly to a future Postgres schema.

## Entities

| Entity | Key relationships |
|---|---|
| `User` | Settings, Now presence, base counts, role (`member` / `admin`) |
| `Follow` | `followerId` → `followingId`, optional `orbit` flag |
| `Post` | Author, optional community, media, poll, visibility, liked/reposted/bookmarked user lists |
| `Comment` | Author, target (`post` / `reel`), optional parent comment |
| `PollOption` / `PollVote` | One vote per user per poll |
| `Story` | Author, media, caption, expiry, viewers, reactions |
| `Reel` | Author, video, poster, audio label, likes/saves/comments |
| `Community` | Member IDs, moderator IDs, forums, category, visibility |
| `Forum` | Belongs to a community |
| `Thread` | Community + forum, author, pinned/solved, views, last activity |
| `ThreadReply` | Thread, author, likes |
| `Conversation` | Direct or group; members, per-user read timestamps, muted users, optional `requestFor` |
| `Message` | Conversation, sender, body/type, optional call metadata |
| `Notification` | Recipient, actor, type, target, read state, optional href |
| `BookmarkCollection` / `BookmarkEntry` | User-owned collections; entry links a post to an optional collection |
| `Report` | Reporter, target type/id, reason, detail, status, resolution metadata |

## View models

`lib/demo/queries.ts` builds typed views (`PostView`, `ThreadView`, `ConversationView`, `UserView`, etc.). View models add:

- Viewer-specific flags (`liked`, `isFollowing`, `bookmarked`, `pollVote`).
- Adjusted counts from seed base counts plus live interactions.
- Nested comment replies.
- Privacy checks for profile content.
- `nowActive` based on expiry.

## Seed strategy

`lib/demo/seed.ts` (seed version `2`) builds fixed IDs and relative timestamps at process start. Base counts create a populated feel for likes, followers, members, views, comments, and replies. The conversation `conv_luca_request` demonstrates message-request gating for the default user.

Because the store validates `version === 2`, changing the seed shape requires bumping the version; stale files are replaced with a fresh seed.

## Production schema requirements

When moving to Postgres:

- Use UUID primary keys and `created_at timestamptz` defaults.
- Enable RLS on every table. Reads should be scoped to membership, visibility, and blocks.
- Enforce one vote/reaction/bookmark per user with unique constraints.
- Store message requests explicitly (`request_for` / `status`) and enforce reply rules in policy, not only UI.
- Index feed queries by `(created_at desc, id)`, conversation reads by `(conversation_id, created_at)`, and notifications by `(user_id, read, created_at desc)`.
- Keep comment counts as derived aggregates or transactional counters; do not trust client counts.
- Add a moderation audit table for report transitions.
- Store media metadata separately from private content; use signed URLs.
- Add retention jobs for expired stories, deleted posts, and call logs.

No production migration file is committed yet. The prior Friendnet migration was intentionally removed from the working tree; the original scaffold is preserved at commit `ea7eeb7`.
