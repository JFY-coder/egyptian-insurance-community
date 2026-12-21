-- Phase 2: Identity, Member Profiles, Preferences, Public Directory Projection, Roles, and Avatar Storage
-- Synchronized with remote Supabase project migration: phase2_member_profiles_and_rls

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('member', 'moderator', 'admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

revoke all on public.user_roles from public, anon;
grant select, insert, update, delete on public.user_roles to authenticated;

create or replace function private.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = required_role
  );
$$;

revoke all on function private.has_role(text) from public, anon;
grant execute on function private.has_role(text) to authenticated;

create policy "user_roles_select_own_or_admin"
  on public.user_roles
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (select private.has_role('admin'))
  );

create policy "user_roles_insert_admin_only"
  on public.user_roles
  for insert
  to authenticated
  with check ((select private.has_role('admin')));

create policy "user_roles_update_admin_only"
  on public.user_roles
  for update
  to authenticated
  using ((select private.has_role('admin')))
  with check ((select private.has_role('admin')));

create policy "user_roles_delete_admin_only"
  on public.user_roles
  for delete
  to authenticated
  using ((select private.has_role('admin')));

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 80),
  avatar_url text not null default '',
  bio text not null default '' check (char_length(bio) <= 600),
  city text not null default '' check (char_length(city) <= 80),
  member_type text not null default 'professional' check (
    member_type in ('professional', 'student', 'graduate', 'job_seeker', 'interested')
  ),
  job_title text not null default '' check (char_length(job_title) <= 120),
  company text not null default '' check (char_length(company) <= 120),
  insurance_specialty text not null default '' check (char_length(insurance_specialty) <= 80),
  years_of_experience smallint check (
    years_of_experience is null or (years_of_experience >= 0 and years_of_experience <= 60)
  ),
  certifications text[] not null default '{}'::text[],
  interests text[] not null default '{}'::text[],
  linkedin_url text not null default '' check (
    linkedin_url = '' or linkedin_url ~* '^https?://([a-z0-9-]+\.)?linkedin\.com/.*'
  ),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from public, anon;
grant select, insert, update on public.profiles to authenticated;

create policy "profiles_select_owner_or_staff"
  on public.profiles
  for select
  to authenticated
  using (
    (select auth.uid()) = id
    or (select private.has_role('moderator'))
    or (select private.has_role('admin'))
  );

create policy "profiles_insert_owner"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_owner"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_language text not null default 'ar' check (preferred_language in ('ar', 'en')),
  show_city boolean not null default true,
  show_professional_info boolean not null default true,
  show_company boolean not null default true,
  show_linkedin boolean not null default true,
  email_notifications boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

revoke all on public.user_preferences from public, anon;
grant select, insert, update on public.user_preferences to authenticated;

create policy "user_preferences_select_owner"
  on public.user_preferences
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_preferences_insert_owner"
  on public.user_preferences
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_preferences_update_owner"
  on public.user_preferences
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.public_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  display_name text not null,
  avatar_url text not null default '',
  bio text not null default '',
  city text not null default '',
  member_type text not null default 'professional',
  job_title text not null default '',
  company text not null default '',
  insurance_specialty text not null default '',
  years_of_experience smallint,
  certifications text[] not null default '{}'::text[],
  interests text[] not null default '{}'::text[],
  linkedin_url text not null default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists public_profiles_public_created_idx
  on public.public_profiles (is_public, created_at desc);

create index if not exists public_profiles_specialty_idx
  on public.public_profiles (insurance_specialty)
  where is_public = true and insurance_specialty <> '';

alter table public.public_profiles enable row level security;

revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

create policy "public_profiles_select_visible_or_owner"
  on public.public_profiles
  for select
  to anon, authenticated
  using (
    is_public = true
    or (select auth.uid()) = id
  );

create or replace function private.touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function private.touch_updated_at();

