import { Link } from 'react-router-dom';
import { Lock, MailWarning, PlusCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Enforces the membership & email verification rules for interactive actions in the UI.
 * (Database operations are additionally enforced via Supabase RLS policies.)
 */
export function InteractiveActionButton({ labelAr, labelEn, phaseNoteAr, phaseNoteEn }) {
  const { isAuthenticated, isEmailVerified } = useAuth();
  const { lang } = useLanguage();

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5 shadow-xs transition-colors"
      >
        <Lock className="w-4 h-4 text-teal-300" />
        <span>
          {lang === 'ar' ? `سجّل الدخول لـ ${labelAr}` : `Sign in to ${labelEn}`}
        </span>
      </Link>
    );
  }

  if (!isEmailVerified) {
    return (
      <Link
        to="/verify-email"
        className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2.5 shadow-xs transition-colors"
      >
        <MailWarning className="w-4 h-4" />
        <span>
          {lang === 'ar'
            ? 'فعّل بريدك الإلكتروني للمشاركة'
            : 'Verify your email to participate'}
        </span>
      </Link>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled
        title={lang === 'ar' ? phaseNoteAr : phaseNoteEn}
        className="inline-flex items-center gap-2 rounded-xl bg-teal-700/90 text-white text-sm font-semibold px-4 py-2.5 opacity-90 cursor-not-allowed"
      >
        <PlusCircle className="w-4 h-4" />
        <span>{lang === 'ar' ? labelAr : labelEn}</span>
      </button>
      <span className="text-[11px] text-slate-500">
        {lang === 'ar' ? phaseNoteAr : phaseNoteEn}
      </span>
    </div>
  );
}
