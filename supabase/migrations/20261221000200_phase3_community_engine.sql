-- Phase 3: Community Engine (Categories, Shared Posts, Threaded Comments, Reactions, Reports, Moderation & Counters)
-- Synchronized with remote Supabase project migration: phase3_community_engine

create or replace function private.is_staff()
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
      and role in ('moderator', 'admin')
  );
$$;

revoke all on function private.is_staff() from public, anon;
grant execute on function private.is_staff() to authenticated;

create or replace function private.is_verified_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where id = (select auth.uid())
      and email_confirmed_at is not null
  );
$$;

revoke all on function private.is_verified_member() from public, anon;
grant execute on function private.is_verified_member() to authenticated;

create or replace function private.sync_public_profile_for_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles%rowtype;
  pref public.user_preferences%rowtype;
  v_pub boolean;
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
  v_pub := coalesce(p.is_public, true);
  v_show_city := v_pub and coalesce(pref.show_city, true);
  v_show_prof := v_pub and coalesce(pref.show_professional_info, true);
  v_show_comp := v_pub and coalesce(pref.show_company, true);
  v_show_link := v_pub and coalesce(pref.show_linkedin, true);

  insert into public.public_profiles (
    id, display_name, avatar_url, bio, city, member_type,
    job_title, company, insurance_specialty, years_of_experience,
    certifications, interests, linkedin_url, is_public, created_at, updated_at
  )
  values (
    p.id,
    p.display_name,
    p.avatar_url,
    case when v_pub then p.bio else '' end,
    case when v_show_city then p.city else '' end,
    p.member_type,
    case when v_show_prof then p.job_title else '' end,
    case when v_show_prof and v_show_comp then p.company else '' end,
    case when v_show_prof then p.insurance_specialty else '' end,
    case when v_show_prof then p.years_of_experience else null end,
    case when v_show_prof then p.certifications else '{}'::text[] end,
    case when v_show_prof then p.interests else '{}'::text[] end,
    case when v_show_link then p.linkedin_url else '' end,
    v_pub,
    p.created_at,
    p.updated_at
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

drop policy if exists "public_profiles_select_visible_or_owner" on public.public_profiles;
create policy "public_profiles_select_all_sanitized"
  on public.public_profiles
  for select
  to anon, authenticated
  using (true);

create table if not exists public.categories (
  id bigint generated always as identity primary key,
  section_slug text not null check (section_slug in ('general-discussion', 'insurance-discussion')),
  slug text not null unique check (char_length(trim(slug)) between 2 and 80),
  name_ar text not null check (char_length(trim(name_ar)) between 2 and 100),
  name_en text not null check (char_length(trim(name_en)) between 2 and 100),
  description_ar text not null default '',
  description_en text not null default '',
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists categories_section_sort_idx
  on public.categories (section_slug, sort_order);

alter table public.categories enable row level security;

revoke all on public.categories from public, anon, authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

create policy "categories_select_anon"
  on public.categories for select to anon using (is_active = true);

create policy "categories_select_authenticated"
  on public.categories for select to authenticated using (is_active = true or (select private.is_staff()));

create policy "categories_insert_admin"
  on public.categories for insert to authenticated with check ((select private.has_role('admin')));

create policy "categories_update_admin"
  on public.categories for update to authenticated
  using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));

create policy "categories_delete_admin"
  on public.categories for delete to authenticated using ((select private.has_role('admin')));

