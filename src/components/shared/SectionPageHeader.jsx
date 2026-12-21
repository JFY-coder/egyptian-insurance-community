import { NavIcon } from '../navigation/NavIcon';
import { Badge } from './Badge';
import { InteractiveActionButton } from './InteractiveActionButton';
import { useLanguage } from '../../hooks/useLanguage';

export function SectionPageHeader({
  icon,
  badgeAr,
  badgeEn,
  badgeVariant = 'teal',
  titleAr,
  titleEn,
  descriptionAr,
  descriptionEn,
  actionAr,
  actionEn,
  phaseNoteAr,
  phaseNoteEn,
}) {
  const { lang } = useLanguage();

  return (
    <div className="bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4 max-w-3xl">
          <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
            <NavIcon name={icon} className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <Badge variant={badgeVariant}>
              {lang === 'ar' ? badgeAr : badgeEn}
            </Badge>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
              {lang === 'ar' ? titleAr : titleEn}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'ar' ? descriptionAr : descriptionEn}
            </p>
          </div>
        </div>

        {actionAr && (
          <div className="flex-shrink-0">
            <InteractiveActionButton
              labelAr={actionAr}
              labelEn={actionEn}
              phaseNoteAr={phaseNoteAr}
              phaseNoteEn={phaseNoteEn}
            />
          </div>
        )}
      </div>
    </div>
  );
}
