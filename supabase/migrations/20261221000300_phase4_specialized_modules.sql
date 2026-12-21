-- Phase 4: Specialized Modules (Volunteer Teams, Careers & Opportunities, Learning & Career Development)
-- Synchronized with remote Supabase project migration: phase4_specialized_modules

alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check
  check (role in ('member', 'contributor', 'moderator', 'admin'));

create or replace function private.can_publish_learning()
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
      and role in ('contributor', 'moderator', 'admin')
  );
$$;

revoke all on function private.can_publish_learning() from public, anon;
grant execute on function private.can_publish_learning() to authenticated;

-- 1. Volunteer Teams, Members & Projects
create table if not exists public.volunteer_teams (
  id bigint generated always as identity primary key,
  slug text not null unique check (char_length(trim(slug)) between 2 and 80),
  name_ar text not null check (char_length(trim(name_ar)) between 3 and 120),
  name_en text not null check (char_length(trim(name_en)) between 3 and 120),
  description_ar text not null check (char_length(trim(description_ar)) between 10 and 2000),
  description_en text not null default '',
  focus_area text not null default 'general',
  status text not null default 'open' check (status in ('open', 'active', 'paused')),
  leader_id uuid references public.public_profiles(id) on delete set null,
  members_count integer not null default 0 check (members_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists volunteer_teams_leader_id_idx on public.volunteer_teams (leader_id);

create table if not exists public.team_members (
  id bigint generated always as identity primary key,
  team_id bigint not null references public.volunteer_teams(id) on delete cascade,
  user_id uuid not null references public.public_profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'coordinator', 'leader')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  motivation text not null default '' check (char_length(motivation) <= 1000),
  reviewed_by uuid references public.public_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (team_id, user_id)
);

create index if not exists team_members_team_id_idx on public.team_members (team_id, status);
create index if not exists team_members_user_id_idx on public.team_members (user_id);
create index if not exists team_members_reviewed_by_idx on public.team_members (reviewed_by) where reviewed_by is not null;

create table if not exists public.team_projects (
  id bigint generated always as identity primary key,
  team_id bigint not null references public.volunteer_teams(id) on delete cascade,
  author_id uuid references public.public_profiles(id) on delete set null,
  title text not null check (char_length(trim(title)) between 4 and 180),
  description text not null check (char_length(trim(description)) between 10 and 4000),
  project_type text not null default 'initiative' check (project_type in ('initiative', 'announcement', 'event')),
  status text not null default 'active' check (status in ('active', 'upcoming', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists team_projects_team_id_idx on public.team_projects (team_id, created_at desc);
create index if not exists team_projects_author_id_idx on public.team_projects (author_id);

-- 2. Companies, Opportunities & Saved Opportunities
create table if not exists public.companies (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 2 and 140),
  company_type text not null default 'insurer' check (
    company_type in ('insurer', 'tpa', 'brokerage', 'reinsurer', 'regulator_institute', 'other')
  ),
  city text not null default '',
  website_url text not null default '',
  description text not null default '' check (char_length(description) <= 1500),
  is_verified boolean not null default false,
  created_by uuid references public.public_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id bigint generated always as identity primary key,
  company_id bigint references public.companies(id) on delete set null,
  company_name text not null check (char_length(trim(company_name)) between 2 and 140),
  company_type text not null default 'insurer' check (
    company_type in ('insurer', 'tpa', 'brokerage', 'reinsurer', 'regulator_institute', 'other')
  ),
  posted_by uuid references public.public_profiles(id) on delete set null,
  title text not null check (char_length(trim(title)) between 4 and 180),
  opportunity_type text not null default 'full_time' check (
    opportunity_type in ('full_time', 'part_time', 'internship', 'referral', 'contract')
  ),
  work_mode text not null default 'onsite' check (work_mode in ('onsite', 'hybrid', 'remote')),
  city text not null default 'القاهرة' check (char_length(city) <= 80),
  specialty text not null default '',
  experience_level text not null default 'mid_level' check (
    experience_level in ('student_intern', 'fresh_grad', 'mid_level', 'senior', 'manager')
  ),
  description text not null check (char_length(trim(description)) between 15 and 8000),
  requirements text not null default '' check (char_length(requirements) <= 5000),
  application_method text not null default 'email' check (application_method in ('email', 'url')),
  application_target text not null check (char_length(trim(application_target)) between 4 and 500),
  moderation_status text not null default 'pending_approval' check (
    moderation_status in ('pending_approval', 'approved', 'rejected')
  ),
  is_closed boolean not null default false,
  approved_by uuid references public.public_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_opportunities (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.public_profiles(id) on delete cascade,
  opportunity_id bigint not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

-- 3. Certifications, Courses & Learning Resources
create table if not exists public.certifications (
  id bigint generated always as identity primary key,
  code text not null unique check (char_length(trim(code)) between 2 and 40),
  title_ar text not null check (char_length(trim(title_ar)) between 3 and 160),
  title_en text not null check (char_length(trim(title_en)) between 3 and 160),
  issuing_body text not null check (char_length(trim(issuing_body)) between 2 and 140),
  specialty text not null default '',
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  overview_ar text not null check (char_length(trim(overview_ar)) between 10 and 3000),
  overview_en text not null default '',
  official_url text not null check (official_url ~* '^https?://.*'),
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) between 4 and 180),
  provider text not null check (char_length(trim(provider)) between 2 and 140),
  specialty text not null default '',
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  language text not null default 'ar' check (language in ('ar', 'en', 'bilingual')),
  duration_text text not null default '',
  is_free boolean not null default false,
  description text not null check (char_length(trim(description)) between 10 and 3000),
  external_url text not null check (external_url ~* '^https?://.*'),
  published_by uuid references public.public_profiles(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_resources (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) between 4 and 180),
  resource_type text not null default 'guide' check (
    resource_type in ('article', 'guide', 'video', 'regulation', 'tool')
  ),
  specialty text not null default '',
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  description text not null check (char_length(trim(description)) between 10 and 3000),
  external_url text not null check (external_url ~* '^https?://.*'),
  published_by uuid references public.public_profiles(id) on delete set null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
