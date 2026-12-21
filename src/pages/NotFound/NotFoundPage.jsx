import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Home, Search, Undo2 } from 'lucide-react';
import { NAVIGATION_TABS } from '../../utils/navigation';
import { NavIcon } from '../../components/navigation/NavIcon';
import { LOGO_SRC } from '../../components/shared/BrandLogo';
import { useLanguage } from '../../hooks/useLanguage';

export function NotFoundPage() {
  const { lang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const Forward = isRTL ? ArrowLeft : ArrowRight;

  const quickLinks = NAVIGATION_TABS.filter((t) => t.status === 'active');

  return (
    <section className="relative overflow-hidden bg-community-pattern text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
        <div className="flex flex-col items-center text-center space-y-6">
          {/* 404 with shield as the zero */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 font-display font-extrabold leading-none select-none" dir="ltr" aria-label="404">
            <span className="text-7xl sm:text-9xl text-white/90">4</span>
            <span className="relative w-20 h-24 sm:w-32 sm:h-36 flex items-center justify-center eic-float">
              <span className="w-full h-full rounded-3xl bg-white p-2.5 shadow-xl ring-4 ring-white/20 flex items-center justify-center">
                <img src={LOGO_SRC} alt="" className="w-full h-full object-contain" draggable="false" />
              </span>
            </span>
            <span className="text-7xl sm:text-9xl text-white/90">4</span>
          </div>

          <div className="space-y-3 max-w-xl">
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">
              {lang === 'ar' ? 'عذراً، هذه الصفحة غير مغطاة بوثيقتنا!' : 'This page is outside our coverage'}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {lang === 'ar'
                ? 'الرابط الذي طلبته غير موجود أو تم نقله. يمكنك العودة للرئيسية أو الانتقال مباشرة إلى أحد أقسام المجتمع.'
                : 'The page you requested does not exist or has moved. Head back home or jump straight to a community section.'}
            </p>
            <p className="text-xs font-mono text-teal-200/80 break-all" dir="ltr">
              {location.pathname}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold px-6 py-3 text-sm shadow-sm transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
            </Link>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 ring-1 ring-white/25 text-white font-semibold px-5 py-3 text-sm transition-colors cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الصفحة السابقة' : 'Go Back'}</span>
            </button>
            <Link
              to="/members"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 ring-1 ring-white/25 text-white font-semibold px-5 py-3 text-sm transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>{lang === 'ar' ? 'دليل الأعضاء' : 'Members Directory'}</span>
            </Link>
          </div>
        </div>

        {/* Quick section links */}
        <div className="mt-14">
          <h2 className="text-center text-xs font-bold uppercase tracking-wider text-teal-200 mb-4">
            {lang === 'ar' ? 'ربما تبحث عن' : 'You may be looking for'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {quickLinks.map((tab) => (
              <Link
                key={tab.id}
                to={tab.path}
                className="group flex items-center justify-between gap-3 rounded-2xl bg-white/5 hover:bg-white/10 ring-1 ring-white/15 hover:ring-teal-300/60 p-4 transition-all"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                    <NavIcon name={tab.icon} className="w-4 h-4 text-amber-300" />
                  </span>
                  <span className="text-sm font-semibold truncate">{tab.label[lang]}</span>
                </span>
                <Forward className="w-4 h-4 text-teal-200 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
