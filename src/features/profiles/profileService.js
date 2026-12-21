import { isSupabaseConfigured, supabase } from '../../services/supabase';

const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export const DEFAULT_PREFERENCES = {
  preferred_language: 'ar',
  show_city: true,
  show_professional_info: true,
  show_company: true,
  show_linkedin: true,
  email_notifications: true,
};

/**
 * Fetches the authenticated user's full private profile, privacy preferences, and assigned roles.
 */
export async function fetchMyAccountBundle(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { profile: null, preferences: DEFAULT_PREFERENCES, roles: ['member'], error: null };
  }

  const [profileRes, prefRes, rolesRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('user_roles').select('role').eq('user_id', userId),
  ]);

  if (profileRes.error) {
    return {
      profile: null,
      preferences: DEFAULT_PREFERENCES,
      roles: ['member'],
      error: profileRes.error,
    };
  }

  const roles =
    rolesRes.data && rolesRes.data.length > 0
      ? rolesRes.data.map((r) => r.role)
      : ['member'];

  return {
    profile: profileRes.data,
    preferences: prefRes.data ? { ...DEFAULT_PREFERENCES, ...prefRes.data } : DEFAULT_PREFERENCES,
    roles,
    error: prefRes.error || rolesRes.error || null,
  };
}

/**
 * Saves updates to both public.profiles and public.user_preferences.
 * Database triggers automatically project sanitized visible fields into public.public_profiles.
 */
export async function saveMyProfileAndPreferences(userId, profileInput, preferencesInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const cleanYears =
    profileInput.years_of_experience === '' ||
    profileInput.years_of_experience === null ||
    profileInput.years_of_experience === undefined
      ? null
      : Number(profileInput.years_of_experience);

  const profilePayload = {
    id: userId,
    display_name: (profileInput.display_name || '').trim(),
    avatar_url: (profileInput.avatar_url || '').trim(),
    bio: (profileInput.bio || '').trim(),
    city: (profileInput.city || '').trim(),
    member_type: profileInput.member_type || 'professional',
    job_title: (profileInput.job_title || '').trim(),
    company: (profileInput.company || '').trim(),
    insurance_specialty: profileInput.insurance_specialty || '',
    years_of_experience: Number.isNaN(cleanYears) ? null : cleanYears,
    certifications: Array.isArray(profileInput.certifications)
      ? profileInput.certifications.map((c) => c.trim()).filter(Boolean)
      : [],
    interests: Array.isArray(profileInput.interests)
      ? profileInput.interests.map((i) => i.trim()).filter(Boolean)
      : [],
    linkedin_url: (profileInput.linkedin_url || '').trim(),
    is_public: Boolean(profileInput.is_public),
  };

  const { data: savedProfile, error: profileError } = await supabase
    .from('profiles')
    .upsert(profilePayload, { onConflict: 'id' })
    .select('*')
    .single();

  if (profileError) {
    return { profile: null, preferences: null, error: profileError };
  }

  const prefPayload = {
    user_id: userId,
    preferred_language: preferencesInput.preferred_language || 'ar',
    show_city: Boolean(preferencesInput.show_city),
    show_professional_info: Boolean(preferencesInput.show_professional_info),
    show_company: Boolean(preferencesInput.show_company),
    show_linkedin: Boolean(preferencesInput.show_linkedin),
    email_notifications:
      preferencesInput.email_notifications !== undefined
        ? Boolean(preferencesInput.email_notifications)
        : true,
  };

  const { data: savedPreferences, error: prefError } = await supabase
    .from('user_preferences')
    .upsert(prefPayload, { onConflict: 'user_id' })
    .select('*')
    .single();

  return {
    profile: savedProfile,
    preferences: savedPreferences,
    error: prefError || null,
  };
}

/**
 * Validates and uploads a profile photo to the `avatars` bucket under `<userId>/avatar.<ext>`.
 */
export async function uploadProfileAvatar(userId, file) {
  if (!isSupabaseConfigured || !supabase) {
    return { publicUrl: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  if (!file) {
    return { publicUrl: null, error: new Error('NO_FILE_SELECTED') };
  }

  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    return { publicUrl: null, error: new Error('INVALID_FILE_TYPE') };
  }

  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    return { publicUrl: null, error: new Error('FILE_TOO_LARGE') };
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const filePath = `${userId}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });

  if (uploadError) {
    return { publicUrl: null, error: uploadError };
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  const cacheBustedUrl = `${data.publicUrl}?t=${Date.now()}`;

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: cacheBustedUrl })
    .eq('id', userId);

  if (updateError) {
    return { publicUrl: null, error: updateError };
  }

  return { publicUrl: cacheBustedUrl, error: null };
}

/**
 * Queries sanitized public profiles accessible to both anonymous visitors and signed-in members.
 */
export async function fetchPublicDirectory({ search = '', specialty = '', memberType = '' } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { profiles: [], error: null };
  }

  let query = supabase
    .from('public_profiles')
    .select('*')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(60);

  if (specialty) {
    query = query.eq('insurance_specialty', specialty);
  }

  if (memberType) {
    query = query.eq('member_type', memberType);
  }

  if (search.trim()) {
    const safeTerm = search.trim().replace(/[%_,]/g, '');
    if (safeTerm) {
      query = query.or(
        `display_name.ilike.%${safeTerm}%,job_title.ilike.%${safeTerm}%,bio.ilike.%${safeTerm}%`
      );
    }
  }

  const { data, error } = await query;
  return { profiles: data || [], error };
}

/**
 * Fetches a single member's sanitized public profile by UUID.
 */
export async function fetchPublicProfileById(profileId) {
  if (!isSupabaseConfigured || !supabase || !profileId) {
    return { profile: null, error: null };
  }

  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('id', profileId)
    .maybeSingle();

  return { profile: data, error };
}
