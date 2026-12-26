import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { INSURANCE_SPECIALTIES } from '../../utils/navigation';
import { formatAuthError } from './authErrors';
import { GoogleSignInButton } from './GoogleSignInButton';

export function RegisterPage() {
  const { signUp } = useAuth();
  const { t, lang, isRTL } = useLanguage();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!displayName.trim()) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال الاسم الظاهر في المجتمع.'
          : 'Please enter your community display name.'
      );
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال بريد إلكتروني صحيح.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    if (password.length < 8) {
      setErrorMsg(
        lang === 'ar'
          ? 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.'
          : 'Password must be at least 8 characters long.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(
        lang === 'ar'
          ? 'كلمتا المرور غير متطابقتين.'
          : 'Passwords do not match.'
      );
      return;
    }

    setSubmitting(true);
    const { data, error } = await signUp({
      email,
      password,
      displayName,
      specialty,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(formatAuthError(error, lang));
      return;
    }

    // Redirect to verification instructions page so member knows to confirm their email
    navigate('/verify-email', {
      state: {
        email: email.trim(),
        justRegistered: true,
        autoConfirmed: Boolean(data?.user?.email_confirmed_at),
      },
    });
  };

  return (
    <div className="min-h-[calc(100vh-11rem)] py-10 sm:py-14 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-lg">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-navy-900 mb-6 transition-colors"
        >
          <BackArrow className="w-4 h-4" />
          <span>{lang === 'ar' ? 'العودة إلى الصفحة الرئيسية' : 'Back to Homepage'}</span>
        </Link>

        <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/80 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-navy-900">
                {t.auth.registerTitle}
              </h1>
              <p className="text-xs text-slate-500">{t.brandName}</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            {t.auth.registerSubtitle}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p>{errorMsg}</p>
            </div>
          )}

          <GoogleSignInButton onError={setErrorMsg} />

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="reg-display-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {t.auth.displayNameLabel} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  id="reg-display-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.auth.displayNamePlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {t.auth.emailLabel} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  id="reg-email"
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
              <label
                htmlFor="reg-specialty"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {t.auth.specialtyLabel}
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <select
                  id="reg-specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white ps-10 pe-8 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  <option value="">{t.auth.specialtyPlaceholder}</option>
                  {INSURANCE_SPECIALTIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {lang === 'ar'
                  ? 'المعلومات المهنية التفصيلية اختيارية ويمكنك استكمالها أو التحكم بخصوصيتها لاحقاً.'
                  : 'Detailed professional profile fields are optional and can be customized later.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {t.auth.passwordLabel} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full rounded-xl border border-slate-300 bg-white ps-10 pe-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {t.auth.confirmPasswordLabel} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold py-2.5 px-4 text-sm shadow-xs transition-colors disabled:opacity-60 cursor-pointer mt-2"
            >
              {submitting
                ? lang === 'ar'
                  ? 'جاري إنشاء الحساب...'
                  : 'Creating account...'
                : t.auth.registerButton}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
            {t.auth.haveAccount}{' '}
            <Link
              to="/login"
              className="font-semibold text-navy-900 hover:text-teal-700"
            >
              {t.auth.signInNow}
            </Link>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <span>
            {lang === 'ar'
              ? 'يتطلب استخدام الميزات التفاعلية (النشر والتعليق) تأكيد بريدك الإلكتروني بعد التسجيل.'
              : 'Interactive community features require verifying your email address after sign-up.'}
          </span>
        </p>
      </div>
    </div>
  );
}
