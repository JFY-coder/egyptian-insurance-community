import { useLanguage } from '../../hooks/useLanguage';
import { LOGO_SRC } from './BrandLogo';

/**
 * Branded waiting indicator: shield logo with an orbiting ring and a pulsing check mark.
 */
export function BrandLoader({ fullscreen = false, label, size = 'md' }) {
  const { lang } = useLanguage();
  const dimension = size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';
  const text = label ?? (lang === 'ar' ? 'جاري التحميل...' : 'Loading...');

  const content = (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-4">
      <div className={`relative ${dimension}`}>
        <span className="absolute inset-0 rounded-full bg-teal-600/10 eic-loader-pulse" />
        <span className="absolute inset-0 rounded-full border-[3px] border-slate-200" />
        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-teal-600 border-e-amber-400 eic-loader-spin" />
        <img
          src={LOGO_SRC}
          alt=""
          aria-hidden="true"
          className="absolute inset-[18%] w-[64%] h-[64%] object-contain eic-loader-check"
        />
      </div>
      {text && <p className="text-sm font-semibold text-slate-500">{text}</p>}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">{content}</div>
    );
  }

  return <div className="py-20 flex items-center justify-center">{content}</div>;
}