insert into public.categories (section_slug, slug, name_ar, name_en, description_ar, description_en, sort_order)
values
  ('general-discussion', 'introductions', 'تعارف الأعضاء الجدد', 'Member Introductions', 'رحّب بالأعضاء الجدد وعرّف بنفسك للمجتمع', 'Introduce yourself and welcome newcomers', 1),
  ('general-discussion', 'networking', 'التواصل والعلاقات المهنية', 'Professional Networking', 'بناء العلاقات المهنية وتبادل الخبرات العامة', 'Community networking and broad conversations', 2),
  ('general-discussion', 'general-qa', 'أسئلة واستفسارات عامة', 'General Questions & Advice', 'استفسارات عامة وتوجيه للمنضمين والمهتمين بالقطاع', 'Open Q&A and career orientation discussions', 3),
  ('general-discussion', 'work-life', 'الحياة المهنية في قطاع التأمين', 'Life in Insurance', 'تجارب العمل اليومية وثقافة بيئة العمل في القطاع', 'Workplace culture and daily experiences in insurance', 4),
  ('insurance-discussion', 'medical-insurance', 'التأمين الطبي', 'Medical Insurance', 'وثائق وبرامج التأمين الطبي الفردي والجماعي في مصر', 'Individual and group medical insurance programs', 1),
  ('insurance-discussion', 'claims-adjudication', 'إدارة وتسوية المطالبات', 'Claims Management & Adjudication', 'مراجعة وتسوية المطالبات الطبية والعامة ومعايير الصرف', 'Claims processing, auditing, and settlement practices', 2),
  ('insurance-discussion', 'pre-auth-ur', 'الموافقات المسبقة ومراجعة الاستخدام', 'Pre-Authorization & Utilization Review', 'بروتوكولات الموافقات الطبية وإدارة التكلفة في شركات الـ TPA', 'Pre-authorization protocols and TPA utilization management', 3),
  ('insurance-discussion', 'underwriting', 'الاكتتاب الطبي والفني', 'Medical & Technical Underwriting', 'تسعير المخاطر ومعايير القبول والاكتتاب التأميني', 'Risk assessment, pricing, and underwriting standards', 4),
  ('insurance-discussion', 'policy-wording', 'صياغة الوثائق والتغطيات', 'Policy Wording & Coverage', 'الشروط والاستثناءات وتفسير بنود الوثائق التأمينية', 'Policy terms, conditions, exclusions, and endorsements', 5),
  ('insurance-discussion', 'provider-networks', 'الشبكات الطبية ومقدمو الخدمة', 'Provider Networks', 'التعاقدات الطبية وإدارة العلاقة مع المستشفيات والمراكز', 'Healthcare provider contracting and network operations', 6),
  ('insurance-discussion', 'life-general', 'تأمينات الحياة والتأمينات العامة', 'Life & General Insurance', 'تأمينات الحياة والممتلكات والسيارات والهندسي والبحري', 'Life, property, motor, marine, and engineering lines', 7),
  ('insurance-discussion', 'regulatory-market', 'التشريعات ومستجدات السوق', 'Regulatory & Market Developments', 'قانون التأمين الموحد وقرارات الهيئة العامة للرقابة المالية', 'Unified Insurance Law, FRA regulations, and market trends', 8)
on conflict (slug) do nothing;

create table if not exists public.posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.public_profiles(id) on delete cascade,
  section_slug text not null check (section_slug in ('general-discussion', 'insurance-discussion')),
  category_id bigint not null references public.categories(id) on delete restrict,
  title text not null check (char_length(trim(title)) between 5 and 200),
  content text not null check (char_length(trim(content)) between 10 and 15000),
  status text not null default 'published' check (status in ('published', 'hidden')),
  is_pinned boolean not null default false,
  comments_count integer not null default 0 check (comments_count >= 0),
  reactions_count integer not null default 0 check (reactions_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_author_id_idx on public.posts (author_id);
create index if not exists posts_category_id_idx on public.posts (category_id);
create index if not exists posts_feed_idx on public.posts (section_slug, status, is_pinned desc, created_at desc);

alter table public.posts enable row level security;

revoke all on public.posts from public, anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;

create policy "posts_select_anon" on public.posts for select to anon using (status = 'published');
create policy "posts_select_authenticated" on public.posts for select to authenticated
  using (status = 'published' or author_id = (select auth.uid()) or (select private.is_staff()));
create policy "posts_insert_verified" on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()) and status = 'published' and is_pinned = false and (select private.is_verified_member()));
create policy "posts_update_owner_or_staff" on public.posts for update to authenticated
  using ((author_id = (select auth.uid()) and (select private.is_verified_member())) or (select private.is_staff()))
  with check ((author_id = (select auth.uid()) and (select private.is_verified_member())) or (select private.is_staff()));
create policy "posts_delete_owner_or_staff" on public.posts for delete to authenticated
  using ((author_id = (select auth.uid()) and (select private.is_verified_member())) or (select private.is_staff()));

create or replace function private.guard_post_write()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_cat_section text;
  v_is_staff boolean;
