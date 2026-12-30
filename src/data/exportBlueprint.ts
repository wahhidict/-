/**
 * Mithaq (ميثاق) Flutter + Supabase Export Blueprint
 * Exposed cleanly inside the Profile -> Developer / Export modal for copy & download.
 */

export const SUPABASE_SQL_SCHEMA = `-- ============================================================
-- Mithaq (ميثاق) — Supabase PostgreSQL Schema & RLS Policies
-- Ready to run in Supabase SQL Editor
-- ============================================================

create extension if not exists "pgcrypto";

-- Enums
create type public.gender_type as enum ('male', 'female');
create type public.marital_status_type as enum ('single', 'divorced', 'widowed');
create type public.education_level_type as enum ('high_school', 'diploma', 'bachelor', 'master', 'phd');
create type public.account_status_type as enum ('pending', 'verified', 'rejected', 'banned');
create type public.user_role_type as enum ('user', 'admin');
create type public.request_status_type as enum ('pending', 'accepted', 'rejected', 'cancelled');
create type public.report_status_type as enum ('open', 'dismissed', 'banned');

-- 1. Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role_type not null default 'user',
  full_name text not null,
  display_initials text not null,
  age int not null check (age between 18 and 80),
  gender public.gender_type not null,
  city text not null,
  profession text not null,
  marital_status public.marital_status_type not null default 'single',
  education public.education_level_type not null default 'bachelor',
  bio text not null,
  family_values text,
  marriage_timeline text,
  commitment_note text,
  avatar_path text, -- Private Supabase Storage path
  photo_blurred boolean not null default true,
  account_status public.account_status_type not null default 'pending',
  guardian_contact_ready boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Connection Requests (prevents unsolicited messaging)
create table public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  intro_message text not null check (char_length(intro_message) <= 400),
  status public.request_status_type not null default 'pending',
  created_at timestamptz not null default now(),
  unique (sender_id, receiver_id),
  check (sender_id <> receiver_id)
);

-- 3. Matches (auto-created ONLY when a request is accepted)
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  request_id uuid unique not null references public.connection_requests(id) on delete cascade,
  is_blocked boolean not null default false,
  blocked_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (user_a < user_b)
);

-- 4. Messages (strictly inside active matches)
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Moderation Reports (Admin Queue)
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid not null references public.profiles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete set null,
  reason text not null,
  message_snippet text,
  status public.report_status_type not null default 'open',
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- Helper: Is current user an Admin?
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Trigger: Accepting a request unlocks a match automatically
create or replace function public.handle_request_accepted()
returns trigger language plpgsql security definer as $$
declare
  u1 uuid := least(new.sender_id, new.receiver_id);
  u2 uuid := greatest(new.sender_id, new.receiver_id);
begin
  if new.status = 'accepted' and old.status = 'pending' then
    insert into public.matches (user_a, user_b, request_id)
    values (u1, u2, new.id)
    on conflict (request_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger on_request_accepted
  after update on public.connection_requests
  for each row execute function public.handle_request_accepted();

-- ============================================================
-- Row Level Security (RLS) Summary & Policies
-- ============================================================
alter table public.profiles enable row level security;
alter table public.connection_requests enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- Profiles: verified users see opposite gender verified profiles; admins see all
create policy "read_verified_opposite_or_self"
  on public.profiles for select using (
    auth.uid() = id
    or public.is_admin()
    or (
      account_status = 'verified'
      and gender <> (select gender from public.profiles where id = auth.uid())
    )
  );

create policy "update_own_profile_only"
  on public.profiles for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

create policy "admin_moderate_profiles"
  on public.profiles for update using (public.is_admin());

-- Requests: only sender/receiver or admin
create policy "requests_participants_read"
  on public.connection_requests for select using (
    auth.uid() in (sender_id, receiver_id) or public.is_admin()
  );

create policy "requests_sender_insert"
  on public.connection_requests for insert with check (auth.uid() = sender_id);

create policy "requests_receiver_respond"
  on public.connection_requests for update using (auth.uid() in (sender_id, receiver_id));

-- Matches: strictly participants
create policy "matches_participants_read"
  on public.matches for select using (
    auth.uid() in (user_a, user_b) or public.is_admin()
  );

create policy "matches_participants_block"
  on public.matches for update using (auth.uid() in (user_a, user_b));

-- Messages: strictly match participants and non-blocked matches
create policy "messages_read_in_match"
  on public.messages for select using (
    exists (
      select 1 from public.matches m
      where m.id = match_id and auth.uid() in (m.user_a, m.user_b)
    ) or public.is_admin()
  );

create policy "messages_insert_if_unblocked"
  on public.messages for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.matches m
      where m.id = match_id
        and auth.uid() in (m.user_a, m.user_b)
        and m.is_blocked = false
    )
  );

-- Reports: users can create; only admins read/resolve
create policy "reports_create"
  on public.reports for insert with check (auth.uid() = reporter_id);

create policy "reports_admin_only"
  on public.reports for all using (public.is_admin());

-- Realtime publication for live chat
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.connection_requests;
`;

