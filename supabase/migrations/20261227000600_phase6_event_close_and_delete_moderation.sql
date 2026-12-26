-- Phase 6.1: Event Close & Delete Moderation Controls and Audit Logging
-- Synchronized with remote Supabase project migration: phase6_event_close_and_delete_moderation

alter table public.events
  add column if not exists is_closed boolean not null default false;