begin
  select section_slug into v_cat_section from public.categories where id = new.category_id and is_active = true;
  if v_cat_section is null or v_cat_section <> new.section_slug then
    raise exception 'Selected category does not belong to section %', new.section_slug;
  end if;
  if tg_op = 'INSERT' then
    new.comments_count := 0;
    new.reactions_count := 0;
    return new;
  end if;
  if pg_catalog.pg_trigger_depth() = 1 then
    new.author_id := old.author_id;
    new.created_at := old.created_at;
    new.comments_count := old.comments_count;
    new.reactions_count := old.reactions_count;
    if (select auth.uid()) is not null and not private.is_staff() then
      if old.status = 'hidden' then raise exception 'Cannot edit a moderated post'; end if;
      new.status := old.status;
      new.is_pinned := old.is_pinned;
      new.section_slug := old.section_slug;
    end if;
  end if;
  if new.title is distinct from old.title or new.content is distinct from old.content
     or new.category_id is distinct from old.category_id or new.status is distinct from old.status
     or new.is_pinned is distinct from old.is_pinned then
    new.updated_at := pg_catalog.now();
  end if;
  return new;
end;
$$;

revoke all on function private.guard_post_write() from public, anon, authenticated;
drop trigger if exists guard_posts_before_write on public.posts;
create trigger guard_posts_before_write before insert or update on public.posts for each row execute function private.guard_post_write();

create table if not exists public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.public_profiles(id) on delete cascade,
  parent_id bigint references public.comments(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 2 and 4000),
  status text not null default 'published' check (status in ('published', 'hidden')),
  reactions_count integer not null default 0 check (reactions_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comments_post_created_idx on public.comments (post_id, created_at asc);
create index if not exists comments_author_id_idx on public.comments (author_id);
create index if not exists comments_parent_id_idx on public.comments (parent_id);

alter table public.comments enable row level security;
revoke all on public.comments from public, anon, authenticated;
grant select on public.comments to anon, authenticated;
grant insert, update, delete on public.comments to authenticated;

create policy "comments_select_anon" on public.comments for select to anon
  using (status = 'published' and exists (select 1 from public.posts p where p.id = post_id and p.status = 'published'));
create policy "comments_select_authenticated" on public.comments for select to authenticated
  using ((status = 'published' and exists (select 1 from public.posts p where p.id = post_id and p.status = 'published'))
    or author_id = (select auth.uid()) or (select private.is_staff()));
create policy "comments_insert_verified" on public.comments for insert to authenticated
  with check (author_id = (select auth.uid()) and status = 'published' and (select private.is_verified_member())
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'published'));
create policy "comments_update_owner_or_staff" on public.comments for update to authenticated
  using ((author_id = (select auth.uid()) and (select private.is_verified_member())) or (select private.is_staff()))
  with check ((author_id = (select auth.uid()) and (select private.is_verified_member())) or (select private.is_staff()));
create policy "comments_delete_owner_or_staff" on public.comments for delete to authenticated
  using ((author_id = (select auth.uid()) and (select private.is_verified_member())) or (select private.is_staff()));

create or replace function private.guard_comment_write()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_parent_post_id bigint;
begin
  if new.parent_id is not null then
    select post_id into v_parent_post_id from public.comments where id = new.parent_id;
    if v_parent_post_id is null or v_parent_post_id <> new.post_id then
      raise exception 'Parent comment does not belong to this post';
    end if;
  end if;
  if tg_op = 'INSERT' then new.reactions_count := 0; return new; end if;
  if pg_catalog.pg_trigger_depth() = 1 then
    new.post_id := old.post_id;
    new.author_id := old.author_id;
    new.parent_id := old.parent_id;
    new.created_at := old.created_at;
    new.reactions_count := old.reactions_count;
    if (select auth.uid()) is not null and not private.is_staff() then
      if old.status = 'hidden' then raise exception 'Cannot edit a moderated comment'; end if;
      new.status := old.status;
    end if;
  end if;
  if new.content is distinct from old.content or new.status is distinct from old.status then
    new.updated_at := pg_catalog.now();
  end if;
  return new;
end;
$$;

