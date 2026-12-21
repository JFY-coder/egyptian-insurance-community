import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import {
  fetchMyNotifications,
  markAllMyNotificationsRead,
  markNotificationAsRead,
} from '../../features/administration';
import { formatPostTimestamp } from '../../features/community/communityConstants';
import { MemberAvatar } from '../../components/profiles/MemberAvatar';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function NotificationsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(() => {
    if (!user?.id) return;
    setLoading(true);
    fetchMyNotifications(user.id).then(({ notifications: list }) => {
      setNotifications(list);
      setLoading(false);
    });
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();
    }
  }, [user?.id, loadNotifications]);

  if (!authLoading && !isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: { pathname: '/notifications' } }} />;
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleOpenNotification = async (notif) => {
    if (!notif.is_read) {
      await markNotificationAsRead(notif.id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, is_read: true } : item))
      );
    }
    navigate(notif.target_path || '/');
  };

  const handleMarkAllRead = async () => {
    if (!user?.id || unreadCount === 0) return;
    await markAllMyNotificationsRead(user.id);
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="teal">
            <Bell className="w-3.5 h-3.5" />
            {lang === 'ar' ? 'مركز التنبيهات' : 'Activity Center'}
          </Badge>
          <h1 className="font-display font-bold text-2xl text-navy-900">
            {lang === 'ar' ? 'الإشعارات' : 'Notifications'}
          </h1>
          <p className="text-sm text-slate-600">
            {lang === 'ar'
              ? 'تحديثات التعليقات والتفاعلات وطلبات فرق التطوع والفرص المهنية الخاصة بك.'
              : 'Updates on replies, reactions, volunteer applications, and opportunity approvals.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-semibold text-navy-900 cursor-pointer flex-shrink-0"
          >
            <CheckCheck className="w-4 h-4 text-teal-700" />
            <span>
              {lang === 'ar' ? 'تحديد الكل كمقروء' : 'Mark all as read'} ({unreadCount})
            </span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-14 text-center text-sm text-slate-500">
          {lang === 'ar' ? 'جاري تحميل الإشعارات...' : 'Loading notifications...'}
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 ring-1 ring-slate-200/80 text-center space-y-2">
          <Bell className="w-9 h-9 text-slate-300 mx-auto" />
          <h2 className="font-display font-bold text-lg text-navy-900">
            {lang === 'ar' ? 'لا توجد إشعارات حتى الآن' : 'No notifications yet'}
          </h2>
          <p className="text-sm text-slate-500">
            {lang === 'ar'
              ? 'ستظهر هنا التنبيهات فور تفاعل الأعضاء مع موضوعاتك أو تحديث طلباتك.'
              : 'You will be notified here when members reply to or react to your posts.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const title = lang === 'ar' ? notif.title_ar : notif.title_en;
            const body = lang === 'ar' ? notif.body_ar : notif.body_en;

            return (
              <button
                key={notif.id}
                type="button"
                onClick={() => handleOpenNotification(notif)}
                className={`w-full text-start rounded-2xl p-4 sm:p-5 ring-1 transition-all flex items-start justify-between gap-4 cursor-pointer ${
                  notif.is_read
                    ? 'bg-white ring-slate-200/80 hover:ring-slate-300'
                    : 'bg-teal-50/50 ring-teal-300/80 hover:ring-teal-500/60 shadow-2xs'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <MemberAvatar
                    name={notif.actor?.display_name || 'EIC'}
                    avatarUrl={notif.actor?.avatar_url || ''}
                    size="sm"
                  />
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-bold text-navy-900">
                      {notif.actor?.display_name ? `${notif.actor.display_name} — ` : ''}
                      {title}
                    </p>
                    {body && (
                      <p dir="auto" className="text-xs sm:text-sm text-slate-600 truncate">
                        {body}
                      </p>
                    )}
                    <span className="block text-[11px] text-slate-400">
                      {formatPostTimestamp(notif.created_at, lang)}
                    </span>
                  </div>
                </div>

                {!notif.is_read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600 flex-shrink-0 mt-2" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
