-- ============================================================
-- Weekly Wander: database schema
-- Paste this whole file into Supabase → SQL Editor → Run.
-- Run it ONCE on a fresh project.
-- ============================================================

-- ---------- PROFILES (one per user) ----------
create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  username         text unique not null,
  display_name     text not null default '',
  city             text,                                  -- 'Pullman, WA' or 'Seattle, WA'
  interests_liked  text[] not null default '{}',
  interests_hidden text[] not null default '{}',
  life_stage       text[] not null default '{}',
  budget           text[] not null default '{}',          -- 'free', '$', '$$'
  who_with         text[] not null default '{}',          -- 'solo', 'friends', 'new_people'
  theme            text not null default 'forest',
  icon             text not null default '🥾',
  onboarded        boolean not null default false,
  created_at       timestamptz not null default now()
);

-- ---------- ACTIVITIES (seeded adventure list) ----------
create table public.activities (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text not null default '',
  size          text not null check (size in ('simple', 'medium', 'large')),
  category      text not null check (category in (
                  'outdoors', 'food', 'arts', 'fitness', 'music',
                  'learning', 'games', 'volunteering', 'wellness', 'social')),
  city          text,                                     -- null = at-home idea, shown in every city
  budget        text not null default 'free' check (budget in ('free', '$', '$$')),
  who_with      text[] not null default '{solo,friends}',
  is_featured   boolean not null default false,           -- fictional sponsor
  business_name text,
  address       text,
  emoji         text not null default '🧭',
  created_at    timestamptz not null default now()
);

-- ---------- SAVED LIST ----------
create table public.saved_activities (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  activity_id uuid not null references public.activities (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, activity_id)
);

-- ---------- THIS WEEK'S PICK (one per user per week) ----------
create table public.weekly_picks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  activity_id uuid not null references public.activities (id) on delete cascade,
  week_start  date not null,                              -- the Monday of that week
  status      text not null default 'picked' check (status in ('picked', 'completed')),
  created_at  timestamptz not null default now(),
  unique (user_id, activity_id, week_start)   -- many adventures per week, each once
);

-- ---------- ADVENTURE LOGS (one per user per week) ----------
create table public.logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  activity_id   uuid not null references public.activities (id) on delete cascade,
  week_start    date not null,
  journal       text not null default '',
  people_met    text[] not null default '{}',
  photo_preset  text,                                     -- demo-only preset image key
  points_earned int not null default 0,
  created_at    timestamptz not null default now(),
  unique (user_id, activity_id, week_start)   -- many adventures per week, each once
);

-- ---------- FRIENDS (one row = friends both ways) ----------
create table public.friendships (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  friend_id  uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

-- ---------- POP-UP EVENTS + RSVPs ----------
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  city        text not null,
  title       text not null,
  description text not null default '',
  location    text not null default '',
  starts_at   timestamptz not null,
  emoji       text not null default '🎉'
);

create table public.event_rsvps (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  event_id   uuid not null references public.events (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

-- ---------- REWARDS (milestones at 4, 12, 26, 52) ----------
create table public.rewards (
  id           uuid primary key default gen_random_uuid(),
  milestone    int not null check (milestone in (4, 12, 26, 52)),
  type         text not null check (type in ('theme', 'icon', 'badge', 'gift_card')),
  name         text not null,
  description  text not null default '',
  value        text,                                      -- e.g. theme key, icon emoji, '$10'
  sponsor_name text,                                      -- fictional sponsor for gift cards
  category     text                                       -- matches an interest, for gift cards
);

create table public.user_rewards (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  reward_id   uuid not null references public.rewards (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, reward_id)
);

-- ============================================================
-- Auto-create a profile when someone signs up
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'username', ''),
      split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)
    ),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Row Level Security: users can only change their own data
-- ============================================================
alter table public.profiles         enable row level security;
alter table public.activities       enable row level security;
alter table public.saved_activities enable row level security;
alter table public.weekly_picks     enable row level security;
alter table public.logs             enable row level security;
alter table public.friendships      enable row level security;
alter table public.events           enable row level security;
alter table public.event_rsvps      enable row level security;
alter table public.rewards          enable row level security;
alter table public.user_rewards     enable row level security;

-- Profiles: signed-in users can see profiles (to find friends); edit only your own
create policy "profiles readable" on public.profiles
  for select to authenticated using (true);
create policy "profiles update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Read-only shared lists
create policy "activities readable" on public.activities
  for select to authenticated using (true);
create policy "events readable" on public.events
  for select to authenticated using (true);
create policy "rewards readable" on public.rewards
  for select to authenticated using (true);

-- Saved list: only your own
create policy "saved own" on public.saved_activities
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Weekly picks: only your own
create policy "picks own" on public.weekly_picks
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Logs: everyone signed in can read (for the social feed); write only your own
create policy "logs readable" on public.logs
  for select to authenticated using (true);
create policy "logs insert own" on public.logs
  for insert to authenticated with check (user_id = auth.uid());
create policy "logs update own" on public.logs
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "logs delete own" on public.logs
  for delete to authenticated using (user_id = auth.uid());

-- Friendships: see ones you're part of; add/remove ones you created
create policy "friends readable" on public.friendships
  for select to authenticated using (user_id = auth.uid() or friend_id = auth.uid());
create policy "friends insert own" on public.friendships
  for insert to authenticated with check (user_id = auth.uid());
create policy "friends delete own" on public.friendships
  for delete to authenticated using (user_id = auth.uid() or friend_id = auth.uid());

-- RSVPs: everyone signed in can see (for counts); write only your own
create policy "rsvps readable" on public.event_rsvps
  for select to authenticated using (true);
create policy "rsvps insert own" on public.event_rsvps
  for insert to authenticated with check (user_id = auth.uid());
create policy "rsvps delete own" on public.event_rsvps
  for delete to authenticated using (user_id = auth.uid());

-- Unlocked rewards: only your own
create policy "user rewards own" on public.user_rewards
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Make sure signed-in users can reach these tables through the API
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
