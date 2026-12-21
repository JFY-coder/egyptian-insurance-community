import { isSupabaseConfigured, supabase } from '../../services/supabase';

export const OPPORTUNITY_TYPES = [
  { value: 'full_time', ar: 'دوام كامل', en: 'Full-Time', badge: 'blue' },
  { value: 'part_time', ar: 'دوام جزئي', en: 'Part-Time', badge: 'teal' },
  { value: 'internship', ar: 'تدريب طلابي / حديثي التخرج', en: 'Internship', badge: 'emerald' },
  { value: 'referral', ar: 'ترشيح مهني داخلي', en: 'Employee Referral', badge: 'amber' },
  { value: 'contract', ar: 'تعاقد / استشاري', en: 'Contract / Advisory', badge: 'indigo' },
];

export const WORK_MODES = [
  { value: 'onsite', ar: 'من المقر', en: 'On-site' },
  { value: 'hybrid', ar: 'هجين (Hybrid)', en: 'Hybrid' },
  { value: 'remote', ar: 'عن بُعد', en: 'Remote' },
];

export const EXPERIENCE_LEVELS = [
  { value: 'student_intern', ar: 'طالب / متدرب', en: 'Student / Intern' },
  { value: 'fresh_grad', ar: 'حديث تخرج (0 - 2 سنة)', en: 'Fresh Graduate (0–2 yrs)' },
  { value: 'mid_level', ar: 'متوسط الخبرة (2 - 5 سنوات)', en: 'Mid-Level (2–5 yrs)' },
  { value: 'senior', ar: 'خبير أول (5+ سنوات)', en: 'Senior (5+ yrs)' },
  { value: 'manager', ar: 'قيادي / مدير إدارة', en: 'Manager / Lead' },
];

export const COMPANY_TYPES = [
  { value: 'insurer', ar: 'شركة تأمين مباشر', en: 'Insurance Company' },
  { value: 'tpa', ar: 'شركة إدارة رعاية صحية (TPA)', en: 'Healthcare TPA' },
  { value: 'brokerage', ar: 'شركة وساطة تأمينية', en: 'Insurance Brokerage' },
  { value: 'reinsurer', ar: 'شركة إعادة تأمين', en: 'Reinsurance' },
  { value: 'regulator_institute', ar: 'جهة رقابية / معهد تدريبي', en: 'Regulator / Institute' },
  { value: 'other', ar: 'جهة أخرى مرتبطة بالقطاع', en: 'Other Sector Entity' },
];

export function getOptionLabel(list, value, lang = 'ar') {
  const found = list.find((i) => i.value === value);
  return found ? found[lang] : value;
}

export async function fetchOpportunitiesFeed({
  search = '',
  specialty = '',
  opportunityType = '',
  experienceLevel = '',
  showClosed = false,
  moderationView = 'public', // 'public' | 'pending_approval'
  currentUserId = null,
} = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { opportunities: [], savedIds: new Set(), error: null };
  }

  let query = supabase
    .from('opportunities')
    .select(
      `
      *,
      poster:public_profiles!opportunities_posted_by_fkey (
        id,
        display_name,
        avatar_url,
        job_title
      )
    `
    )
    .order('is_closed', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(60);

  if (moderationView === 'pending_approval') {
    query = query.eq('moderation_status', 'pending_approval');
  } else if (!currentUserId) {
    query = query.eq('moderation_status', 'approved');
  }

  if (!showClosed && moderationView === 'public') {
    query = query.eq('is_closed', false);
  }

  if (specialty) {
    query = query.eq('specialty', specialty);
  }

  if (opportunityType) {
    query = query.eq('opportunity_type', opportunityType);
  }

  if (experienceLevel) {
    query = query.eq('experience_level', experienceLevel);
  }

  if (search.trim()) {
    const safe = search.trim().replace(/[%_,]/g, '');
    if (safe) {
      query = query.or(
        `title.ilike.%${safe}%,company_name.ilike.%${safe}%,description.ilike.%${safe}%`
      );
    }
  }

  const queries = [query];
  if (currentUserId) {
    queries.push(
      supabase
        .from('saved_opportunities')
        .select('opportunity_id')
        .eq('user_id', currentUserId)
    );
  }

  const [oppRes, savedRes] = await Promise.all(queries);
  const savedIds = new Set((savedRes?.data || []).map((r) => r.opportunity_id));

  return {
    opportunities: oppRes.data || [],
    savedIds,
    error: oppRes.error || null,
  };
}

export async function createOpportunity(userId, isStaff, form) {
  if (!isSupabaseConfigured || !supabase) {
    return { opportunity: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('opportunities')
    .insert({
      posted_by: userId,
      company_name: form.company_name.trim(),
      company_type: form.company_type || 'insurer',
      title: form.title.trim(),
      opportunity_type: form.opportunity_type || 'full_time',
      work_mode: form.work_mode || 'onsite',
      city: form.city || 'القاهرة',
      specialty: form.specialty || '',
      experience_level: form.experience_level || 'mid_level',
      description: form.description.trim(),
      requirements: (form.requirements || '').trim(),
      application_method: form.application_method || 'email',
      application_target: form.application_target.trim(),
      moderation_status: isStaff ? 'approved' : 'pending_approval',
    })
    .select('*')
    .single();

  return { opportunity: data, error };
}

export async function setOpportunityClosedState(opportunityId, isClosed) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('opportunities')
    .update({ is_closed: Boolean(isClosed) })
    .eq('id', Number(opportunityId));

  return { error };
}

export async function reviewOpportunitySubmission(opportunityId, reviewerId, moderationStatus) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('opportunities')
    .update({
      moderation_status: moderationStatus,
      approved_by: reviewerId,
    })
    .eq('id', Number(opportunityId));

  return { error };
}

export async function toggleSavedOpportunity(userId, opportunityId, currentlySaved) {
  if (!isSupabaseConfigured || !supabase) {
    return { saved: currentlySaved, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  if (currentlySaved) {
    const { error } = await supabase
      .from('saved_opportunities')
      .delete()
      .eq('user_id', userId)
      .eq('opportunity_id', Number(opportunityId));
    return { saved: Boolean(error), error };
  }

  const { error } = await supabase.from('saved_opportunities').insert({
    user_id: userId,
    opportunity_id: Number(opportunityId),
  });
  return { saved: !error, error };
}
