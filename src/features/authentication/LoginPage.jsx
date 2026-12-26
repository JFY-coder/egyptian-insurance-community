import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { formatAuthError } from './authErrors';
import { GoogleSignInButton } from './GoogleSignInButton';

export function LoginPage() {
  const { signIn } = useAuth();
  const { t, lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/';
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setNeedsVerificationEmail(false);

    if (!email.trim() || !password) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.'
          : 'Please enter both your email address and password.'
      );
      return;
    }

    setSubmitting(true);
    const { data, error } = await signIn({ email, password });
    setSubmitting(false);

    if (error) {
      if (error.message?.toLowerCase().includes('email not confirmed')) {
        setNeedsVerificationEmail(true);
      }
      setErrorMsg(formatAuthError(error, lang));
      return;
    }

    if (data?.user && !data.user.email_confirmed_at) {
      navigate('/verify-email', { state: { email: email.trim() } });
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-11rem)] py-10 sm:py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-navy-900 mb-6 transition-colors"
        >
          <BackArrow className="w-4 h-4" />
          <span>{lang === 'ar' ? 'العودة إلى الصفحة الرئيسية' : 'Back to Homepage'}</span>
        </Link>

        <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/80 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-xs">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-navy-900">
                {t.nav.login}
              </h1>
              <p className="text-xs text-slate-500">{t.brandName}</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            {t.auth.loginSubtitle}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p>{errorMsg}</p>
                {needsVerificationEmail && (
                  <Link
                    to="/verify-email"
                    state={{ email: email.trim() }}
                    className="inline-block font-semibold text-teal-800 underline hover:text-teal-900"
                  >
                    {lang === 'ar'
                      ? 'إعادة إرسال رابط التفعيل إلى بريدك'
                      : 'Resend verification email'}
                  </Link>
                )}
              </div>
            </div>
          )}

          <GoogleSignInButton redirectPath={redirectTo} onError={setErrorMsg} />

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  {t.auth.passwordLabel}
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  {t.auth.forgotPassword}
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white ps-10 pe-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 -translate-y-1/2 end-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold py-2.5 px-4 text-sm shadow-xs transition-colors disabled:opacity-60 cursor-pointer mt-2"
            >
              {submitting
                ? lang === 'ar'
                  ? 'جاري تسجيل الدخول...'
                  : 'Signing in...'
                : t.auth.loginButton}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
            {t.auth.noAccount}{' '}
            <Link
              to="/register"
              className="font-semibold text-teal-700 hover:text-teal-800"
            >
              {t.auth.createNow}
            </Link>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <span>{t.auth.publicNote}</span>
        </p>
      </div>
    </div>
  );
}
