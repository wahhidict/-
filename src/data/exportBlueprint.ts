/**
 * Mawadda (مَوَدَّة) Production Migration & Flutter Conversion Blueprint
 * Directly fixes: "permission denied for table profiles" with safe idempotent GRANTS + non-recursive RLS.
 */

export const SUPABASE_SQL_SCHEMA = `-- =====================================================================
-- Mawadda (مَوَدَّة) — Safe Idempotent Supabase Migration & RLS Fix
-- FIXES: "permission denied for table profiles"
-- Safe to run on existing databases (does NOT drop user data or tables)
-- =====================================================================

create extension if not exists "pgcrypto";

-- 0. Ensure schema & role privileges exist FIRST
--    ("permission denied for table profiles" usually happens when
--     table GRANTs are missing even before RLS policies are checked!)
grant usage on schema public to anon, authenticated, service_role;

-- 1. Core Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  full_name text not null default '',
  display_initials text not null default '',
  age int not null default 25 check (age between 18 and 80),
  gender text not null default 'male' check (gender in ('male', 'female')),
  city text not null default '',
  profession text not null default '',
  marital_status text not null default 'single' check (marital_status in ('single', 'divorced', 'widowed')),
  education text not null default 'bachelor' check (education in ('high_school', 'diploma', 'bachelor', 'master', 'phd')),
  bio text not null default '',
  marriage_timeline text not null default '',
  prompts jsonb not null default '[]'::jsonb,
  avatar_path text,
  photo_blurred boolean not null default true,
  account_status text not null default 'pending' check (account_status in ('pending', 'verified', 'rejected', 'banned')),
  sound_enabled boolean not null default true,
  read_receipts boolean not null default true,
  show_online_status boolean not null default true,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Non-recursive SECURITY DEFINER helpers (prevents RLS recursion!)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_user_gender()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select gender from public.profiles where id = auth.uid() limit 1;
$$;

create or replace function public.is_blocked_between(u1 uuid, u2 uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = u1 and blocked_id = u2)
       or (blocker_id = u2 and blocked_id = u1)
  );
$$;

-- 3. Auto-create profile row on Auth sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, gender, city)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'gender', 'male'),
    coalesce(new.raw_user_meta_data->>'city', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Likes, Favorites, Visits, Blocks, Matches, Messages, Notifications, Reports
create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  liker_id uuid not null references public.profiles(id) on delete cascade,
  liked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (liker_id, liked_id),
  check (liker_id <> liked_id)
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, target_id),
  check (user_id <> target_id)
);

create table if not exists public.profile_visits (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null references public.profiles(id) on delete cascade,
  visited_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (visitor_id <> visited_id)
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_a, user_b),
  check (user_a < user_b)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  client_msg_id uuid unique, -- Prevents duplicate sends on flaky networks!
  body text not null check (char_length(body) between 1 and 2000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  dedupe_key text not null,
  type text not null check (type in ('match', 'like', 'message', 'visit', 'system')),
  title text not null,
  body text not null,
  target_route text not null default '/',
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  message_snippet text,
  status text not null default 'open' check (status in ('open', 'dismissed', 'banned')),
  created_at timestamptz not null default now()
);

-- 5. Mutual Like -> Auto-Match + Deduplicated Notifications Trigger
create or replace function public.handle_mutual_like()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  u1 uuid := least(new.liker_id, new.liked_id);
  u2 uuid := greatest(new.liker_id, new.liked_id);
  has_reverse boolean;
begin
  select exists (
    select 1 from public.likes
    where liker_id = new.liked_id and liked_id = new.liker_id
  ) into has_reverse;

  if has_reverse and not public.is_blocked_between(new.liker_id, new.liked_id) then
    insert into public.matches (user_a, user_b) values (u1, u2)
    on conflict (user_a, user_b) do nothing;

    insert into public.notifications (user_id, dedupe_key, type, title, body, target_route)
    values
      (new.liker_id, 'match_' || new.liked_id, 'match', 'توافق متبادل!', 'يمكنكما بدء المحادثة الآن.', '/chats'),
      (new.liked_id, 'match_' || new.liker_id, 'match', 'توافق متبادل!', 'يمكنكما بدء المحادثة الآن.', '/chats')
    on conflict (user_id, dedupe_key) do nothing;
  else
    insert into public.notifications (user_id, dedupe_key, type, title, body, target_route)
    values (new.liked_id, 'like_' || new.liker_id, 'like', 'إعجاب جديد بملفك', 'أبدى مستخدم اهتماماً جاداً بملفك.', '/activity?tab=liked_me')
    on conflict (user_id, dedupe_key) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_like_created on public.likes;
create trigger on_like_created
  after insert on public.likes
  for each row execute function public.handle_mutual_like();

-- 6. Explicit Table GRANTS (THE FIX for "permission denied for table profiles")
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.likes to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, insert on public.profile_visits to authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant select on public.matches to authenticated;
grant select, insert, update on public.messages to authenticated;
grant select, update on public.notifications to authenticated;
grant insert on public.reports to authenticated;
grant select, update on public.reports to authenticated; -- filtered by RLS to admin only

-- 7. Row Level Security Policies (Safe, Clean, Non-Recursive)
alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.favorites enable row level security;
alter table public.profile_visits enable row level security;
alter table public.blocks enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles for select to authenticated using (
  id = auth.uid()
  or public.is_admin()
  or (
    account_status = 'verified'
    and gender <> public.current_user_gender()
    and not public.is_blocked_between(auth.uid(), id)
  )
);

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self" on public.profiles for insert to authenticated
  with check (id = auth.uid() and role = 'user');

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "likes_rw" on public.likes;
create policy "likes_rw" on public.likes for all to authenticated
  using (liker_id = auth.uid() or liked_id = auth.uid())
  with check (liker_id = auth.uid() and not public.is_blocked_between(auth.uid(), liked_id));

drop policy if exists "favorites_rw" on public.favorites;
create policy "favorites_rw" on public.favorites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "visits_rw" on public.profile_visits;
create policy "visits_rw" on public.profile_visits for select to authenticated
  using (visitor_id = auth.uid() or visited_id = auth.uid());
create policy "visits_insert" on public.profile_visits for insert to authenticated
  with check (visitor_id = auth.uid());

drop policy if exists "blocks_rw" on public.blocks;
create policy "blocks_rw" on public.blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

drop policy if exists "matches_read" on public.matches;
create policy "matches_read" on public.matches for select to authenticated
  using ((user_a = auth.uid() or user_b = auth.uid()) and not public.is_blocked_between(user_a, user_b));

drop policy if exists "messages_select" on public.messages;
create policy "messages_select" on public.messages for select to authenticated using (
  exists (
    select 1 from public.matches m
    where m.id = match_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
      and not public.is_blocked_between(m.user_a, m.user_b)
  )
);

drop policy if exists "messages_insert" on public.messages;
create policy "messages_insert" on public.messages for insert to authenticated with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.matches m
    where m.id = match_id
      and (m.user_a = auth.uid() or m.user_b = auth.uid())
      and not public.is_blocked_between(m.user_a, m.user_b)
  )
);

drop policy if exists "messages_mark_read" on public.messages;
create policy "messages_mark_read" on public.messages for update to authenticated using (
  sender_id <> auth.uid()
  and exists (
    select 1 from public.matches m
    where m.id = match_id and (m.user_a = auth.uid() or m.user_b = auth.uid())
  )
);

drop policy if exists "notifications_self" on public.notifications;
create policy "notifications_self" on public.notifications for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists "reports_admin_select" on public.reports;
create policy "reports_admin_select" on public.reports for select to authenticated
  using (public.is_admin());

drop policy if exists "reports_admin_update" on public.reports;
create policy "reports_admin_update" on public.reports for update to authenticated
  using (public.is_admin());

-- 8. Realtime Publication (idempotent)
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.matches;
exception when duplicate_object then null;
end $$;
`;

