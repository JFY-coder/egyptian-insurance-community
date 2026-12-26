import { isSupabaseConfigured, supabase } from '../../services/supabase';

export const ANNOUNCEMENT_TYPES = [
  { value: 'info', ar: 'إعلان معلوماتي', en: 'Information', badge: 'teal' },
  { value: 'important', ar: 'تنبيه مهم', en: 'Important Notice', badge: 'amber' },
  { value: 'celebration', ar: 'إطلاق / مناسبة مجتمعية', en: 'Community Milestone', badge: 'emerald' },
];

export const ASSIGNABLE_ROLES = [
  {
    value: 'contributor',
    ar: 'مساهم تعليمي معتمد (Contributor)',
    en: 'Educational Contributor',
    badge: 'teal',
  },
  {
    value: 'moderator',
    ar: 'مشرف محتوى (Moderator)',
    en: 'Content Moderator',
    badge: 'indigo',
  },
  {
    value: 'admin',
    ar: 'مدير منصة (Admin)',
    en: 'Platform Admin',
    badge: 'amber',
  },
];

export const AUDIT_ACTION_LABELS = {
  role_granted: { ar: 'منح صلاحية دور', en: 'Role Granted', badge: 'emerald' },
  role_revoked: { ar: 'سحب صلاحية دور', en: 'Role Revoked', badge: 'amber' },
  post_hidden: { ar: 'إخفاء منشور إشرافياً', en: 'Post Hidden', badge: 'slate' },
  post_restored: { ar: 'إعادة إظهار منشور', en: 'Post Restored', badge: 'teal' },
  post_pinned: { ar: 'تثبيت منشور', en: 'Post Pinned', badge: 'amber' },
  post_unpinned: { ar: 'إلغاء تثبيت منشور', en: 'Post Unpinned', badge: 'slate' },
  report_resolved: { ar: 'معالجة بلاغ محتوى', en: 'Report Resolved', badge: 'emerald' },
  report_dismissed: { ar: 'حفظ بلاغ دون مخالفة', en: 'Report Dismissed', badge: 'slate' },
  opportunity_approved: { ar: 'اعتماد فرصة وظيفية', en: 'Opportunity Approved', badge: 'blue' },
  opportunity_rejected: { ar: 'رفض فرصة وظيفية', en: 'Opportunity Rejected', badge: 'amber' },
  event_approved: { ar: 'اعتماد فعالية متاحة', en: 'Event Approved', badge: 'teal' },
  event_rejected: { ar: 'رفض فعالية مقترحة', en: 'Event Rejected', badge: 'amber' },
  event_closed: { ar: 'إغلاق فعالية إشرافياً', en: 'Event Closed', badge: 'slate' },
  event_reopened: { ar: 'إعادة فتح فعالية', en: 'Event Reopened', badge: 'emerald' },
  event_deleted: { ar: 'حذف فعالية نهائياً', en: 'Event Deleted', badge: 'amber' },
  announcement_created: { ar: 'نشر إعلان رسمي', en: 'Announcement Created', badge: 'teal' },
  announcement_activated: { ar: 'تفعيل إعلان رسمي', en: 'Announcement Activated', badge: 'emerald' },
  announcement_deactivated: { ar: 'إيقاف إعلان رسمي', en: 'Announcement Deactivated', badge: 'slate' },
};

// ============================================================================
// 1. Notifications Service
// ============================================================================

