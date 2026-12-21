import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailWarning, CheckCircle2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { formatAuthError } from './authErrors';

export function EmailVerificationBanner() {
  const { isAuthenticated, isEmailVerified, user, resendVerificationEmail } = useAuth();
  const { lang } = useLanguage();
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  if (!isAuthenticated || isEmailVerified) {
    return null;
  }

  const handleResend = async () => {
    setSending(true);
    setFeedback(null);
    const { error } = await resendVerificationEmail(user?.email);
    setSending(false);

    if (error) {
      setFeedback({ type: 'error', text: formatAuthError(error, lang) });
    } else {
      setFeedback({
        type: 'success',
        text:
          lang === 'ar'
            ? 'تم إعادة إرسال رابط التفعيل إلى بريدك الإلكتروني.'
            : 'Verification link resent to your inbox.',
      });
    }
  };

  return (
    <div className="bg-teal-950 text-white border-b border-teal-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5">
          <MailWarning className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <p>
              {lang === 'ar' ? (
                <>
                  حسابك (<span className="font-mono text-teal-200">{user?.email}</span>) بانتظار تأكيد البريد الإلكتروني لتفعيل النشر والتعليق والانضمام للفرق.
                </>
              ) : (
                <>
                  Please verify your email (<span className="font-mono text-teal-200">{user?.email}</span>) to unlock posting, commenting, and joining teams.
                </>
              )}
            </p>
            {feedback && (
              <p
                className={`mt-1 inline-flex items-center gap-1.5 text-xs ${
                  feedback.type === 'success' ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {feedback.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5" />}
                {feedback.text}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${sending ? 'animate-spin' : ''}`} />
            {lang === 'ar' ? 'إعادة إرسال الرابط' : 'Resend Link'}
          </button>
          <Link
            to="/verify-email"
            className="rounded-lg bg-teal-600 hover:bg-teal-500 px-3 py-1.5 text-xs font-medium text-white transition-colors"
          >
            {lang === 'ar' ? 'تفاصيل التفعيل' : 'Verification Help'}
          </Link>
        </div>
      </div>
    </div>
  );
}
