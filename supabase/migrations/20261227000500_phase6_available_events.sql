-- Phase 6: Sixth Official Section — Available Events (الفعاليات المتاحة)
-- Synchronized with remote Supabase project migration: phase6_available_events

alter table public.notifications drop constraint if exists notifications_notification_type_check;
alter table public.notifications add constraint notifications_notification_type_check
  check (
    notification_type in (
      'comment_on_post',
      'reply_on_comment',
      'reaction_on_post',
      'team_application_reviewed',
      'opportunity_reviewed',
      'event_reviewed',
      'role_assigned',
      'system'
    )
  );

create table if not exists public.events (
  id bigint generated always as identity primary key,
  organizer_id uuid references public.public_profiles(id) on delete set null,
  organizer_name text not null check (char_length(trim(organizer_name)) between 2 and 140),
  title text not null check (char_length(trim(title)) between 4 and 180),
  description text not null check (char_length(trim(description)) between 15 and 6000),
  event_type text not null default 'webinar' check (
    event_type in ('conference', 'workshop', 'webinar', 'meetup', 'seminar')
  ),
  attendance_mode text not null default 'online' check (
    attendance_mode in ('in_person', 'online', 'hybrid')
  ),
  city text not null default 'القاهرة' check (char_length(city) <= 80),
  venue_or_platform text not null default '' check (char_length(venue_or_platform) <= 200),
  specialty text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  capacity integer check (capacity is null or (capacity >= 1 and capacity <= 50000)),
  is_free boolean not null default true,
  external_registration_url text not null default '' check (
    external_registration_url = '' or external_registration_url ~* '^https?://.*'
  ),
  attendees_count integer not null default 0 check (attendees_count >= 0),
  moderation_status text not null default 'pending_approval' check (
    moderation_status in ('pending_approval', 'approved', 'rejected')
  ),
  is_cancelled boolean not null default false,
  approved_by uuid references public.public_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table if not exists public.event_registrations (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  user_id uuid not null references public.public_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);
