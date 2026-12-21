import { useState } from 'react';
import { AlertCircle, CheckCircle2, Flag, X } from 'lucide-react';
import { REPORT_REASONS } from '../../features/community/communityConstants';
import { submitContentReport } from '../../features/community/communityService';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function ReportContentModal({ isOpen, onClose, postId = null, commentId = null }) {
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setStatus(null);
    setDetails('');
    setReason('spam');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) return;

    setSubmitting(true);
    setStatus(null);
    const { error } = await submitContentReport({
      reporterId: user.id,
      postId,
      commentId,
      reason,
      details,
    });
    setSubmitting(false);

    if (error) {
      setStatus({
        type: 'error',
        text:
          error.message ||
          (lang === 'ar'
            ? 'تعذر إرسال البلاغ. تأكد من تفعيل بريدك الإلكتروني.'
            : 'Could not submit report.'),
      });
      return;
    }

    setStatus({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم استلام بلاغك بنجاح وسيقوم فريق الإشراف بمراجعته.'
          : 'Thank you. Your report has been submitted for moderator review.',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-red-600" />
            <h2 className="font-display font-bold text-base text-navy-900">
              {lang === 'ar' ? 'الإبلاغ عن محتوى مخالف' : 'Report Inappropriate Content'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {status?.type === 'success' ? (
            <div className="text-center space-y-4 py-2">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-700">{status.text}</p>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl bg-navy-900 text-white px-5 py-2 text-sm font-semibold cursor-pointer"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {status?.type === 'error' && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{status.text}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'سبب الإبلاغ' : 'Reason for report'}
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r[lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'توضيح إضافي (اختياري)' : 'Additional context (Optional)'}
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  dir="auto"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'أضف أي ملاحظات تساعد المشرفين في المراجعة...'
                      : 'Add brief details to assist moderators...'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? lang === 'ar'
                      ? 'جاري الإرسال...'
                      : 'Submitting...'
                    : lang === 'ar'
                    ? 'إرسال البلاغ'
                    : 'Submit Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
