import { isSupabaseConfigured, supabase } from '../../services/supabase';

export const EVENT_TYPES = [
  { value: 'webinar', ar: 'ندوة إلكترونية (Webinar)', en: 'Webinar', badge: 'teal' },
  { value: 'workshop', ar: 'ورشة عمل تطبيقية', en: 'Workshop', badge: 'emerald' },
  { value: 'conference', ar: 'مؤتمر تأميني', en: 'Conference', badge: 'amber' },
  { value: 'meetup', ar: 'لقاء تواصل مهني', en: 'Networking Meetup', badge: 'blue' },
  { value: 'seminar', ar: 'ندوة تشريعية / فنية', en: 'Technical Seminar', badge: 'indigo' },
];

export const ATTENDANCE_MODES = [
  { value: 'online', ar: 'عن بُعد (أونلاين)', en: 'Online' },
  { value: 'in_person', ar: 'حضور فعلي بالمقر', en: 'In-Person' },
  { value: 'hybrid', ar: 'حضور هجين (فعلي + أونلاين)', en: 'Hybrid' },
];

export function getEventOptionLabel(list, value, lang = 'ar') {
  const found = list.find((item) => item.value === value);
  return found ? found[lang] : value;
}

export function isEventEnded(event) {
  const cutoff = event.ends_at
    ? new Date(event.ends_at).getTime()
    : new Date(event.starts_at).getTime() + 4 * 60 * 60 * 1000;
  return cutoff < Date.now();
}

export function formatEventSchedule(startsAt, endsAt, lang = 'ar') {
  if (!startsAt) return { dayNum: '--', monthShort: '', fullText: '' };
  const start = new Date(startsAt);
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';

  const dayNum = new Intl.DateTimeFormat(locale, { day: '2-digit' }).format(start);
  const monthShort = new Intl.DateTimeFormat(locale, { month: 'short' }).format(start);
  const datePart = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(start);
  const startTime = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(start);

  if (!endsAt) {
    return {
      dayNum,
      monthShort,
      fullText: `${datePart} • ${startTime}`,
    };
  }

  const end = new Date(endsAt);
  const endTime = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(end);

  return {
    dayNum,
    monthShort,
    fullText: `${datePart} • ${startTime} – ${endTime}`,
  };
}

export async function fetchEventsFeed({
  search = '',
  specialty = '',
  eventType = '',
  attendanceMode = '',
  includePast = false,
  moderationView = 'public', // 'public' | 'pending_approval'
  currentUserId = null,
} = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { events: [], registeredIds: new Set(), error: null };
  }

  let query = supabase
    .from('events')
    .select(
      `
      *,
      organizer:public_profiles!events_organizer_id_fkey (
        id,
        display_name,
        avatar_url,
        job_title
      )
    `
    )
    .order('starts_at', { ascending: true })
    .limit(60);

  if (moderationView === 'pending_approval') {
    query = query.eq('moderation_status', 'pending_approval');
  } else if (!currentUserId) {
    query = query.eq('moderation_status', 'approved');
  }

  if (specialty) {
    query = query.eq('specialty', specialty);
  }

  if (eventType) {
    query = query.eq('event_type', eventType);
  }

  if (attendanceMode) {
    query = query.eq('attendance_mode', attendanceMode);
  }

  if (!includePast && moderationView === 'public') {
    const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    query = query.gte('starts_at', fourHoursAgo);
  }

  if (search.trim()) {
    const safe = search.trim().replace(/[%_,]/g, '');
    if (safe) {
      query = query.or(
        `title.ilike.%${safe}%,organizer_name.ilike.%${safe}%,description.ilike.%${safe}%,venue_or_platform.ilike.%${safe}%`
      );
    }
  }

  const queries = [query];
  if (currentUserId) {
    queries.push(
      supabase
        .from('event_registrations')
        .select('event_id')
        .eq('user_id', currentUserId)
    );
  }

  const [eventsRes, regRes] = await Promise.all(queries);
  const registeredIds = new Set((regRes?.data || []).map((r) => r.event_id));

  return {
    events: eventsRes.data || [],
    registeredIds,
    error: eventsRes.error || null,
  };
}

export async function createEventSubmission(userId, isStaff, form) {
  if (!isSupabaseConfigured || !supabase) {
    return { event: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const cleanCapacity =
    form.capacity === '' || form.capacity === null || form.capacity === undefined
      ? null
      : Number(form.capacity);

  const { data, error } = await supabase
    .from('events')
    .insert({
      organizer_id: userId,
      organizer_name: form.organizer_name.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      event_type: form.event_type || 'webinar',
      attendance_mode: form.attendance_mode || 'online',
      city: form.city || 'القاهرة',
      venue_or_platform: (form.venue_or_platform || '').trim(),
      specialty: form.specialty || '',
      starts_at: new Date(form.starts_at).toISOString(),
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      capacity: Number.isNaN(cleanCapacity) || cleanCapacity <= 0 ? null : cleanCapacity,
      is_free: Boolean(form.is_free),
      external_registration_url: (form.external_registration_url || '').trim(),
      moderation_status: isStaff ? 'approved' : 'pending_approval',
    })
    .select('*')
    .single();

  return { event: data, error };
}

export async function toggleEventSeatRegistration(userId, eventId, currentlyRegistered) {
  if (!isSupabaseConfigured || !supabase) {
    return { registered: currentlyRegistered, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  if (currentlyRegistered) {
    const { error } = await supabase
      .from('event_registrations')
      .delete()
      .eq('user_id', userId)
      .eq('event_id', Number(eventId));
    return { registered: Boolean(error), error };
  }

  const { error } = await supabase.from('event_registrations').insert({
    user_id: userId,
    event_id: Number(eventId),
  });

  return { registered: !error, error };
}

export async function setEventClosedState(eventId, isClosed) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('events')
    .update({ is_closed: Boolean(isClosed) })
    .eq('id', Number(eventId));

  return { error };
}

export async function deleteEventById(eventId) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', Number(eventId));

  return { error };
}

export async function setEventCancelledState(eventId, isCancelled) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('events')
    .update({ is_cancelled: Boolean(isCancelled) })
    .eq('id', Number(eventId));

  return { error };
}

export async function reviewEventSubmission(eventId, reviewerId, moderationStatus) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('events')
    .update({
      moderation_status: moderationStatus,
      approved_by: reviewerId,
    })
    .eq('id', Number(eventId));

  return { error };
}
