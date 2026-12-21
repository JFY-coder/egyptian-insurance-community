import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  MailWarning,
  Menu,
  Settings,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../shared/BrandLogo';
import { MemberAvatar } from '../profiles/MemberAvatar';
import { NavIcon } from './NavIcon';
import { NotificationsBell } from './NotificationsBell';
import { NAVIGATION_TABS } from '../../utils/navigation';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../hooks/useAuth';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, lang, toggleLanguage } = useLanguage();
  const { isAuthenticated, isEmailVerified, isModerator, displayName, avatarUrl, user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      {/* Top Institutional Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-3">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="focus:outline-none rounded-xl"
          >
            <BrandLogo size="md" showSubtitle={true} />
          </Link>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center gap-2">
            {isModerator && (
              <>
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : 'text-navy-900 bg-slate-100 hover:bg-slate-200'
                    }`
                  }
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-teal-700" />
                  <span>{lang === 'ar' ? 'الإدارة' : 'Admin'}</span>
                </NavLink>

                <NavLink
                  to="/moderation"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-amber-100 text-amber-950 ring-1 ring-amber-600/25'
                        : 'text-amber-800 bg-amber-50/70 hover:bg-amber-100/80'
                    }`
                  }
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
                  <span>{lang === 'ar' ? 'الإشراف' : 'Moderation'}</span>
                </NavLink>
              </>
            )}

            <NavLink
              to="/members"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-600/20'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Users className="w-3.5 h-3.5 text-teal-700" />
              <span>{lang === 'ar' ? 'دليل الأعضاء' : 'Members'}</span>
            </NavLink>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-teal-700" />
              <span>{t.nav.switchLang}</span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2 ps-2 border-s border-slate-200">
                <NotificationsBell />

                <div className="flex items-center gap-2 rounded-xl bg-slate-50 ps-2 pe-3 py-1.5 ring-1 ring-slate-200/80">
                  <Link
                    to={user?.id ? `/members/${user.id}` : '/profile/edit'}
                    className="flex items-center gap-2 hover:opacity-90"
                    title={lang === 'ar' ? 'عرض ملفي العام' : 'View my public profile'}
                  >
                    <MemberAvatar name={displayName} avatarUrl={avatarUrl} size="xs" />
                    <div className="text-xs leading-tight">
                      <p className="font-semibold text-navy-900 max-w-32 truncate">
                        {displayName}
                      </p>
                      {isEmailVerified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          {t.nav.verified}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                          <MailWarning className="w-3 h-3" />
                          {t.nav.unverified}
                        </span>
                      )}
                    </div>
                  </Link>

                  <Link
                    to="/profile/edit"
                    className="ms-1 p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-200/70 transition-colors"
                    title={lang === 'ar' ? 'تعديل ملفي والخصوصية' : 'Edit Profile & Privacy'}
                    aria-label={lang === 'ar' ? 'تعديل ملفي والخصوصية' : 'Edit Profile & Privacy'}
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.nav.logout}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 ps-1">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-100 transition-colors"
                >
                  <LogIn className="w-4 h-4 text-slate-600" />
                  <span>{t.nav.login}</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{t.nav.register}</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-1.5">
            <NotificationsBell />
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
            >
              <Globe className="w-3.5 h-3.5 text-teal-700" />
              <span>{t.nav.switchLang}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl p-2 text-navy-900 hover:bg-slate-100 focus:outline-none"
              aria-expanded={mobileOpen}
              aria-label={t.nav.menu}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Six-Tab Primary Navigation Bar (Desktop & Tablet) */}
      <nav
        aria-label={t.nav.menu}
        className="hidden md:block bg-slate-50/80 border-t border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs lg:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-navy-900 text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-slate-200/60 hover:text-navy-900'
                  }`
                }
              >
                <Home className="w-4 h-4" />
                <span>{t.nav.home}</span>
              </NavLink>
            </li>

            {NAVIGATION_TABS.map((tab) => {
              const isPending = tab.status === 'pending';
              return (
                <li key={tab.id}>
                  <NavLink
                    to={tab.path}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs lg:text-sm font-semibold whitespace-nowrap transition-colors ${
                        isActive
                          ? isPending
                            ? 'bg-slate-700 text-white'
                            : 'bg-navy-900 text-white shadow-2xs'
                          : isPending
                          ? 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700 border border-dashed border-slate-300/90'
                          : 'text-slate-700 hover:bg-slate-200/60 hover:text-navy-900'
                      }`
                    }
                  >
                    <NavIcon name={tab.icon} className="w-4 h-4 flex-shrink-0" />
                    <span>{tab.label[lang]}</span>
                    {isPending && (
                      <span className="rounded-full bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[10px] font-bold">
                        {t.nav.pendingBadge}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white shadow-lg">
          <div className="px-4 py-4 space-y-4">
            <ul className="space-y-1">
              <li>
                <NavLink
                  to="/"
                  end
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  <Home className="w-4 h-4" />
                  <span>{t.nav.home}</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/members"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-navy-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  <Users className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'دليل الأعضاء' : 'Members Directory'}</span>
                </NavLink>
              </li>

              {isModerator && (
                <>
                  <li>
                    <NavLink
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                          isActive
                            ? 'bg-navy-900 text-white'
                            : 'text-navy-900 bg-slate-100 hover:bg-slate-200'
                        }`
                      }
                    >
                      <LayoutDashboard className="w-4 h-4 text-teal-700" />
                      <span>{lang === 'ar' ? 'لوحة الإدارة' : 'Admin Dashboard'}</span>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/moderation"
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                          isActive
                            ? 'bg-amber-600 text-white'
                            : 'text-amber-900 bg-amber-50 hover:bg-amber-100'
                        }`
                      }
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'لوحة الإشراف' : 'Moderation Queue'}</span>
                    </NavLink>
                  </li>
                </>
              )}

              {NAVIGATION_TABS.map((tab) => {
                const isPending = tab.status === 'pending';
                return (
                  <li key={tab.id}>
                    <NavLink
                      to={tab.path}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                          isActive
                            ? 'bg-navy-900 text-white'
                            : isPending
                            ? 'text-slate-500 border border-dashed border-slate-300'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <NavIcon name={tab.icon} className="w-4 h-4" />
                        <span>{tab.label[lang]}</span>
                      </span>
                      {isPending && (
                        <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[11px] font-bold">
                          {t.nav.pendingBadge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>

            <div className="pt-3 border-t border-slate-200">
              {isAuthenticated ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between bg-slate-50 rounded-xl p-3">
                    <Link
                      to={user?.id ? `/members/${user.id}` : '/profile/edit'}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5"
                    >
                      <MemberAvatar name={displayName} avatarUrl={avatarUrl} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{displayName}</p>
                        <p className="text-xs text-slate-500">{user?.email}</p>
                      </div>
                    </Link>
                    {isEmailVerified ? (
                      <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                        {t.nav.verified}
                      </span>
                    ) : (
                      <Link
                        to="/verify-email"
                        onClick={() => setMobileOpen(false)}
                        className="text-xs font-medium text-amber-800 bg-amber-100 px-2 py-1 rounded-full"
                      >
                        {t.nav.verifyEmail}
                      </Link>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/profile/edit"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2 text-xs font-semibold text-navy-900"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'تعديل ملفي' : 'Edit Profile'}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/60 py-2 text-xs font-semibold text-red-700"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t.nav.logout}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-navy-900"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{t.nav.login}</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{t.nav.register}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
