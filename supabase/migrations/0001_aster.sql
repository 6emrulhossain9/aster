-- Aster production schema.
--
-- Design notes:
-- * Every domain entity is stored as one JSONB document plus a monotonic
--   revision. This keeps the local preview business rules and the production
--   store in lock-step while still giving us transactional, per-row conflict
--   detection.
-- * Tables are NEVER readable by anon/authenticated. All reads and writes go
--   through server-only code that uses the service role. Supabase Auth still
--   owns identity, sessions, password hashing, and rate limits.
-- * Reads use one aggregate RPC. Writes use one transactional RPC with
--   optimistic revision checks, so concurrent mutations retry instead of
--   silently overwriting each other.

create table if not exists public.aster_meta (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

create table if not exists public.aster_users (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_follows (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_posts (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_comments (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_stories (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_reels (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_communities (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_threads (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_thread_replies (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_conversations (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_messages (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_notifications (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_collections (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_bookmark_entries (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_trends (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_poll_votes (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_reports (
  key text primary key,
  data jsonb not null,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.aster_accounts (
  auth_user_id uuid primary key,
  profile_id text not null unique,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.aster_audit (
  id bigint generated always as identity primary key,
  actor_id text,
  action text not null,
  target_type text,
  target_id text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Defense in depth: nothing in the Aster schema is exposed directly to the
-- browser. The app only uses the service role from server actions/routes.
alter table public.aster_meta enable row level security;
alter table public.aster_users enable row level security;
alter table public.aster_follows enable row level security;
alter table public.aster_posts enable row level security;
alter table public.aster_comments enable row level security;
alter table public.aster_stories enable row level security;
alter table public.aster_reels enable row level security;
alter table public.aster_communities enable row level security;
alter table public.aster_threads enable row level security;
alter table public.aster_thread_replies enable row level security;
alter table public.aster_conversations enable row level security;
alter table public.aster_messages enable row level security;
alter table public.aster_notifications enable row level security;
alter table public.aster_collections enable row level security;
alter table public.aster_bookmark_entries enable row level security;
alter table public.aster_trends enable row level security;
alter table public.aster_poll_votes enable row level security;
alter table public.aster_reports enable row level security;
alter table public.aster_accounts enable row level security;
alter table public.aster_audit enable row level security;

revoke all on table public.aster_meta from anon, authenticated;
revoke all on table public.aster_users from anon, authenticated;
revoke all on table public.aster_follows from anon, authenticated;
revoke all on table public.aster_posts from anon, authenticated;
revoke all on table public.aster_comments from anon, authenticated;
revoke all on table public.aster_stories from anon, authenticated;
revoke all on table public.aster_reels from anon, authenticated;
revoke all on table public.aster_communities from anon, authenticated;
revoke all on table public.aster_threads from anon, authenticated;
revoke all on table public.aster_thread_replies from anon, authenticated;
revoke all on table public.aster_conversations from anon, authenticated;
revoke all on table public.aster_messages from anon, authenticated;
revoke all on table public.aster_notifications from anon, authenticated;
revoke all on table public.aster_collections from anon, authenticated;
revoke all on table public.aster_bookmark_entries from anon, authenticated;
revoke all on table public.aster_trends from anon, authenticated;
revoke all on table public.aster_poll_votes from anon, authenticated;
revoke all on table public.aster_reports from anon, authenticated;
revoke all on table public.aster_accounts from anon, authenticated;
revoke all on table public.aster_audit from anon, authenticated;

create index if not exists aster_users_handle_idx
  on public.aster_users ((lower(data->>'handle')));
create index if not exists aster_users_email_idx
  on public.aster_users ((lower(data->>'email')));
create index if not exists aster_posts_author_idx
  on public.aster_posts ((data->>'authorId'));
create index if not exists aster_posts_created_idx
  on public.aster_posts ((data->>'createdAt') desc);
create index if not exists aster_posts_community_idx
  on public.aster_posts ((data->>'communityId'));
create index if not exists aster_comments_target_idx
  on public.aster_comments ((data->>'targetType'), (data->>'targetId'));
create index if not exists aster_follows_pair_idx
  on public.aster_follows ((data->>'followerId'), (data->>'followingId'));
create index if not exists aster_messages_conversation_idx
  on public.aster_messages ((data->>'conversationId'), (data->>'createdAt'));
create index if not exists aster_notifications_user_idx
  on public.aster_notifications ((data->>'userId'), (data->>'createdAt') desc);
create index if not exists aster_reports_status_idx
  on public.aster_reports ((data->>'status'), (data->>'createdAt') desc);
create index if not exists aster_threads_community_idx
  on public.aster_threads ((data->>'communityId'), (data->>'lastActivityAt') desc);
create index if not exists aster_thread_replies_thread_idx
  on public.aster_thread_replies ((data->>'threadId'), (data->>'createdAt'));

create or replace function public.aster_state()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'data', jsonb_build_object(
      'version', 2,
      'defaultUserId', coalesce(
        (select value->>'defaultUserId' from public.aster_meta where key = 'state'),
        'usr_maya'
      ),
      'users', coalesce((select jsonb_agg(data order by key) from public.aster_users), '[]'::jsonb),
      'follows', coalesce((select jsonb_agg(data order by key) from public.aster_follows), '[]'::jsonb),
      'posts', coalesce((select jsonb_agg(data order by key) from public.aster_posts), '[]'::jsonb),
      'comments', coalesce((select jsonb_agg(data order by key) from public.aster_comments), '[]'::jsonb),
      'stories', coalesce((select jsonb_agg(data order by key) from public.aster_stories), '[]'::jsonb),
      'reels', coalesce((select jsonb_agg(data order by key) from public.aster_reels), '[]'::jsonb),
      'communities', coalesce((select jsonb_agg(data order by key) from public.aster_communities), '[]'::jsonb),
      'threads', coalesce((select jsonb_agg(data order by key) from public.aster_threads), '[]'::jsonb),
      'threadReplies', coalesce((select jsonb_agg(data order by key) from public.aster_thread_replies), '[]'::jsonb),
      'conversations', coalesce((select jsonb_agg(data order by key) from public.aster_conversations), '[]'::jsonb),
      'messages', coalesce((select jsonb_agg(data order by key) from public.aster_messages), '[]'::jsonb),
      'notifications', coalesce((select jsonb_agg(data order by key) from public.aster_notifications), '[]'::jsonb),
      'collections', coalesce((select jsonb_agg(data order by key) from public.aster_collections), '[]'::jsonb),
      'bookmarkEntries', coalesce((select jsonb_agg(data order by key) from public.aster_bookmark_entries), '[]'::jsonb),
      'trends', coalesce((select jsonb_agg(data order by key) from public.aster_trends), '[]'::jsonb),
      'pollVotes', coalesce((select jsonb_agg(data order by key) from public.aster_poll_votes), '[]'::jsonb),
      'reports', coalesce((select jsonb_agg(data order by key) from public.aster_reports), '[]'::jsonb)
    ),
    'revisions', jsonb_build_object(
      'users', coalesce((select jsonb_object_agg(key, revision) from public.aster_users), '{}'::jsonb),
      'follows', coalesce((select jsonb_object_agg(key, revision) from public.aster_follows), '{}'::jsonb),
      'posts', coalesce((select jsonb_object_agg(key, revision) from public.aster_posts), '{}'::jsonb),
      'comments', coalesce((select jsonb_object_agg(key, revision) from public.aster_comments), '{}'::jsonb),
      'stories', coalesce((select jsonb_object_agg(key, revision) from public.aster_stories), '{}'::jsonb),
      'reels', coalesce((select jsonb_object_agg(key, revision) from public.aster_reels), '{}'::jsonb),
      'communities', coalesce((select jsonb_object_agg(key, revision) from public.aster_communities), '{}'::jsonb),
      'threads', coalesce((select jsonb_object_agg(key, revision) from public.aster_threads), '{}'::jsonb),
      'threadReplies', coalesce((select jsonb_object_agg(key, revision) from public.aster_thread_replies), '{}'::jsonb),
      'conversations', coalesce((select jsonb_object_agg(key, revision) from public.aster_conversations), '{}'::jsonb),
      'messages', coalesce((select jsonb_object_agg(key, revision) from public.aster_messages), '{}'::jsonb),
      'notifications', coalesce((select jsonb_object_agg(key, revision) from public.aster_notifications), '{}'::jsonb),
      'collections', coalesce((select jsonb_object_agg(key, revision) from public.aster_collections), '{}'::jsonb),
      'bookmarkEntries', coalesce((select jsonb_object_agg(key, revision) from public.aster_bookmark_entries), '{}'::jsonb),
      'trends', coalesce((select jsonb_object_agg(key, revision) from public.aster_trends), '{}'::jsonb),
      'pollVotes', coalesce((select jsonb_object_agg(key, revision) from public.aster_poll_votes), '{}'::jsonb),
      'reports', coalesce((select jsonb_object_agg(key, revision) from public.aster_reports), '{}'::jsonb)
    )
  );
$$;

create or replace function public.aster_apply_changes(p_changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_table text;
  v_table_name text;
  v_key text;
  v_expected integer;
  v_rows integer;
  v_allowed text[] := array[
    'users', 'follows', 'posts', 'comments', 'stories', 'reels',
    'communities', 'threads', 'thread_replies', 'conversations',
    'messages', 'notifications', 'collections', 'bookmark_entries',
    'trends', 'poll_votes', 'reports'
  ];
begin
  for v_item in
    select value from jsonb_array_elements(coalesce(p_changes->'upserts', '[]'::jsonb))
  loop
    v_table := v_item->>'table';
    if not (v_table = any(v_allowed)) then
      raise exception 'aster_unknown_table';
    end if;
    v_table_name := format('public.%I', 'aster_' || v_table);
    v_key := v_item->>'key';
    v_expected := coalesce((v_item->>'expectedRevision')::integer, 0);

    if v_expected = 0 then
      execute format('insert into %s (key, data, revision) values ($1, $2, 1)', v_table_name)
        using v_key, v_item->'data';
    else
      execute format(
        'update %s set data = $2, revision = revision + 1, updated_at = now() where key = $1 and revision = $3',
        v_table_name
      ) using v_key, v_item->'data', v_expected;
      get diagnostics v_rows = row_count;
      if v_rows <> 1 then
        raise exception 'aster_conflict';
      end if;
    end if;
  end loop;

  for v_item in
    select value from jsonb_array_elements(coalesce(p_changes->'deletes', '[]'::jsonb))
  loop
    v_table := v_item->>'table';
    if not (v_table = any(v_allowed)) then
      raise exception 'aster_unknown_table';
    end if;
    v_table_name := format('public.%I', 'aster_' || v_table);
    v_key := v_item->>'key';
    v_expected := coalesce((v_item->>'expectedRevision')::integer, 0);

    execute format('delete from %s where key = $1 and revision = $2', v_table_name)
      using v_key, v_expected;
    get diagnostics v_rows = row_count;
    if v_rows <> 1 then
      raise exception 'aster_conflict';
    end if;
  end loop;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.aster_replace_all(p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  truncate table
    public.aster_users,
    public.aster_follows,
    public.aster_posts,
    public.aster_comments,
    public.aster_stories,
    public.aster_reels,
    public.aster_communities,
    public.aster_threads,
    public.aster_thread_replies,
    public.aster_conversations,
    public.aster_messages,
    public.aster_notifications,
    public.aster_collections,
    public.aster_bookmark_entries,
    public.aster_trends,
    public.aster_poll_votes,
    public.aster_reports;

  insert into public.aster_users (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'users', '[]'::jsonb));
  insert into public.aster_follows (key, data)
    select (value->>'followerId') || ':' || (value->>'followingId'), value
    from jsonb_array_elements(coalesce(p_data->'follows', '[]'::jsonb));
  insert into public.aster_posts (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'posts', '[]'::jsonb));
  insert into public.aster_comments (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'comments', '[]'::jsonb));
  insert into public.aster_stories (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'stories', '[]'::jsonb));
  insert into public.aster_reels (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'reels', '[]'::jsonb));
  insert into public.aster_communities (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'communities', '[]'::jsonb));
  insert into public.aster_threads (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'threads', '[]'::jsonb));
  insert into public.aster_thread_replies (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'threadReplies', '[]'::jsonb));
  insert into public.aster_conversations (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'conversations', '[]'::jsonb));
  insert into public.aster_messages (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'messages', '[]'::jsonb));
  insert into public.aster_notifications (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'notifications', '[]'::jsonb));
  insert into public.aster_collections (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'collections', '[]'::jsonb));
  insert into public.aster_bookmark_entries (key, data)
    select (value->>'userId') || ':' || (value->>'postId'), value
    from jsonb_array_elements(coalesce(p_data->'bookmarkEntries', '[]'::jsonb));
  insert into public.aster_trends (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'trends', '[]'::jsonb));
  insert into public.aster_poll_votes (key, data)
    select (value->>'userId') || ':' || (value->>'postId'), value
    from jsonb_array_elements(coalesce(p_data->'pollVotes', '[]'::jsonb));
  insert into public.aster_reports (key, data)
    select value->>'id', value from jsonb_array_elements(coalesce(p_data->'reports', '[]'::jsonb));

  insert into public.aster_meta (key, value)
  values ('state', jsonb_build_object('defaultUserId', coalesce(p_data->>'defaultUserId', 'usr_maya')))
  on conflict (key) do update set value = excluded.value;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.aster_profile_for_auth(p_auth_id uuid)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select u.data
  from public.aster_accounts a
  join public.aster_users u on u.key = a.profile_id
  where a.auth_user_id = p_auth_id
  limit 1;
$$;

create or replace function public.aster_link_account(
  p_auth_id uuid,
  p_profile_id text,
  p_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_data jsonb;
begin
  insert into public.aster_accounts (auth_user_id, profile_id, email)
  values (p_auth_id, p_profile_id, lower(p_email))
  on conflict (auth_user_id) do update
    set profile_id = excluded.profile_id,
        email = excluded.email;

  select data into v_data from public.aster_users where key = p_profile_id;
  return v_data;
end;
$$;

revoke all on function public.aster_state() from public, anon, authenticated;
revoke all on function public.aster_apply_changes(jsonb) from public, anon, authenticated;
revoke all on function public.aster_replace_all(jsonb) from public, anon, authenticated;
revoke all on function public.aster_profile_for_auth(uuid) from public, anon, authenticated;
revoke all on function public.aster_link_account(uuid, text, text) from public, anon, authenticated;

grant execute on function public.aster_state() to service_role;
grant execute on function public.aster_apply_changes(jsonb) to service_role;
grant execute on function public.aster_replace_all(jsonb) to service_role;
grant execute on function public.aster_profile_for_auth(uuid) to service_role;
grant execute on function public.aster_link_account(uuid, text, text) to service_role;

-- Public media bucket. Uploads happen through a server-only route using the
-- service role; the browser only receives the resulting public URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','image/avif','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
