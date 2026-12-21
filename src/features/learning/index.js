import { isSupabaseConfigured, supabase } from '../../services/supabase';

export const DIFFICULTY_LEVELS = [
  { value: 'beginner', ar: 'مستوى تأسيسي / مبتدئ', en: 'Beginner', badge: 'emerald' },
  { value: 'intermediate', ar: 'مستوى متوسط', en: 'Intermediate', badge: 'blue' },
  { value: 'advanced', ar: 'مستوى متقدم', en: 'Advanced', badge: 'indigo' },
];

export const RESOURCE_TYPES = [
  { value: 'guide', ar: 'دليل مهني', en: 'Practical Guide' },
  { value: 'article', ar: 'مقال / نشرة فنية', en: 'Technical Article' },
  { value: 'regulation', ar: 'تشريعات وضوابط رقابية', en: 'Regulation & Compliance' },
  { value: 'video', ar: 'محاضرة مرئية', en: 'Video Lecture' },
  { value: 'tool', ar: 'أداة أو مرجع تطبيقي', en: 'Reference Tool' },
];

export const COURSE_LANGUAGES = [
  { value: 'ar', ar: 'العربية', en: 'Arabic' },
  { value: 'en', ar: 'الإنجليزية', en: 'English' },
  { value: 'bilingual', ar: 'ثنائي اللغة (عربي/إنجليزي)', en: 'Bilingual (AR/EN)' },
];

export function getDifficultyInfo(value, lang = 'ar') {
  const found = DIFFICULTY_LEVELS.find((d) => d.value === value) || DIFFICULTY_LEVELS[0];
  return { label: found[lang], badge: found.badge };
}

export function getResourceTypeLabel(value, lang = 'ar') {
  const found = RESOURCE_TYPES.find((r) => r.value === value) || RESOURCE_TYPES[0];
  return found[lang];
}

export async function fetchLearningCatalog({ specialty = '', difficulty = '' } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { certifications: [], courses: [], resources: [], error: null };
  }

  let certQuery = supabase
    .from('certifications')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });

  let courseQuery = supabase
    .from('courses')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  let resQuery = supabase
    .from('learning_resources')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (specialty) {
    certQuery = certQuery.eq('specialty', specialty);
    courseQuery = courseQuery.eq('specialty', specialty);
    resQuery = resQuery.eq('specialty', specialty);
  }

  if (difficulty) {
    certQuery = certQuery.eq('difficulty', difficulty);
    courseQuery = courseQuery.eq('difficulty', difficulty);
    resQuery = resQuery.eq('difficulty', difficulty);
  }

  const [certsRes, coursesRes, resourcesRes] = await Promise.all([
    certQuery,
    courseQuery,
    resQuery,
  ]);

  return {
    certifications: certsRes.data || [],
    courses: coursesRes.data || [],
    resources: resourcesRes.data || [],
    error: certsRes.error || coursesRes.error || resourcesRes.error || null,
  };
}

export async function publishLearningEntry(userId, entryType, form) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  if (entryType === 'certification') {
    const { data, error } = await supabase
      .from('certifications')
      .insert({
        code: form.code.trim(),
        title_ar: form.title.trim(),
        title_en: (form.title_en || form.title).trim(),
        issuing_body: form.provider.trim(),
        specialty: form.specialty || '',
        difficulty: form.difficulty || 'beginner',
        overview_ar: form.description.trim(),
        overview_en: '',
        official_url: form.external_url.trim(),
      })
      .select('*')
      .single();
    return { item: data, error };
  }

  if (entryType === 'course') {
    const { data, error } = await supabase
      .from('courses')
      .insert({
        title: form.title.trim(),
        provider: form.provider.trim(),
        specialty: form.specialty || '',
        difficulty: form.difficulty || 'beginner',
        language: form.language || 'ar',
        duration_text: (form.duration_text || '').trim(),
        is_free: Boolean(form.is_free),
        description: form.description.trim(),
        external_url: form.external_url.trim(),
        published_by: userId,
        is_published: true,
      })
      .select('*')
      .single();
    return { item: data, error };
  }

  const { data, error } = await supabase
    .from('learning_resources')
    .insert({
      title: form.title.trim(),
      resource_type: form.resource_type || 'guide',
      specialty: form.specialty || '',
      difficulty: form.difficulty || 'beginner',
      description: form.description.trim(),
      external_url: form.external_url.trim(),
      published_by: userId,
      is_published: true,
    })
    .select('*')
    .single();

  return { item: data, error };
}
