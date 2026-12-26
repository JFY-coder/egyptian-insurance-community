import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  PlusCircle,
  Shield,
  ShieldAlert,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import {
  ANNOUNCEMENT_TYPES,
  ASSIGNABLE_ROLES,
  AUDIT_ACTION_LABELS,
  createOfficialAnnouncement,
  deleteOfficialAnnouncement,
  fetchAdminDashboardMetrics,
  fetchAllAnnouncementsAdmin,
  fetchMembersAndRolesAdmin,
  fetchSecurityAuditLogs,
  setAnnouncementActiveState,
  toggleMemberRoleAdmin,
} from '../../features/administration';
import { formatPostTimestamp } from '../../features/community/communityConstants';
import { MemberAvatar } from '../../components/profiles/MemberAvatar';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const INITIAL_ANN_FORM = {
  title_ar: '',
  title_en: '',
  body_ar: '',
  body_en: '',
  announcement_type: 'info',
  action_url: '',
  action_label_ar: '',
  action_label_en: '',
};

export function AdminDashboardPage() {
  const { user, isLoading: authLoading, isModerator, isAdmin, refreshProfile } = useAuth();
  const { lang } = useLanguage();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'roles' | 'announcements' | 'audit'
  const [metrics, setMetrics] = useState(null);
  const [members, setMembers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [annForm, setAnnForm] = useState(INITIAL_ANN_FORM);
  const [savingAnn, setSavingAnn] = useState(false);
  const [busyRoleKey, setBusyRoleKey] = useState('');

  const loadTabData = useCallback(async () => {
    setLoading(true);
    if (activeTab === 'overview') {
      const { metrics: m } = await fetchAdminDashboardMetrics();
      setMetrics(m);
    } else if (activeTab === 'roles' && isAdmin) {
      const { members: list } = await fetchMembersAndRolesAdmin();
      setMembers(list);
    } else if (activeTab === 'announcements') {
      const { announcements: list } = await fetchAllAnnouncementsAdmin();
      setAnnouncements(list);
    } else if (activeTab === 'audit') {
      const { logs } = await fetchSecurityAuditLogs(60);
      setAuditLogs(logs);
    }
    setLoading(false);
  }, [activeTab, isAdmin]);

  useEffect(() => {
    if (isModerator) {
      loadTabData();
    }
  }, [isModerator, loadTabData]);

  if (!authLoading && !isModerator) {
    return <Navigate to="/" replace />;
  }

  const handleToggleRole = async (targetMemberId, role, currentlyHasRole) => {
    setFeedback(null);
    const key = `${targetMemberId}:${role}`;
    setBusyRoleKey(key);

    const { error } = await toggleMemberRoleAdmin(
      targetMemberId,
      role,
      currentlyHasRole
    );
    setBusyRoleKey('');

    if (error) {
      setFeedback({
        type: 'error',
        text: error.message.includes('last platform administrator')
          ? lang === 'ar'
            ? 'لا يمكن إزالة صلاحية المدير عن آخر مدير متبقٍّ في المنصة.'
            : 'Cannot remove the last platform administrator.'
          : error.message,
      });
      return;
    }

    if (targetMemberId === user?.id) {
      await refreshProfile();
    }
    loadTabData();
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setFeedback(null);
    setSavingAnn(true);

    const { error } = await createOfficialAnnouncement(user.id, annForm);
    setSavingAnn(false);

    if (error) {
      setFeedback({ type: 'error', text: error.message });
      return;
    }

    setAnnForm(INITIAL_ANN_FORM);
    setFeedback({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم نشر الإعلان الرسمي بنجاح.'
          : 'Official announcement published successfully.',
    });
    loadTabData();
  };

  const handleToggleAnnouncement = async (ann) => {
    await setAnnouncementActiveState(ann.id, !ann.is_active);
    loadTabData();
  };

  const handleDeleteAnnouncement = async (annId) => {
    await deleteOfficialAnnouncement(annId);
    loadTabData();
  };

  const tabs = [
    { value: 'overview', ar: 'نظرة عامة', en: 'Overview', icon: LayoutDashboard },
    ...(isAdmin
      ? [{ value: 'roles', ar: 'الأعضاء والأدوار', en: 'Members & Roles', icon: UserCog }]
      : []),
    { value: 'announcements', ar: 'الإعلانات الرسمية', en: 'Announcements', icon: Megaphone },
    { value: 'audit', ar: 'سجل التدقيق الأمني', en: 'Security Audit Logs', icon: Activity },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="navy">
              <Shield className="w-3.5 h-3.5 text-teal-600" />
              {isAdmin
                ? lang === 'ar'
                  ? 'لوحة إدارة المنصة (Admin)'
                  : 'Platform Administration'
                : lang === 'ar'
                ? 'مركز الإشراف (Moderator)'
                : 'Moderator Hub'}
            </Badge>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
            {lang === 'ar'
              ? 'إدارة مجتمع التأمين المصري'
              : 'Egyptian Insurance Community Admin'}
          </h1>
          <p className="text-sm text-slate-600">
            {lang === 'ar'
              ? 'متابعة مؤشرات المجتمع، إدارة صلاحيات الأدوار، نشر الإعلانات الرسمية، ومراجعة سجل التدقيق الأمني.'
              : 'Monitor community KPIs, manage trusted role assignments, publish official announcements, and audit activity.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setActiveTab(tab.value);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.value
                    ? 'bg-navy-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl p-4 text-sm flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          {lang === 'ar' ? 'جاري تحميل بيانات الإدارة...' : 'Loading admin data...'}
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && metrics && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'الأعضاء المسجلون' : 'Registered Members'}
                    </span>
                    <Users className="w-4 h-4 text-teal-700" />
                  </div>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900">
                    {metrics.members}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'النقاشات المنشورة' : 'Published Posts'}
                    </span>
                    <FileText className="w-4 h-4 text-indigo-600" />
                  </div>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900">
                    {metrics.posts}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'التعليقات المنشورة' : 'Published Comments'}
                    </span>
                    <MessageSquare className="w-4 h-4 text-teal-600" />
                  </div>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900">
                    {metrics.comments}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'الإعلانات النشطة' : 'Active Announcements'}
                    </span>
                    <Megaphone className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900">
                    {metrics.activeAnnouncements}
                  </p>
                </div>
              </div>

              {/* Actionable Pending Queues */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <Link
                  to="/moderation"
                  className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 hover:ring-amber-500/60 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-amber-800">
                      {lang === 'ar' ? 'طابور بلاغات المحتوى' : 'Content Moderation Queue'}
                    </span>
                    <p className="font-display font-bold text-2xl text-navy-900">
                      {metrics.pendingReports}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        {lang === 'ar' ? 'بلاغ معلق' : 'pending'}
                      </span>
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                </Link>

                <Link
                  to="/careers"
                  className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 hover:ring-blue-500/60 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-blue-800">
                      {lang === 'ar'
                        ? 'فرص وظيفية بانتظار الاعتماد'
                        : 'Pending Job Approvals'}
                    </span>
                    <p className="font-display font-bold text-2xl text-navy-900">
                      {metrics.pendingJobs}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        {lang === 'ar' ? 'فرصة معلقة' : 'pending'}
                      </span>
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Briefcase className="w-5 h-5" />
                  </div>
                </Link>

                <Link
                  to="/volunteer-teams"
                  className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 hover:ring-emerald-500/60 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-emerald-800">
                      {lang === 'ar'
                        ? 'طلبات الانضمام لفرق المتطوعين'
                        : 'Volunteer Applications'}
                    </span>
                    <p className="font-display font-bold text-2xl text-navy-900">
                      {metrics.pendingVolunteers}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        {lang === 'ar' ? 'طلب معلق' : 'pending'}
                      </span>
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </Link>

                <Link
                  to="/events"
                  className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 hover:ring-teal-500/60 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-teal-800">
                      {lang === 'ar'
                        ? 'فعاليات بانتظار الاعتماد'
                        : 'Pending Event Approvals'}
                    </span>
                    <p className="font-display font-bold text-2xl text-navy-900">
                      {metrics.pendingEvents}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        {lang === 'ar' ? 'فعالية معلقة' : 'pending'}
                      </span>
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                </Link>
              </div>
            </div>
          )}

          {/* TAB 2: MEMBERS & ROLES (ADMIN ONLY) */}
          {activeTab === 'roles' && isAdmin && (
            <div className="bg-white rounded-2xl ring-1 ring-slate-200/85 overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80">
                <h2 className="font-display font-bold text-base text-navy-900">
                  {lang === 'ar'
                    ? 'إدارة صلاحيات وأدوار الأعضاء (محمية عبر جدول user_roles)'
                    : 'Trusted Role Management (public.user_roles)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === 'ar'
                    ? 'تُسجل كافة تغييرات الأدوار تلقائياً في سجل التدقيق الأمني ويصل إشعار للعضو عند منحه صلاحية جديدة.'
                    : 'All role grants and revocations are automatically recorded in the immutable audit log.'}
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <MemberAvatar
                        name={m.display_name}
                        avatarUrl={m.avatar_url}
                        size="md"
                      />
                      <div>
                        <Link
                          to={`/members/${m.id}`}
                          className="font-display font-bold text-sm sm:text-base text-navy-900 hover:underline inline-flex items-center gap-1"
                        >
                          <span>{m.display_name}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                        </Link>
                        <p className="text-xs text-slate-500">
                          {m.job_title || m.member_type} •{' '}
                          {formatPostTimestamp(m.created_at, lang)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="slate">
                        {lang === 'ar' ? 'عضو أساسي' : 'Member'}
                      </Badge>

                      {ASSIGNABLE_ROLES.map((roleObj) => {
                        const hasRole = m.roles.includes(roleObj.value);
                        const isBusy = busyRoleKey === `${m.id}:${roleObj.value}`;

                        return (
                          <button
                            key={roleObj.value}
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleRole(m.id, roleObj.value, hasRole)
                            }
                            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                              hasRole
                                ? 'bg-navy-900 text-white ring-1 ring-navy-900'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {hasRole ? '✓ ' : '+ '}
                            {roleObj[lang]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: OFFICIAL ANNOUNCEMENTS */}
          {activeTab === 'announcements' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleCreateAnnouncement}
                className="lg:col-span-5 bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 space-y-4 h-fit"
              >
                <h2 className="font-display font-bold text-lg text-navy-900 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-teal-700" />
                  <span>
                    {lang === 'ar' ? 'نشر إعلان رسمي جديد' : 'New Official Announcement'}
                  </span>
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'نوع الإعلان' : 'Announcement Type'}
                  </label>
                  <select
                    value={annForm.announcement_type}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, announcement_type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {ANNOUNCEMENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'العنوان بالعربية *' : 'Arabic Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={annForm.title_ar}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, title_ar: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'نص الإعلان بالعربية *' : 'Arabic Message *'}
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={annForm.body_ar}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, body_ar: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'ar' ? 'العنوان بالإنجليزية (اختياري)' : 'English Title'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={annForm.title_en}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, title_en: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'ar' ? 'رابط الإجراء (مثال: /careers)' : 'CTA Link'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="/careers"
                      value={annForm.action_url}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, action_url: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {annForm.action_url && (
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'عنوان الزر (عربي)' : 'Button AR'}
                      value={annForm.action_label_ar}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, action_label_ar: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Button EN"
                      value={annForm.action_label_en}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, action_label_en: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingAnn}
                  className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2.5 text-sm transition-colors cursor-pointer"
                >
                  {savingAnn
                    ? lang === 'ar'
                      ? 'جاري النشر...'
                      : 'Publishing...'
                    : lang === 'ar'
                    ? 'نشر الإعلان الرسمي'
                    : 'Publish Announcement'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {announcements.map((ann) => {
                  const typeInfo =
                    ANNOUNCEMENT_TYPES.find((t) => t.value === ann.announcement_type) ||
                    ANNOUNCEMENT_TYPES[0];

                  return (
                    <div
                      key={ann.id}
                      className={`bg-white rounded-2xl p-5 ring-1 space-y-3 ${
                        ann.is_active
                          ? 'ring-slate-200/85'
                          : 'ring-slate-200 opacity-65 bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Badge variant={typeInfo.badge}>{typeInfo[lang]}</Badge>
                          <Badge variant={ann.is_active ? 'emerald' : 'slate'}>
                            {ann.is_active
                              ? lang === 'ar'
                                ? 'نشط في أعلى الموقع'
                                : 'Active'
                              : lang === 'ar'
                              ? 'متوقف'
                              : 'Inactive'}
                          </Badge>
                        </div>
                        <span className="text-xs text-slate-400">
                          {formatPostTimestamp(ann.created_at, lang)}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-base text-navy-900">
                        {lang === 'ar' ? ann.title_ar : ann.title_en || ann.title_ar}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {lang === 'ar' ? ann.body_ar : ann.body_en || ann.body_ar}
                      </p>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAnnouncement(ann)}
                          className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          {ann.is_active
                            ? lang === 'ar'
                              ? 'إيقاف العرض'
                              : 'Deactivate'
                            : lang === 'ar'
                            ? 'تفعيل العرض'
                            : 'Activate'}
                        </button>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAnnouncement(ann.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: IMMUTABLE SECURITY AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="bg-white rounded-2xl ring-1 ring-slate-200/85 overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80">
                <h2 className="font-display font-bold text-base text-navy-900">
                  {lang === 'ar'
                    ? 'سجل التدقيق الأمني والإداري غير القابل للتعديل (audit_logs)'
                    : 'Immutable Administrative & Security Audit Trail'}
                </h2>
              </div>

              {auditLogs.length === 0 ? (
                <p className="p-10 text-center text-sm text-slate-500">
                  {lang === 'ar'
                    ? 'لا توجد أحداث إشرافية أو تغييرات صلاحيات مسجلة بعد.'
                    : 'No administrative or security events recorded yet.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {auditLogs.map((log) => {
                    const actionInfo = AUDIT_ACTION_LABELS[log.action] || {
                      ar: log.action,
                      en: log.action,
                      badge: 'navy',
                    };

                    return (
                      <div
                        key={log.id}
                        className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant={actionInfo.badge}>
                              {actionInfo[lang]}
                            </Badge>
                            <span className="font-semibold text-navy-900">
                              {log.actor?.display_name ||
                                (lang === 'ar' ? 'النظام' : 'System')}
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                              [{log.entity_type} #{log.entity_id}]
                            </span>
                          </div>
                          {log.metadata && Object.keys(log.metadata).length > 0 && (
                            <p className="text-xs text-slate-500 font-mono">
                              {JSON.stringify(log.metadata)}
                            </p>
                          )}
                        </div>

                        <span className="text-xs text-slate-400 flex-shrink-0">
                          {formatPostTimestamp(log.created_at, lang)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
