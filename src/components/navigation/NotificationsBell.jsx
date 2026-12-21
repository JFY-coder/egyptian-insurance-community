import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function NotificationsBell() {
  const { isAuthenticated, unreadNotificationsCount, refreshNotificationsCount } = useAuth();
  const { lang } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      refreshNotificationsCount();
    }
  }, [isAuthenticated, location.pathname, refreshNotificationsCount]);

  if (!isAuthenticated) return null;

  return (
    <NavLink
      to="/notifications"
      className={({ isActive }) =>
        `relative inline-flex items-center justify-center rounded-xl p-2 transition-colors ${
          isActive
            ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-600/20'
            : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
        }`
      }
      title={lang === 'ar' ? 'الإشعارات' : 'Notifications'}
      aria-label={lang === 'ar' ? 'الإشعارات' : 'Notifications'}
    >
      <Bell className="w-4 h-4" />
      {unreadNotificationsCount > 0 && (
        <span className="absolute -top-1 -end-1 min-w-4.5 h-4.5 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-2xs">
          {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
        </span>
      )}
    </NavLink>
  );
}