drop trigger if exists set_user_preferences_updated_at on public.user_preferences;
create trigger set_user_preferences_updated_at
  before update on public.user_preferences
  for each row
  execute function private.touch_updated_at();

create or replace function private.sync_public_profile_for_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles%rowtype;
  pref public.user_preferences%rowtype;
  v_show_city boolean;
  v_show_prof boolean;
  v_show_comp boolean;
  v_show_link boolean;
begin
  select * into p from public.profiles where id = target_user_id;
  if not found then
    delete from public.public_profiles where id = target_user_id;
    return;
  end if;

  select * into pref from public.user_preferences where user_id = target_user_id;
  v_show_city := coalesce(pref.show_city, true);
  v_show_prof := coalesce(pref.show_professional_info, true);
  v_show_comp := coalesce(pref.show_company, true);
  v_show_link := coalesce(pref.show_linkedin, true);

  insert into public.public_profiles (
    id, display_name, avatar_url, bio, city, member_type,
    job_title, company, insurance_specialty, years_of_experience,
    certifications, interests, linkedin_url, is_public, created_at, updated_at
  )
  values (
    p.id, p.display_name, p.avatar_url, p.bio,
    case when v_show_city then p.city else '' end,
    p.member_type,
    case when v_show_prof then p.job_title else '' end,
    case when v_show_prof and v_show_comp then p.company else '' end,
    case when v_show_prof then p.insurance_specialty else '' end,
    case when v_show_prof then p.years_of_experience else null end,
    case when v_show_prof then p.certifications else '{}'::text[] end,
    case when v_show_prof then p.interests else '{}'::text[] end,
    case when v_show_link then p.linkedin_url else '' end,
    p.is_public, p.created_at, p.updated_at
  )
  on conflict (id) do update set
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    bio = excluded.bio,
    city = excluded.city,
    member_type = excluded.member_type,
    job_title = excluded.job_title,
    company = excluded.company,
    insurance_specialty = excluded.insurance_specialty,
    years_of_experience = excluded.years_of_experience,
    certifications = excluded.certifications,
    interests = excluded.interests,
    linkedin_url = excluded.linkedin_url,
    is_public = excluded.is_public,
    updated_at = excluded.updated_at;
end;
$$;

revoke all on function private.sync_public_profile_for_user(uuid) from public, anon, authenticated;

create or replace function private.on_profile_or_preferences_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
begin
  if tg_table_name = 'profiles' then
    v_uid := coalesce(new.id, old.id);
  else
    v_uid := coalesce(new.user_id, old.user_id);
  end if;

  perform private.sync_public_profile_for_user(v_uid);
  return coalesce(new, old);
end;
$$;

revoke all on function private.on_profile_or_preferences_changed() from public, anon, authenticated;

drop trigger if exists sync_public_profile_on_profiles on public.profiles;
create trigger sync_public_profile_on_profiles
  after insert or update on public.profiles
  for each row
  execute function private.on_profile_or_preferences_changed();

drop trigger if exists sync_public_profile_on_preferences on public.user_preferences;
create trigger sync_public_profile_on_preferences
  after insert or update on public.user_preferences
  for each row
  execute function private.on_profile_or_preferences_changed();

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raw_name text;
  v_display_name text;
  v_specialty text;
begin
  v_raw_name := coalesce(
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(pg_catalog.split_part(coalesce(new.email, ''), '@', 1), ''),
    'عضو جديد'
  );

  if pg_catalog.char_length(v_raw_name) < 2 then
    v_display_name := v_raw_name || ' عضو';
  else
    v_display_name := pg_catalog.left(v_raw_name, 80);
  end if;

  v_specialty := pg_catalog.left(
    coalesce(new.raw_user_meta_data ->> 'insurance_specialty', ''),
    80
  );

  insert into public.profiles (id, display_name, insurance_specialty)
  values (new.id, v_display_name, v_specialty)
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'member')
  on conflict (user_id, role) do nothing;

  perform private.sync_public_profile_for_user(new.id);
  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_auth_user();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
