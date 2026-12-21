import { Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export function PrivacyToggle({ checked, onChange, labelAr, labelEn, hintAr, hintEn, disabled = false }) {
  const { lang } = useLanguage();

  return (
    <label
      className={`flex items-start justify-between gap-4 rounded-xl border p-3.5 transition-colors ${
        disabled
          ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200'
          : checked
          ? 'bg-teal-50/50 border-teal-200/80 cursor-pointer'
          : 'bg-slate-50 border-slate-200/90 cursor-pointer'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {checked ? (
          <Eye className="w-4 h-4 text-teal-700 flex-shrink-0 mt-0.5" />
        ) : (
          <EyeOff className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        )}
        <div>
          <span className="block text-xs sm:text-sm font-semibold text-navy-900">
            {lang === 'ar' ? labelAr : labelEn}
          </span>
          {(hintAr || hintEn) && (
            <span className="block text-xs text-slate-500 mt-0.5">
              {lang === 'ar' ? hintAr : hintEn}
            </span>
          )}
        </div>
      </div>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600 accent-teal-700"
      />
    </label>
  );
}
