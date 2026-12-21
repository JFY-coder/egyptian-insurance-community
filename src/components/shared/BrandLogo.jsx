import { useLanguage } from '../../hooks/useLanguage';

export const LOGO_SRC = `${import.meta.env.BASE_URL}logo.jpg`;

export function BrandLogo({ size = 'md', showSubtitle = true, light = false }) {
  const { t } = useLanguage();

  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSizes[size] || iconSizes.md} flex-shrink-0 rounded-xl bg-white p-1 shadow-sm ring-1 ${
          light ? 'ring-white/30' : 'ring-slate-200'
        } overflow-hidden`}
      >
        <img
          src={LOGO_SRC}
          alt={t.brandName}
          className="h-full w-full object-contain"
          draggable="false"
        />
      </div>

      <div className="flex flex-col">
        <span
          className={`font-display font-bold tracking-tight leading-tight ${
            size === 'lg' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
          } ${light ? 'text-white' : 'text-navy-900'}`}
        >
          {t.brandName}
        </span>
        {showSubtitle && (
          <span
            className={`text-xs leading-snug ${
              light ? 'text-slate-300' : 'text-slate-500'
            } hidden sm:block`}
          >
            {t.brandSubtitle}
          </span>
        )}
      </div>
    </div>
  );
}
