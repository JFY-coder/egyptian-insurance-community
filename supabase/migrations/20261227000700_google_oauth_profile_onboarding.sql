-- Upgrade handle_new_auth_user() for Google OAuth full_name/name and avatar_url/picture onboarding
-- Synchronized with remote Supabase project migration: google_oauth_profile_onboarding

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
  v_avatar text;
begin
  v_raw_name := coalesce(
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'name'), ''),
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

  v_avatar := coalesce(
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'picture'), ''),
    ''
  );

  insert into public.profiles (id, display_name, avatar_url, insurance_specialty)
  values (new.id, v_display_name, v_avatar, v_specialty)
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
