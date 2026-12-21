import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Eye } from 'lucide-react';
import { BrandLogo } from '../shared/BrandLogo';
import { NAVIGATION_TABS } from '../../utils/navigation';
import { useLanguage } from '../../hooks/useLanguage';

export function Footer() {
  const { t, lang } = useLanguage();

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo size="md" showSubtitle={true} light={true} />
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              {t.footer.about}
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-display font-bold text-white mb-3.5">
              {t.footer.sectionsTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              {NAVIGATION_TABS.map((tab) => (
                <li key={tab.id}>
                  <Link
                    to={tab.path}
                    className="text-slate-400 hover:text-teal-300 transition-colors inline-flex items-center gap-2"
                  >
                    <span>{tab.label[lang]}</span>
                    {tab.status === 'pending' && (
                      <span className="text-[10px] rounded-full bg-navy-800 text-amber-300 px-2 py-0.5">
                        {t.nav.pendingBadge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-display font-bold text-white mb-3.5">
              {t.footer.accessTitle}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <Eye className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                <span>{t.footer.publicAccess}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>{t.footer.verifiedNote}</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>{t.footer.rlsNote}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <Link to="/members" className="hover:text-slate-300 transition-colors">
              {lang === 'ar' ? 'دليل الأعضاء' : 'Members Directory'}
            </Link>
            <Link to="/login" className="hover:text-slate-300 transition-colors">
              {t.nav.login}
            </Link>
            <Link to="/register" className="hover:text-slate-300 transition-colors">
              {t.nav.register}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