export const ARCHITECTURE_MARKDOWN = `# ميثاق (Mithaq) — Flutter + Supabase Architecture Guide

## 1. Visual Design System
- **Primary Color (Emerald):** \`#0F5132\`
- **Deep Emerald:** \`#0A3A24\`
- **Accent Color (Champagne Gold):** \`#C5A059\`
- **Canvas Background:** \`#F8F9FA\`
- **Typography:** \`Cairo\` (Display/Headings) + \`Tajawal\` (Body)
- **Directionality:** Strict RTL (\`Locale('ar')\`)

## 2. Suggested Flutter Folder Structure (Clean Feature-First)
\`\`\`text
lib/
├── core/
│   ├── theme/mithaq_theme.dart
│   ├── constants/arabic_labels.dart
│   └── router/app_router.dart          # go_router with role guard
├── models/
│   ├── user_profile.dart               # freezed / json_serializable
│   ├── connection_request.dart
│   ├── chat_match.dart
│   ├── chat_message.dart
│   └── moderation_report.dart
├── repositories/
│   ├── auth_repository.dart            # Supabase Auth + OTP
│   ├── profiles_repository.dart        # Filtered queries + Storage blur
│   ├── requests_repository.dart        # Accept/Reject triggers match
│   ├── chat_repository.dart            # Supabase Realtime stream
│   └── admin_repository.dart           # Verification queue + Ban RPC
└── features/
    ├── onboarding/
    ├── discover/
    ├── requests/
    ├── chats/
    ├── profile/
    └── admin/
\`\`\`

## 3. Recommended Flutter Packages (\`pubspec.yaml\`)
- \`supabase_flutter\` — Auth, PostgREST, Realtime, Storage
- \`flutter_riverpod\` — State management & async caching
- \`go_router\` — Navigation with deep links & Admin guard
- \`google_fonts\` — Cairo & Tajawal fonts
- \`image_picker\` + \`flutter_image_compress\` — Respectful photo upload

## 4. Key Security & Privacy Controls (RLS)
1. **No unsolicited chat:** Messages insert policy checks \`matches.is_blocked = false\` and active match membership.
2. **Blurred photo privacy:** Store photos in a **private** Supabase Storage bucket; issue signed URLs only when \`photo_blurred = false\` or match accepted.
3. **Admin separation:** Role column cannot be self-updated via RLS; moderation actions run behind \`public.is_admin()\`.
4. **Guardian workflow:** Optional \`guardian_contact_ready\` flag signals readiness for formal family contact.

## 5. Prototype → Production Mapping
| Prototype File | Production Equivalent |
| :--- | :--- |
| \`src/types/models.ts\` | \`lib/models/*.dart\` |
| \`src/data/mockData.ts\` | Supabase Repositories + Edge Functions |
| \`DiscoverTab.tsx\` | \`features/discover/discover_screen.dart\` |
| \`RequestsTab.tsx\` | \`features/requests/requests_screen.dart\` |
| \`ChatsTab.tsx\` | \`features/chats/chat_room_screen.dart\` |
| \`ProfileTab.tsx\` | \`features/profile/profile_screen.dart\` |
| \`AdminDashboard.tsx\` | \`features/admin/admin_dashboard_screen.dart\` |
`;

export const ARCHITECTURE_JSON = JSON.stringify(
  {
    appName: 'Mithaq (ميثاق)',
    direction: 'rtl',
    locale: 'ar',
    theme: {
      primary: '#0F5132',
      primaryDeep: '#0A3A24',
      accent: '#C5A059',
      canvas: '#F8F9FA',
      surface: '#FFFFFF',
      fonts: ['Cairo', 'Tajawal'],
    },
    navigationTabs: [
      { id: 'discover', label: 'الاستكشاف', route: '/discover' },
      { id: 'requests', label: 'الطلبات', route: '/requests' },
      { id: 'chats', label: 'المحادثات', route: '/chats' },
      { id: 'profile', label: 'حسابي', route: '/profile' },
    ],
    adminModule: {
      route: '/admin',
      capabilities: ['stats_overview', 'verification_queue', 'reports_moderation', 'ban_user'],
    },
    supabaseTables: [
      { name: 'profiles', rls: 'Opposite-gender verified profiles or self/admin only' },
      { name: 'connection_requests', rls: 'Sender/receiver or admin only' },
      { name: 'matches', rls: 'Auto-created via trigger when request accepted' },
      { name: 'messages', rls: 'Participants only while match.is_blocked = false' },
      { name: 'reports', rls: 'Users insert, admins read/resolve/ban' },
    ],
    realtimeChannels: ['messages:match_id=eq.{id}', 'connection_requests:receiver_id=eq.{uid}'],
    storageBuckets: [{ name: 'profile_photos', public: false, signedUrlTtlSec: 3600 }],
    migrationSteps: [
      'Run SQL schema & RLS policies in Supabase SQL Editor',
      'Create private Storage bucket named profile_photos',
      'Generate Dart models from src/types/models.ts',
      'Replace mockData.ts calls with Supabase Riverpod repositories',
      'Enable Supabase Realtime on messages and connection_requests tables',
    ],
  },
  null,
  2
);
