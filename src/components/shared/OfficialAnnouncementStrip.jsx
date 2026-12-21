import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Sparkles, X } from 'lucide-react';
import { fetchActiveAnnouncements } from '../../features/administration';
import { useLanguage } from '../../hooks/useLanguage';

export function OfficialAnnouncementStrip() {
  const { lang } = useLanguage();
  const [announcement, setAnnouncement] = useState(null);
  const [dismissedId, setDismissedId] = useState(() => {
    try {
      return sessionStorage.getItem('eic_dismissed_announcement') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    let active = true;
    fetchActiveAnnouncements().then(({ announcements }) => {
      if (!active || !announcements || announcements.length === 0) return;
      setAnnouncement(announcements[0]);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!announcement || String(announcement.id) === String(dismissedId)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissedId(String(announcement.id));
    try {
      sessionStorage.setItem('eic_dismissed_announcement', String(announcement.id));
    } catch {
      // Ignore storage errors
    }
  };

  const isImportant = announcement.announcement_type === 'important';
  const isCelebration = announcement.announcement_type === 'celebration';

  const barClasses = isImportant
    ? 'bg-amber-900 text-white border-b border-amber-700'
    : isCelebration
    ? 'bg-gradient-to-r from-navy-950 via-teal-900 to-navy-950 text-white border-b border-teal-700/60'
    : 'bg-navy-900 text-white border-b border-navy-800';

  const title =
    lang === 'ar'
      ? announcement.title_ar
      : announcement.title_en || announcement.title_ar;
  const body =
    lang === 'ar'
      ? announcement.body_ar
      : announcement.body_en || announcement.body_ar;
  const ctaLabel =
    lang === 'ar'
      ? announcement.action_label_ar
      : announcement.action_label_en || announcement.action_label_ar;

  return (
    <div className={barClasses}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          {isCelebration ? (
            <Sparkles className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <Megaphone className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5 sm:mt-0" />
          )}
          <p className="leading-snug">
            <strong className="font-bold text-amber-300">{title}:</strong>{' '}
            <span className="text-slate-100">{body}</span>
            {announcement.action_url && ctaLabel && (
              <>
                {' '}
                {announcement.action_url.startsWith('/') ? (
                  <Link
                    to={announcement.action_url}
                    className="inline-block underline font-semibold text-teal-200 hover:text-white ms-1"
                  >
                    {ctaLabel}
                  </Link>
                ) : (
                  <a
                    href={announcement.action_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block underline font-semibold text-teal-200 hover:text-white ms-1"
                  >
                    {ctaLabel}
                  </a>
                )}
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex-shrink-0"
          aria-label={lang === 'ar' ? 'إغلاق الإعلان' : 'Dismiss announcement'}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
