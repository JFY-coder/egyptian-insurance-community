import { Check, Minus, Shield } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

const CAPABILITIES = [
  {
    ar: 'تصفح المنشورات والفرص العامة',
    en: 'Browse public posts & resources',
    visitor: true,
    member: true,
    moderator: true,
  },
  {
    ar: 'عرض الملفات الشخصية العامة',
    en: 'View public member profiles',
    visitor: true,
    member: true,
    moderator: true,
  },
  {
    ar: 'نشر المواضيع والتعليق والتفاعل (بريد موثق)',
    en: 'Publish posts, comment & react (verified email)',
    visitor: false,
    member: true,
    moderator: true,
  },
  {
    ar: 'الانضمام إلى فرق المتطوعين',
    en: 'Join community volunteer teams',
    visitor: false,
    member: true,
    moderator: true,
  },
  {
    ar: 'الإشراف ومراجعة المحتوى المبلّغ عنه',
    en: 'Moderate content & review reports',
    visitor: false,
    member: false,
    moderator: true,
  },
];

export function RoleAccessMatrix() {
  const { lang } = useLanguage();

  return (
    <div className="bg-white rounded-2xl ring-1 ring-slate-200/80 overflow-hidden">
      <div className="px-5 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-teal-700" />
          <h3 className="font-display font-bold text-sm sm:text-base text-navy-900">
            {lang === 'ar'
              ? 'نموذج الوصول والصلاحيات (محمي عبر Supabase RLS)'
              : 'Membership & Access Model (Enforced via Supabase RLS)'}
          </h3>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm text-start">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/40">
              <th className="py-3 px-5 font-semibold text-start">
                {lang === 'ar' ? 'الصلاحية' : 'Capability'}
              </th>
              <th className="py-3 px-4 font-semibold text-center">
                {lang === 'ar' ? 'زائر عام' : 'Visitor'}
              </th>
              <th className="py-3 px-4 font-semibold text-center">
                {lang === 'ar' ? 'عضو موثق' : 'Verified Member'}
              </th>
              <th className="py-3 px-4 font-semibold text-center">
                {lang === 'ar' ? 'مشرف / مدير' : 'Mod / Admin'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {CAPABILITIES.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                <td className="py-3 px-5 font-medium text-slate-700">{row[lang]}</td>
                {[row.visitor, row.member, row.moderator].map((allowed, colIdx) => (
                  <td key={colIdx} className="py-3 px-4 text-center">
                    {allowed ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-700">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400">
                        <Minus className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
