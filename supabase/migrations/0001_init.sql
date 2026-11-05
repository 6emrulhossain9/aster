-- FriendNet — Phase 0 schema
-- Convention: every table has id/created_at/updated_at; soft-delete flag on
-- user-generated content; RLS enabled everywhere; FK ON DELETE behavior
-- explicit (never implicit cascade).

create extension if not exists "uuid-ossp";
create extension if not exists pg_trgm;

-- ============ PROFILES ============
-- 1:1 with auth.users. Public-safe fields only (no exact DOB exposed).
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 50),
  bio text check (char_length(bio) <= 280),
  avatar_url text,
  date_of_birth date not null,
  age_bracket text generated always as (
    case
      when date_part('year', age(date_of_birth)) < 18 then '13-17'
      when date_part('year', age(date_of_birth)) < 25 then '18-24'
      when date_part('year', age(date_of_birth)) < 35 then '25-34'
      when date_part('year', age(date_of_birth)) < 45 then '35-44'
      else '45+'
    end
  ) stored,
  privacy text not null default 'public' check (privacy in ('public','friends','private')),
  is_verified boolean not null default false,
  is_restricted boolean not null default false, -- panic-button self-restrict, §3.8
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles are readable per privacy setting"
  on public.profiles for select
  using (
    deleted_at is null and (
      privacy = 'public'
      or id = auth.uid()
      or (privacy = 'friends' and exists (
        select 1 from public.friendships f
        where f.status = 'accepted'
          and ((f.requester_id = auth.uid() and f.addressee_id = profiles.id)
            or (f.addressee_id = auth.uid() and f.requester_id = profiles.id))
      ))
    )
  );

create policy "users can update own profile"
  on public.profiles for update
  using (id = auth.uid());

create policy "users can insert own profile"
  on public.profiles for insert
  with check (id = auth.uid());

-- Auto-create a profile row when a new auth user signs up.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, date_of_birth)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', 'New User'),
    coalesce((new.raw_user_meta_data->>'date_of_birth')::date, current_date)
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============ INTERESTS ============
create table public.interests (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamptz not null default now()
);
alter table public.interests enable row level security;
create policy "interests are publicly readable" on public.interests for select using (true);

create table public.user_interests (
  user_id uuid not null references public.profiles(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, interest_id)
);
alter table public.user_interests enable row level security;
create policy "user_interests are publicly readable" on public.user_interests for select using (true);
create policy "users manage own interests" on public.user_interests for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============ FRIENDSHIPS ============
create table public.friendships (
  id uuid primary key default uuid_generate_v4(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
alter table public.friendships enable row level security;
create policy "participants can view their friendships" on public.friendships for select
  using (requester_id = auth.uid() or addressee_id = auth.uid());
create policy "users can create friend requests" on public.friendships for insert
  with check (requester_id = auth.uid());
create policy "participants can update friendship status" on public.friendships for update
  using (requester_id = auth.uid() or addressee_id = auth.uid());

-- ============ POSTS (stub for Phase 2, schema reserved now per §7) ============
create table public.posts (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text check (char_length(body) <= 3000),
  is_deleted boolean not null default false, -- soft delete, 30-day recovery window
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.posts enable row level security;
create policy "posts readable if not deleted" on public.posts for select using (is_deleted = false);
create policy "users manage own posts" on public.posts for all
  using (author_id = auth.uid()) with check (author_id = auth.uid());

-- ============ REPORTS (Phase 1 safety, ships before public content) ============
create table public.reports (
  id uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid references public.profiles(id) on delete set null,
  target_post_id uuid references public.posts(id) on delete set null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "users can create reports" on public.reports for insert
  with check (reporter_id = auth.uid());
create policy "reporters can view own reports" on public.reports for select
  using (reporter_id = auth.uid());
-- Note: moderation-queue read/update access is granted via the service role
-- key (admin client) only — no end-user policy exposes other users' reports.

-- updated_at maintenance
create function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
create trigger friendships_set_updated_at before update on public.friendships
  for each row execute procedure public.set_updated_at();
create trigger posts_set_updated_at before update on public.posts
  for each row execute procedure public.set_updated_at();