export const ARCHITECTURE_MARKDOWN = `# مَوَدَّة (Mawadda) — Flutter + Supabase Conversion Guide

## 1. Root Cause of \`permission denied for table profiles\`
PostgreSQL evaluates **table GRANTs** BEFORE RLS policies. When a migration recreates a table or disables default privileges, \`authenticated\` loses \`SELECT / INSERT / UPDATE\` access—producing \`permission denied for table profiles\`.
The SQL migration tab includes:
- \`grant usage on schema public to anon, authenticated, service_role;\`
- \`grant select, insert, update on public.profiles to authenticated;\`
- Non-recursive \`SECURITY DEFINER\` helpers (\`is_admin()\`, \`current_user_gender()\`, \`is_blocked_between()\`) so RLS never loops!

## 2. Design System Tokens
| Token | Light Mode | Dark Mode |
| :--- | :--- | :--- |
| Canvas | \`#F5F6F3\` | \`#0E1713\` |
| Surface | \`#FFFFFF\` | \`#15221C\` |
| Primary (Spruce) | \`#0F5132\` | \`#197349\` |
| Accent (Antique Gold) | \`#C6A15B\` | \`#E2C68A\` |
| Display Font (AR) | \`Cairo\` | \`Cairo\` |
| Display Font (EN) | \`Plus Jakarta Sans\` | \`Plus Jakarta Sans\` |

## 3. Feature-First Flutter Folder Structure
\`\`\`text
lib/
├── core/
│   ├── theme/mawadda_theme.dart        # ThemeData.light() & dark()
│   ├── l10n/app_ar.arb & app_en.arb    # Full RTL/LTR localization
│   ├── audio/chat_sound_service.dart   # audioplayers + mute pref
│   └── router/app_router.dart          # go_router + notification deep links
├── data/
│   ├── repositories/
│   │   ├── profiles_repository.dart
│   │   ├── discovery_repository.dart   # Search + Filters + Likes + Favorites
│   │   ├── visits_repository.dart
│   │   ├── chat_repository.dart        # Realtime + client_msg_id dedupe
│   │   ├── blocks_repository.dart
│   │   ├── notifications_repository.dart
│   │   └── admin_repository.dart
└── features/
    ├── auth/
    ├── discover/
    ├── activity/                       # Liked Me / Matches / Saved / Visits
    ├── chats/                          # Smart auto-scroll + Read receipts
    ├── notifications/
    ├── profile/                        # Prompts + Privacy + Blocked Users
    └── admin/
\`\`\`

## 4. Recommended Flutter Packages
- \`supabase_flutter\` — Auth, PostgREST, Realtime, Storage
- \`flutter_riverpod\` — AsyncNotifier state management
- \`go_router\` — Role guards & deep linking from notifications
- \`audioplayers\` — Subtle send/receive chat tones with mute switch
- \`flutter_local_notifications\` + \`firebase_messaging\` — Android system notifications
- \`cached_network_image\` — Fast smooth portrait caching
- \`google_fonts\` — \`Cairo\`, \`Tajawal\`, \`Plus Jakarta Sans\`
- \`flutter_localizations\` — Native RTL/LTR Arabic & English support
`;

export const ARCHITECTURE_JSON = JSON.stringify(
  {
    brand: 'Mawadda | مَوَدَّة',
    repoTarget: 'wahhidict/zawaj-app',
    branch: 'feat/mawadda-premium-experience',
    localization: ['ar (RTL)', 'en (LTR)'],
    themes: ['light', 'dark'],
    navigation: ['discover', 'activity', 'chats', 'notifications', 'profile'],
    activitySegments: ['liked_me', 'matches', 'favorites', 'visits'],
    chatCapabilities: [
      'supabase_realtime',
      'client_msg_id_deduplication',
      'smart_auto_scroll_with_new_msg_pill',
      'read_receipts_and_unread_counts',
      'original_send_receive_chimes_with_mute',
      'block_and_report_with_zero_technical_leak',
    ],
    criticalFixes: [
      'GRANT USAGE ON SCHEMA public & explicit table GRANTS for permission denied for table profiles',
      'Non-recursive SECURITY DEFINER helpers for RLS policies',
      'Unique (user_id, dedupe_key) on notifications to eliminate duplicate alerts',
      'Unique client_msg_id on messages to eliminate duplicate sends',
    ],
  },
  null,
  2
);