revoke all on function private.guard_comment_write() from public, anon, authenticated;
drop trigger if exists guard_comments_before_write on public.comments;
create trigger guard_comments_before_write before insert or update on public.comments for each row execute function private.guard_comment_write();

create or replace function private.recalc_post_comments_count()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_post_id bigint;
begin
  v_post_id := coalesce(new.post_id, old.post_id);
  update public.posts
  set comments_count = (select count(*)::integer from public.comments c where c.post_id = v_post_id and c.status = 'published')
  where id = v_post_id;
  return coalesce(new, old);
end;
$$;

revoke all on function private.recalc_post_comments_count() from public, anon, authenticated;
drop trigger if exists sync_post_comments_count on public.comments;
create trigger sync_post_comments_count after insert or update of status or delete on public.comments for each row execute function private.recalc_post_comments_count();

create table if not exists public.reactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.public_profiles(id) on delete cascade,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  reaction_type text not null default 'like' check (reaction_type in ('like', 'insightful')),
  created_at timestamptz not null default now(),
  check ((post_id is not null and comment_id is null) or (post_id is null and comment_id is not null))
);

create unique index if not exists reactions_user_post_type_uidx on public.reactions (user_id, post_id, reaction_type) where post_id is not null;
create unique index if not exists reactions_user_comment_type_uidx on public.reactions (user_id, comment_id, reaction_type) where comment_id is not null;
create index if not exists reactions_post_id_idx on public.reactions (post_id) where post_id is not null;
create index if not exists reactions_comment_id_idx on public.reactions (comment_id) where comment_id is not null;

alter table public.reactions enable row level security;
revoke all on public.reactions from public, anon, authenticated;
grant select on public.reactions to anon, authenticated;
grant insert, delete on public.reactions to authenticated;

create policy "reactions_select_all" on public.reactions for select to anon, authenticated using (true);
create policy "reactions_insert_verified" on public.reactions for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_verified_member()));
create policy "reactions_delete_owner" on public.reactions for delete to authenticated
  using (user_id = (select auth.uid()) and (select private.is_verified_member()));

create or replace function private.recalc_target_reactions_count()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_post_id bigint;
  v_comment_id bigint;
begin
  v_post_id := coalesce(new.post_id, old.post_id);
  v_comment_id := coalesce(new.comment_id, old.comment_id);
  if v_post_id is not null then
    update public.posts set reactions_count = (select count(*)::integer from public.reactions r where r.post_id = v_post_id) where id = v_post_id;
  elsif v_comment_id is not null then
    update public.comments set reactions_count = (select count(*)::integer from public.reactions r where r.comment_id = v_comment_id) where id = v_comment_id;
  end if;
  return coalesce(new, old);
end;
$$;

revoke all on function private.recalc_target_reactions_count() from public, anon, authenticated;
drop trigger if exists sync_reactions_count on public.reactions;
create trigger sync_reactions_count after insert or delete on public.reactions for each row execute function private.recalc_target_reactions_count();

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.public_profiles(id) on delete cascade,
  post_id bigint references public.posts(id) on delete cascade,
  comment_id bigint references public.comments(id) on delete cascade,
  reason text not null check (reason in ('spam', 'harassment', 'misinformation', 'off_topic', 'confidential_data', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  reviewed_by uuid references public.public_profiles(id) on delete set null,
  resolution_note text not null default '' check (char_length(resolution_note) <= 1000),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  check ((post_id is not null and comment_id is null) or (post_id is null and comment_id is not null))
);

create index if not exists reports_reporter_id_idx on public.reports (reporter_id);
create index if not exists reports_post_id_idx on public.reports (post_id) where post_id is not null;
create index if not exists reports_comment_id_idx on public.reports (comment_id) where comment_id is not null;
create index if not exists reports_reviewed_by_idx on public.reports (reviewed_by) where reviewed_by is not null;
create index if not exists reports_status_created_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;
revoke all on public.reports from public, anon, authenticated;
grant select, insert, update, delete on public.reports to authenticated;

create policy "reports_select_reporter_or_staff" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select private.is_staff()));
create policy "reports_insert_verified" on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and (select private.is_verified_member()));
create policy "reports_update_staff" on public.reports for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "reports_delete_admin" on public.reports for delete to authenticated
  using ((select private.has_role('admin')));
