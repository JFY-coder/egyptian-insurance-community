import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Edit3,
  ExternalLink,
  EyeOff,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { fetchPublicProfileById } from '../../features/profiles/profileService';
import {
  getCityLabel,
  getMemberTypeInfo,
  getSpecialtyLabel,
} from '../../features/profiles/profileConstants';
import { MemberAvatar } from '../../components/profiles/MemberAvatar';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function PublicProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { lang, isRTL } = useLanguage();
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const isOwnProfile = Boolean(user?.id && user.id === id);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchPublicProfileById(id).then(({ profile: data }) => {
      if (!active) return;
      setProfile(data);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        {lang === 'ar' ? 'جاري تحميل الملف الشخصي...' : 'Loading member profile...'}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
          <EyeOff className="w-7 h-7" />
        </div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-navy-900">
          {lang === 'ar'
            ? 'الملف الشخصي غير متاح أو خاص'
            : 'Profile Unavailable or Set to Private'}
        </h1>
        <p className="text-sm text-slate-600">
          {lang === 'ar'
            ? 'قد يكون العضو قد اختار إخفاء ملفه من الدليل العام أو أن الرابط غير صحيح.'
            : 'This member may have chosen to keep their profile private, or the link is invalid.'}
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            to="/members"
            className="rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
          >
            {lang === 'ar' ? 'تصفح دليل الأعضاء' : 'Browse Members Directory'}
          </Link>
          {isOwnProfile && (
            <Link
              to="/profile/edit"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900"
            >
              {lang === 'ar' ? 'تعديل إعدادات ملفي' : 'Edit My Profile'}
            </Link>
          )}
        </div>
      </div>
    );
  }

  const typeInfo = getMemberTypeInfo(profile.member_type, lang);
  const specialtyLabel = getSpecialtyLabel(profile.insurance_specialty, lang);
  const cityLabel = getCityLabel(profile.city, lang);
  const joinDate = profile.created_at
    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
      }).format(new Date(profile.created_at))
    : '';

  const hasProfessionalDetails = Boolean(
    profile.job_title ||
      profile.company ||
      specialtyLabel ||
      profile.years_of_experience !== null ||
      (profile.certifications && profile.certifications.length > 0) ||
      (profile.interests && profile.interests.length > 0)
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/members"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 transition-colors"
        >
          <BackArrow className="w-4 h-4" />
          <span>{lang === 'ar' ? 'دليل أعضاء المجتمع' : 'Members Directory'}</span>
        </Link>

        {isOwnProfile && (
          <Link
            to="/profile/edit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تعديل ملفي والخصوصية' : 'Edit Profile & Privacy'}</span>
          </Link>
        )}
      </div>

      {isOwnProfile && !profile.is_public && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-950 flex items-center gap-2.5">
          <EyeOff className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <span>
            {lang === 'ar'
              ? 'ملفك الشخصي مضبوط حالياً على «خاص» ولا يظهر للزوار أو في دليل الأعضاء العام (أنت فقط تراه الآن).'
              : 'Your profile is currently hidden from the public directory (visible only to you).'}
          </span>
        </div>
      )}

      {/* Main Identity Card */}
      <div className="bg-white rounded-3xl ring-1 ring-slate-200/90 overflow-hidden shadow-2xs">
        <div className="h-24 sm:h-28 bg-community-pattern" />
        <div className="px-6 sm:px-8 pb-7">
          <div className="-mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <MemberAvatar
              name={profile.display_name}
              avatarUrl={profile.avatar_url}
              size="xl"
              className="ring-4 ring-white shadow-md"
            />

            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/80 text-blue-900 px-3.5 py-2 text-xs font-semibold transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
                {profile.display_name}
              </h1>
              <Badge variant={typeInfo.badge}>{typeInfo.label}</Badge>
            </div>

            {(profile.job_title || profile.company) && (
              <p className="text-sm sm:text-base font-medium text-slate-700 flex flex-wrap items-center gap-2">
                {profile.job_title && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-teal-700" />
                    {profile.job_title}
                  </span>
                )}
                {profile.company && (
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    {profile.company}
                  </span>
                )}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 pt-1">
              {cityLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {cityLabel}
                </span>
              )}
              {joinDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {lang === 'ar' ? `انضم في ${joinDate}` : `Joined ${joinDate}`}
                </span>
              )}
            </div>

            {profile.bio && (
              <p className="pt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {profile.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Optional Professional Credentials Card */}
      {hasProfessionalDetails && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 ring-1 ring-slate-200/90 space-y-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-teal-700" />
            <h2 className="font-display font-bold text-lg text-navy-900">
              {lang === 'ar' ? 'الملف المهني والتخصصي' : 'Professional Background'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {specialtyLabel && (
              <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
                <span className="text-xs text-slate-500 block mb-1">
                  {lang === 'ar' ? 'التخصص التأميني' : 'Insurance Specialty'}
                </span>
                <span className="text-sm font-bold text-navy-900">{specialtyLabel}</span>
              </div>
            )}

            {profile.years_of_experience !== null &&
              profile.years_of_experience !== undefined && (
                <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
                  <span className="text-xs text-slate-500 block mb-1">
                    {lang === 'ar' ? 'سنوات الخبرة' : 'Experience'}
                  </span>
                  <span className="text-sm font-bold text-navy-900 inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-teal-700" />
                    {lang === 'ar'
                      ? `${profile.years_of_experience} سنوات`
                      : `${profile.years_of_experience} years`}
                  </span>
                </div>
              )}
          </div>

          {Array.isArray(profile.certifications) && profile.certifications.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-600" />
                {lang === 'ar' ? 'المؤهلات والشهادات المهنية' : 'Certifications & Qualifications'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="rounded-full bg-amber-50 text-amber-900 ring-1 ring-amber-600/25 px-3.5 py-1 text-xs font-semibold"
                  >
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(profile.interests) && profile.interests.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" />
                {lang === 'ar' ? 'الاهتمامات المهنية' : 'Professional Interests'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full bg-teal-50 text-teal-900 ring-1 ring-teal-600/20 px-3.5 py-1 text-xs font-semibold"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
