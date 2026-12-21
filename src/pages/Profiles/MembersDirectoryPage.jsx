import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserCheck, UserPlus, Users } from 'lucide-react';
import { fetchPublicDirectory } from '../../features/profiles/profileService';
import { MEMBER_TYPES } from '../../features/profiles/profileConstants';
import { INSURANCE_SPECIALTIES } from '../../utils/navigation';
import { MemberCard } from '../../components/profiles/MemberCard';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function MembersDirectoryPage() {
  const { lang } = useLanguage();
  const { isAuthenticated, user } = useAuth();

  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [memberType, setMemberType] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      fetchPublicDirectory({ search, specialty, memberType }).then(({ profiles }) => {
        if (!active) return;
        setMembers(profiles);
        setLoading(false);
      });
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, specialty, memberType]);

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <Badge variant="teal">
              <Users className="w-3.5 h-3.5" />
              {lang === 'ar' ? 'دليل المجتمع المهني العام' : 'Public Community Directory'}
            </Badge>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
              {lang === 'ar'
                ? 'أعضاء مجتمع التأمين المصري'
                : 'Egyptian Insurance Community Members'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'ar'
                ? 'تعرّف على الزملاء العاملين والطلاب والمهتمين بقطاع التأمين في مصر وفق إعدادات الخصوصية التي يختارها كل عضو.'
                : 'Connect with insurance practitioners, students, and newcomers across Egypt.'}
            </p>
          </div>

          <div className="flex-shrink-0">
            {isAuthenticated && user?.id ? (
              <Link
                to="/profile/edit"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2.5 shadow-2xs transition-colors"
              >
                <UserCheck className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تحديث ملفي الشخصي' : 'Update My Profile'}</span>
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5 shadow-2xs transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'أنشئ ملفك الشخصي مجاناً' : 'Create Your Profile'}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث بالاسم أو المسمى الوظيفي أو النبذة...'
                  : 'Search by name, title, or bio...'
              }
              className="w-full rounded-xl border border-slate-300 ps-10 pe-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="">
                {lang === 'ar' ? 'كل التخصصات التأمينية' : 'All Insurance Specialties'}
              </option>
              {INSURANCE_SPECIALTIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={memberType}
              onChange={(e) => setMemberType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="">
                {lang === 'ar' ? 'كل فئات الأعضاء' : 'All Member Types'}
              </option>
              {MEMBER_TYPES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">
            {lang === 'ar' ? 'جاري تحميل قائمة الأعضاء...' : 'Loading community members...'}
          </div>
        ) : members.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 ring-1 ring-slate-200/80 text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-lg text-navy-900">
              {search || specialty || memberType
                ? lang === 'ar'
                  ? 'لا توجد ملفات شخصية مطابقة لخيارات البحث'
                  : 'No profiles match your current filters'
                : lang === 'ar'
                ? 'كن من أوائل الأعضاء المؤسسين في دليل مجتمع التأمين المصري!'
                : 'Be among the founding members in the Egyptian Insurance Community directory!'}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {lang === 'ar'
                ? 'بمجرد تسجيل حسابك ستظهر بطاقتك التعريفية هنا تلقائياً مع إمكانية تخصيص معلوماتك المهنية وخصوصيتها في أي وقت.'
                : 'Create your member account to appear in the community directory with full control over your public fields.'}
            </p>
            {!isAuthenticated && (
              <div className="pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'انضم كعضو مؤسس الآن' : 'Join Now'}</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {members.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
