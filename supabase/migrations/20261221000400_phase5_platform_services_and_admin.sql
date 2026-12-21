-- Phase 5: Platform Services (Notifications, Official Announcements, Immutable Audit Logs) & Admin Helpers
-- Synchronized with remote Supabase project migration: phase5_platform_services_and_admin

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.public_profiles(id) on delete cascade,
  actor_id uuid references public.public_profiles(id) on delete set null,
  notification_type text not null check (
    notification_type in (
      'comment_on_post',
      'reply_on_comment',
      'reaction_on_post',
      'team_application_reviewed',
      'opportunity_reviewed',
      'role_assigned',
      'system'
    )
  ),
  title_ar text not null check (char_length(trim(title_ar)) between 2 and 180),
  title_en text not null check (char_length(trim(title_en)) between 2 and 180),
  body_ar text not null default '' check (char_length(body_ar) <= 500),
  body_en text not null default '' check (char_length(body_en) <= 500),
  target_path text not null default '/' check (char_length(target_path) <= 255),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_unread_created_idx
  on public.notifications (user_id, is_read, created_at desc);
create index if not exists notifications_actor_id_idx
  on public.notifications (actor_id) where actor_id is not null;

create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  author_id uuid references public.public_profiles(id) on delete set null,
  title_ar text not null check (char_length(trim(title_ar)) between 3 and 180),
  title_en text not null default '' check (char_length(title_en) <= 180),
  body_ar text not null check (char_length(trim(body_ar)) between 5 and 1000),
  body_en text not null default '' check (char_length(body_en) <= 1000),
  announcement_type text not null default 'info' check (
    announcement_type in ('info', 'important', 'celebration')
  ),
  action_url text not null default '' check (char_length(action_url) <= 255),
  action_label_ar text not null default '' check (char_length(action_label_ar) <= 60),
  action_label_en text not null default '' check (char_length(action_label_en) <= 60),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.public_profiles(id) on delete set null,
  action text not null check (char_length(trim(action)) between 2 and 80),
  entity_type text not null check (char_length(trim(entity_type)) between 2 and 60),
  entity_id text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
