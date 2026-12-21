import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  fetchModerationReports,
  moderateComment,
  moderatePost,
  resolveModerationReport,
} from '../../features/community/communityService';
import {
  formatPostTimestamp,
  getReportReasonLabel,
} from '../../features/community/communityConstants';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const STATUS_TABS = [
  { value: 'pending', ar: 'قيد المراجعة', en: 'Pending' },
  { value: 'resolved', ar: 'تمت المعالجة', en: 'Resolved' },
  { value: 'dismissed', ar: 'مرفوضة', en: 'Dismissed' },
  { value: 'all', ar: 'الكل', en: 'All Reports' },
];

export function ModerationPage() {
  const { user, isLoading: authLoading, isModerator } = useAuth();
  const { lang } = useLanguage();

  const [statusFilter, setStatusFilter] = useState('pending');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadReports = useCallback(() => {
    setLoading(true);
    fetchModerationReports(statusFilter).then(({ reports: list }) => {
      setReports(list);
      setLoading(false);
    });
  }, [statusFilter]);

  useEffect(() => {
    if (isModerator) {
      loadReports();
    }
  }, [isModerator, loadReports]);

  if (!authLoading && !isModerator) {
    return <Navigate to="/" replace />;
  }

  const handleHideAndResolve = async (report) => {
    if (!user?.id) return;
    setBusyId(report.id);

    if (report.post_id && report.post) {
      await moderatePost(report.post_id, { status: 'hidden' });
    } else if (report.comment_id && report.comment) {
      await moderateComment(report.comment_id, 'hidden');
    }

    await resolveModerationReport(report.id, user.id, {
      status: 'resolved',
      resolutionNote: 'Content hidden by moderator',
    });

    setBusyId(null);
    loadReports();
  };

  const handleRestoreTarget = async (report) => {
    setBusyId(report.id);
    if (report.post_id) {
      await moderatePost(report.post_id, { status: 'published' });
    } else if (report.comment_id) {
      await moderateComment(report.comment_id, 'published');
    }
    setBusyId(null);
    loadReports();
  };

  const handleDismiss = async (report) => {
    if (!user?.id) return;
    setBusyId(report.id);
    await resolveModerationReport(report.id, user.id, {
      status: 'dismissed',
      resolutionNote: 'Reviewed — no violation found',
    });
    setBusyId(null);
    loadReports();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="amber">
            <ShieldAlert className="w-3.5 h-3.5" />
            {lang === 'ar' ? 'الإشراف وحماية المجتمع' : 'Community Moderation'}
          </Badge>
          <h1 className="font-display font-bold text-2xl text-navy-900">
            {lang === 'ar'
              ? 'لوحة مراجعة البلاغات والمحتوى'
              : 'Content Reports & Moderation Queue'}
          </h1>
          <p className="text-sm text-slate-600">
            {lang === 'ar'
              ? 'مراجعة بلاغات الأعضاء، إخفاء المحتوى المخالف أو السري، وإدارة جودة الحوار المهني.'
              : 'Review member reports, hide inappropriate or confidential posts/comments, and maintain community standards.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.value
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab[lang]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          {lang === 'ar' ? 'جاري تحميل قائمة البلاغات...' : 'Loading moderation queue...'}
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 ring-1 ring-slate-200/80 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h2 className="font-display font-bold text-lg text-navy-900">
            {lang === 'ar'
              ? 'لا توجد بلاغات في هذا التصنيف حالياً'
              : 'No reports in this queue'}
          </h2>
          <p className="text-sm text-slate-500">
            {lang === 'ar'
              ? 'المجتمع في حالة ممتازة ولا توجد عناصر معلقة تحتاج لمراجعتك.'
              : 'All caught up! There are no items awaiting action in this filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const isPostReport = Boolean(rep.post_id);
            const targetLink = isPostReport
              ? `/posts/${rep.post_id}`
              : rep.comment?.post_id
              ? `/posts/${rep.comment.post_id}`
              : null;
            const targetHidden = isPostReport
              ? rep.post?.status === 'hidden'
              : rep.comment?.status === 'hidden';

            return (
              <div
                key={rep.id}
                className="bg-white rounded-2xl p-5 sm:p-6 ring-1 ring-slate-200/85 space-y-4"
              >
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant={
                        rep.status === 'pending'
                          ? 'amber'
                          : rep.status === 'resolved'
                          ? 'emerald'
                          : 'slate'
                      }
                    >
                      {rep.status === 'pending'
                        ? lang === 'ar'
                          ? 'قيد المراجعة'
                          : 'Pending'
                        : rep.status === 'resolved'
                        ? lang === 'ar'
                          ? 'تمت المعالجة'
                          : 'Resolved'
                        : lang === 'ar'
                        ? 'مرفوض'
                        : 'Dismissed'}
                    </Badge>
                    <Badge variant="navy">
                      {isPostReport
                        ? lang === 'ar'
                          ? 'منشور'
                          : 'Post'
                        : lang === 'ar'
                        ? 'تعليق'
                        : 'Comment'}
                    </Badge>
                    <span className="text-xs font-semibold text-red-700">
                      {getReportReasonLabel(rep.reason, lang)}
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">
                    {formatPostTimestamp(rep.created_at, lang)} •{' '}
                    {lang === 'ar' ? 'بلاغ من: ' : 'Reported by: '}
                    <strong className="text-slate-600">
                      {rep.reporter?.display_name || 'Member'}
                    </strong>
                  </span>
                </div>

                {rep.details && (
                  <p
                    dir="auto"
                    className="text-xs sm:text-sm text-amber-950 bg-amber-50/80 border border-amber-200/70 rounded-xl p-3"
                  >
                    <strong>{lang === 'ar' ? 'ملاحظة المبلّغ: ' : 'Reporter note: '}</strong>
                    {rep.details}
                  </p>
                )}

                {/* Target Preview */}
                <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      {lang === 'ar' ? 'المحتوى المبلّغ عنه:' : 'Reported Content:'}
                    </span>
                    {targetHidden && (
                      <Badge variant="slate">
                        <EyeOff className="w-3 h-3" />
                        {lang === 'ar' ? 'مخفي حالياً' : 'Currently Hidden'}
                      </Badge>
                    )}
                  </div>
                  {isPostReport && rep.post ? (
                    <>
                      <p dir="auto" className="font-bold text-sm text-navy-900">
                        {rep.post.title}
                      </p>
                      <p dir="auto" className="text-xs text-slate-600 line-clamp-3">
                        {rep.post.content}
                      </p>
                    </>
                  ) : rep.comment ? (
                    <p dir="auto" className="text-xs sm:text-sm text-slate-700">
                      {rep.comment.content}
                    </p>
                  ) : (
                    <p className="text-xs italic text-slate-400">
                      {lang === 'ar'
                        ? 'تم حذف هذا المحتوى نهائياً.'
                        : 'Target content has been deleted.'}
                    </p>
                  )}
                </div>

                {/* Moderator Actions */}
                <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-slate-100">
                  <div>
                    {targetLink && (
                      <Link
                        to={targetLink}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                      >
                        <span>{lang === 'ar' ? 'فتح سياق الموضوع' : 'Open Thread'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {!targetHidden && (rep.post || rep.comment) && (
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() => handleHideAndResolve(rep)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ar'
                            ? 'إخفاء المحتوى وحل البلاغ'
                            : 'Hide Content & Resolve'}
                        </span>
                      </button>
                    )}

                    {targetHidden && (rep.post || rep.comment) && (
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() => handleRestoreTarget(rep)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ar' ? 'إعادة إظهار المحتوى' : 'Restore Content'}
                        </span>
                      </button>
                    )}

                    {rep.status === 'pending' && (
                      <button
                        type="button"
                        disabled={busyId === rep.id}
                        onClick={() => handleDismiss(rep)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3.5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ar' ? 'حفظ البلاغ دون إجراء' : 'Dismiss Report'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
