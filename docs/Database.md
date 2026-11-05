# Database.md

Source of truth: `supabase/migrations/0001_init.sql`. Update this file in the same commit as any migration.

## ER Diagram (Phase 0 tables)

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1"
    profiles ||--o{ user_interests : has
    interests ||--o{ user_interests : tagged
    profiles ||--o{ friendships : requests
    profiles ||--o{ friendships : receives
    profiles ||--o{ posts : authors
    profiles ||--o{ reports : files
    posts ||--o{ reports : "flagged by"
```

## Tables (Phase 0)

### `profiles`
1:1 with `auth.users`, auto-created via `handle_new_user` trigger on signup.

| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | = auth.users.id |
| display_name | text | 2–50 chars |
| bio | text | ≤280 chars |
| avatar_url | text | nullable |
| date_of_birth | date | never returned in public API responses |
| age_bracket | text, generated | derived from DOB, this is what's shown publicly |
| privacy | text | public / friends / private |
| is_verified | boolean | |
| is_restricted | boolean | self-service panic button, §3.8 |
| deleted_at | timestamptz | soft delete |
| created_at / updated_at | timestamptz | |

**RLS:** readable per `privacy` (public always; friends-only requires an accepted friendship; private = self only). Writable only by the owning user.

### `interests` / `user_interests`
Tag catalog + join table. `interests` publicly readable (needed for onboarding/discover filters). `user_interests` publicly readable (needed to compute mutual-interest overlap on profile view) but only the owning user can insert/delete their own rows.

### `friendships`
`requester_id` / `addressee_id` / `status` (`pending` / `accepted` / `blocked`). Unique constraint prevents duplicate requests; check constraint prevents self-friending. Only participants can read or update a row.

**`ON DELETE` decision:** `cascade` on both FKs — if a user deletes their account, their friendship rows should not linger as orphaned rows referencing a deleted profile.

### `posts` (schema reserved for Phase 2)
`author_id`, `body` (≤3000 chars), `is_deleted` (soft delete flag — support the 30-day recovery window from §3.3). RLS: readable if not deleted; writable only by author.

**`ON DELETE` decision:** `cascade` from profiles — deleting an account removes their posts. (Revisit before Phase 2 ships: consider `set null` + anonymized "deleted user" author instead, to preserve thread context in comments.)

### `reports`
`reporter_id`, optional `target_user_id` / `target_post_id`, `reason`, `status`. End users can only insert and read their own reports — the moderation queue itself reads via the **service role key** (admin client, server-only), not a user-facing RLS policy, so reporters can never see who else reported what.

**`ON DELETE` decision:** `target_user_id`/`target_post_id` use `set null` (keep the report record for moderation history even if the target account/post is later deleted); `reporter_id` uses `cascade` (no orphaned reports from deleted reporters).

## Tables still to design (per §7, before their owning phase)

`post_media`, `comments`, `reactions`, `stories`, `messages`, `conversations`, `notifications` — will be added to this file and a new migration file in the phase that implements them (2, 2, 2, 5, 4, 4, 4 respectively).