export async function fetchMyNotifications(userId, limit = 40) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { notifications: [], error: null };
  }

  const { data, error } = await supabase
    .from('notifications')
    .select(
      `
      *,
      actor:public_profiles!notifications_actor_id_fkey (
        id,
        display_name,
        avatar_url
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  return { notifications: data || [], error };
}

export async function fetchUnreadNotificationsCount(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { count: 0, error: null };
  }

  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  return { count: count || 0, error };
}

export async function markNotificationAsRead(notificationId) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', Number(notificationId));
  return { error };
}

export async function markAllMyNotificationsRead(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return { error: null };
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  return { error };
}

// ============================================================================
// 2. Official Announcements Service
// ============================================================================

export async function fetchActiveAnnouncements() {
  if (!isSupabaseConfigured || !supabase) {
    return { announcements: [], error: null };
  }

  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(5);

  return { announcements: data || [], error };
}

export async function fetchAllAnnouncementsAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    return { announcements: [], error: null };
  }

  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(30);

  return { announcements: data || [], error };
}

export async function createOfficialAnnouncement(authorId, form) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('announcements')
    .insert({
      author_id: authorId,
      title_ar: form.title_ar.trim(),
      title_en: (form.title_en || '').trim(),
      body_ar: form.body_ar.trim(),
      body_en: (form.body_en || '').trim(),
      announcement_type: form.announcement_type || 'info',
      action_url: (form.action_url || '').trim(),
      action_label_ar: (form.action_label_ar || '').trim(),
      action_label_en: (form.action_label_en || '').trim(),
      is_active: true,
    })
    .select('*')
    .single();

  return { announcement: data, error };
}

export async function setAnnouncementActiveState(announcementId, isActive) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('announcements')
    .update({ is_active: Boolean(isActive) })
    .eq('id', Number(announcementId));

  return { error };
}

export async function deleteOfficialAnnouncement(announcementId) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', Number(announcementId));

  return { error };
}

// ============================================================================
// 3. Admin Metrics, User Role Administration & Audit Logs
// ============================================================================

export async function fetchAdminDashboardMetrics() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      metrics: {
        members: 0,
        posts: 0,
        comments: 0,
        pendingReports: 0,
        pendingJobs: 0,
        pendingEvents: 0,
        pendingVolunteers: 0,
        activeAnnouncements: 0,
      },
    };
  }

  const [
    membersRes,
    postsRes,
    commentsRes,
    reportsRes,
    jobsRes,
    eventsRes,
    volunteersRes,
    annRes,
  ] = await Promise.all([
    supabase.from('public_profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('posts')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published'),
    supabase
      .from('comments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published'),
    supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('opportunities')
      .select('id', { count: 'exact', head: true })
      .eq('moderation_status', 'pending_approval'),
    supabase
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('moderation_status', 'pending_approval'),
    supabase
      .from('team_members')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('announcements')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),
  ]);

  return {
    metrics: {
      members: membersRes.count || 0,
      posts: postsRes.count || 0,
      comments: commentsRes.count || 0,
      pendingReports: reportsRes.count || 0,
      pendingJobs: jobsRes.count || 0,
      pendingEvents: eventsRes.count || 0,
      pendingVolunteers: volunteersRes.count || 0,
      activeAnnouncements: annRes.count || 0,
    },
  };
}

export async function fetchMembersAndRolesAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    return { members: [], error: null };
  }

  const [profilesRes, rolesRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, avatar_url, member_type, job_title, insurance_specialty, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    supabase.from('user_roles').select('id, user_id, role'),
  ]);

  const rolesByUser = {};
  (rolesRes.data || []).forEach((r) => {
    rolesByUser[r.user_id] = rolesByUser[r.user_id] || [];
    rolesByUser[r.user_id].push(r.role);
  });

  const members = (profilesRes.data || []).map((p) => ({
    ...p,
    roles: rolesByUser[p.id] || ['member'],
  }));

  return { members, error: profilesRes.error || rolesRes.error || null };
}

export async function toggleMemberRoleAdmin(userId, role, currentlyHasRole) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  if (currentlyHasRole) {
    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role', role);
    return { error };
  }

  const { error } = await supabase.from('user_roles').insert({
    user_id: userId,
    role,
  });
  return { error };
}

export async function fetchSecurityAuditLogs(limit = 60) {
  if (!isSupabaseConfigured || !supabase) {
    return { logs: [], error: null };
  }

  const { data, error } = await supabase
    .from('audit_logs')
    .select(
      `
      id,
      actor_id,
      action,
      entity_type,
      entity_id,
      metadata,
      created_at,
      actor:public_profiles!audit_logs_actor_id_fkey (
        id,
        display_name,
        avatar_url
      )
    `
    )
    .order('created_at', { ascending: false })
    .limit(limit);

  return { logs: data || [], error };
}
