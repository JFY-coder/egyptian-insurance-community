import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { formatAuthError } from './authErrors';

export function ForgotPasswordPage() {
  const { requestPasswordReset, updatePassword, isAuthenticated } = useAuth();
  const { lang } = useLanguage();
  const [searchParams] = useSearchParams();

  const isResetMode = searchParams.get('mode') === 'reset' && isAuthenticated;

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleRequestLink = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!email.trim()) {
      setStatus({
        type: 'error',
        text: lang === 'ar' ? 'يرجى إدخال بريدك الإلكتروني.' : 'Please enter your email address.',
      });
      return;
    }

    setSubmitting(true);
    const { error } = await requestPasswordReset(email);
    setSubmitting(false);

    if (error) {
      setStatus({ type: 'error', text: formatAuthError(error, lang) });
    } else {
      setStatus({
        type: 'success',
        text:
          lang === 'ar'
            ? 'إذا كان هذا البريد مسجلاً لدينا، فستصلك رسالة تحتوي على رابط إعادة تعيين كلمة المرور.'
            : 'If an account exists for this email, a password reset link has been sent.',
      });
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (newPassword.length < 8) {
      setStatus({
        type: 'error',
        text:
          lang === 'ar'
            ? 'يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.'
            : 'New password must be at least 8 characters.',
      });
      return;
    }

    setSubmitting(true);
    const { error } = await updatePassword(newPassword);
    setSubmitting(false);

    if (error) {
      setStatus({ type: 'error', text: formatAuthError(error, lang) });
    } else {
      setStatus({
        type: 'success',
        text:
          lang === 'ar'
            ? 'تم تحديث كلمة المرور بنجاح! يمكنك متابعة استخدام حسابك.'
            : 'Password updated successfully!',
      });
      setNewPassword('');
    }
  };

  return (
    <div className="min-h-[calc(100vh-11rem)] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/80 p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-navy-900 text-white flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-navy-900">
              {isResetMode
                ? lang === 'ar'
                  ? 'تعيين كلمة مرور جديدة'
                  : 'Set New Password'
                : lang === 'ar'
                ? 'استعادة كلمة المرور'
                : 'Reset Your Password'}
            </h1>
          </div>
        </div>

        {status && (
          <div
            className={`mb-5 rounded-xl p-3.5 text-sm flex items-start gap-2.5 ${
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

        {isResetMode ? (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {lang === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  id="new-password"
                  type="password"
                  dir="ltr"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 ps-10 pe-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold py-2.5 px-4 text-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? lang === 'ar'
                  ? 'جاري الحفظ...'
                  : 'Updating...'
                : lang === 'ar'
                ? 'حفظ كلمة المرور الجديدة'
                : 'Save New Password'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestLink} className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'ar'
                ? 'أدخل بريدك الإلكتروني المسجل وسنرسل إليك رابطاً آمناً لإعادة تعيين كلمة المرور.'
                : 'Enter your registered email address and we will send you a password reset link.'}
            </p>
            <div>
              <label
                htmlFor="reset-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  id="reset-email"
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-300 ps-10 pe-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold py-2.5 px-4 text-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? lang === 'ar'
                  ? 'جاري الإرسال...'
                  : 'Sending...'
                : lang === 'ar'
                ? 'إرسال رابط الاستعادة'
                : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm">
          <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            {lang === 'ar' ? 'العودة إلى تسجيل الدخول' : 'Back to Sign In'}
          </Link>
        </div>
      </div>
    </div>
  );
}
