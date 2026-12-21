import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MailCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { formatAuthError } from './authErrors';

export function VerifyEmailPage() {
  const { user, isEmailVerified, resendVerificationEmail } = useAuth();
  const { lang } = useLanguage();
  const location = useLocation();

  const initialEmail = location.state?.email || user?.email || '';
  const [emailInput, setEmailInput] = useState(initialEmail);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const verified = isEmailVerified || Boolean(location.state?.autoConfirmed);

  const handleResend = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!emailInput.trim()) {
      setStatus({
        type: 'error',
        text:
          lang === 'ar'
            ? 'يرجى كتابة بريدك الإلكتروني لإعادة إرسال رابط التفعيل.'
            : 'Please enter your email address to resend the verification link.',
      });
      return;
    }

    setSending(true);
    const { error } = await resendVerificationEmail(emailInput.trim());
    setSending(false);

    if (error) {
      setStatus({ type: 'error', text: formatAuthError(error, lang) });
    } else {
      setStatus({
        type: 'success',
        text:
          lang === 'ar'
            ? 'تم إرسال رابط التفعيل بنجاح. يرجى مراجعة صندوق الوارد أو مجلد الرسائل غير المرغوبة (Spam).'
            : 'Verification email sent! Please check your inbox and spam folder.',
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-11rem)] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/80 p-6 sm:p-8 text-center">
        {verified ? (
          <>
            <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 ring-1 ring-emerald-600/20">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-navy-900 mb-2">
              {lang === 'ar'
                ? 'تم تفعيل بريدك الإلكتروني بنجاح!'
                : 'Your Email Is Verified!'}
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              {lang === 'ar'
                ? 'أهلاً بك عضواً مفعلاً في مجتمع التأمين المصري. يمكنك الآن المشاركة في النقاشات والانضمام إلى المبادرات التطوعية.'
                : 'Welcome to the Egyptian Insurance Community. Your account is now verified for interactive community features.'}
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold px-6 py-2.5 text-sm transition-colors"
            >
              {lang === 'ar' ? 'الانتقال إلى المنصة' : 'Explore the Community'}
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-5 ring-1 ring-teal-600/20">
              <MailCheck className="w-7 h-7" />
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-navy-900 mb-2">
              {lang === 'ar'
                ? 'تأكيد البريد الإلكتروني'
                : 'Verify Your Email Address'}
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              {lang === 'ar' ? (
                <>
                  أرسلنا رسالة تفعيل إلى{' '}
                  {initialEmail ? (
                    <span className="font-mono font-semibold text-navy-900">{initialEmail}</span>
                  ) : (
                    'بريدك الإلكتروني'
                  )}
                  . اضغط على الرابط الموجود في الرسالة لتأكيد حسابك وتفعيل صلاحيات النشر والتفاعل.
                </>
              ) : (
                <>
                  We sent a confirmation link to{' '}
                  {initialEmail ? (
                    <span className="font-mono font-semibold text-navy-900">{initialEmail}</span>
                  ) : (
                    'your email address'
                  )}
                  . Click the link inside the email to activate your member permissions.
                </>
              )}
            </p>

            {status && (
              <div
                className={`mb-5 rounded-xl p-3.5 text-sm text-start flex items-start gap-2.5 ${
                  status.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border border-red-200 text-red-800'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <p>{status.text}</p>
              </div>
            )}

            <form onSubmit={handleResend} className="space-y-3 text-start">
              <label
                htmlFor="verify-email-input"
                className="block text-xs font-medium text-slate-600"
              >
                {lang === 'ar'
                  ? 'لم تصلك الرسالة؟ تحقق من البريد وأعد الإرسال:'
                  : "Didn't receive the email? Confirm address and resend:"}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="verify-email-input"
                  type="email"
                  dir="ltr"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@example.com"
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium px-4 py-2 text-sm transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${sending ? 'animate-spin' : ''}`} />
                  <span>{lang === 'ar' ? 'إعادة الإرسال' : 'Resend Email'}</span>
                </button>
              </div>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-4 text-sm">
              <Link to="/login" className="font-semibold text-navy-900 hover:text-teal-700">
                {lang === 'ar' ? 'صفحة تسجيل الدخول' : 'Back to Sign In'}
              </Link>
              <span className="text-slate-300">•</span>
              <Link to="/" className="text-slate-600 hover:text-navy-900">
                {lang === 'ar' ? 'تصفح المنصة كزائر' : 'Browse Public Content'}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
