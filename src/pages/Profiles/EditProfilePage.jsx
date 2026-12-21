import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  ExternalLink,
  Plus,
  Save,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { INSURANCE_SPECIALTIES } from '../../utils/navigation';
import {
  EGYPTIAN_GOVERNORATES,
  MEMBER_TYPES,
  SUGGESTED_CERTIFICATIONS,
  SUGGESTED_INTERESTS,
} from '../../features/profiles/profileConstants';
import {
  DEFAULT_PREFERENCES,
  fetchMyAccountBundle,
  saveMyProfileAndPreferences,
  uploadProfileAvatar,
} from '../../features/profiles/profileService';
import { MemberAvatar } from '../../components/profiles/MemberAvatar';
import { PrivacyToggle } from '../../components/profiles/PrivacyToggle';
import { Badge } from '../../components/shared/Badge';

export function EditProfilePage() {
  const { user, isAuthenticated, isLoading: authLoading, refreshProfile, roles } = useAuth();
  const { lang } = useLanguage();
  const fileInputRef = useRef(null);

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    display_name: '',
    avatar_url: '',
    bio: '',
    city: '',
    member_type: 'professional',
    job_title: '',
    company: '',
    insurance_specialty: '',
    years_of_experience: '',
    certifications: [],
    interests: [],
    linkedin_url: '',
    is_public: true,
  });

  const [prefs, setPrefs] = useState(DEFAULT_PREFERENCES);
  const [certInput, setCertInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      setLoadingData(false);
      return undefined;
    }

    setLoadingData(true);
    fetchMyAccountBundle(user.id).then(({ profile, preferences, error }) => {
      if (!active) return;
      if (profile) {
        setForm({
          display_name: profile.display_name || user.user_metadata?.display_name || '',
          avatar_url: profile.avatar_url || '',
          bio: profile.bio || '',
          city: profile.city || '',
          member_type: profile.member_type || 'professional',
          job_title: profile.job_title || '',
          company: profile.company || '',
          insurance_specialty:
            profile.insurance_specialty || user.user_metadata?.insurance_specialty || '',
          years_of_experience:
            profile.years_of_experience === null || profile.years_of_experience === undefined
              ? ''
              : String(profile.years_of_experience),
          certifications: Array.isArray(profile.certifications) ? profile.certifications : [],
          interests: Array.isArray(profile.interests) ? profile.interests : [],
          linkedin_url: profile.linkedin_url || '',
          is_public: profile.is_public !== undefined ? profile.is_public : true,
        });
      } else {
        setForm((prev) => ({
          ...prev,
          display_name:
            user.user_metadata?.display_name || user.email?.split('@')[0] || 'عضو جديد',
          insurance_specialty: user.user_metadata?.insurance_specialty || '',
        }));
      }

      if (preferences) {
        setPrefs(preferences);
      }

      if (error) {
        setFeedback({
          type: 'error',
          text:
            lang === 'ar'
              ? 'تعذر تحميل بعض إعدادات الملف الشخصي. يرجى المحاولة مرة أخرى.'
              : 'Could not load profile preferences.',
        });
      }
      setLoadingData(false);
    });

    return () => {
      active = false;
    };
  }, [user?.id, user?.email, user?.user_metadata, lang]);

  if (!authLoading && !isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: { pathname: '/profile/edit' } }} />;
  }

  const addTagItem = (field, rawValue, clearFn) => {
    const clean = rawValue.trim();
    if (!clean) return;
    setForm((prev) => {
      if (prev[field].includes(clean) || prev[field].length >= 15) return prev;
      return { ...prev, [field]: [...prev[field], clean] };
    });
    if (clearFn) clearFn('');
  };

  const removeTagItem = (field, itemToRemove) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== itemToRemove),
    }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    setFeedback(null);
    setUploadingAvatar(true);

    const { publicUrl, error } = await uploadProfileAvatar(user.id, file);
    setUploadingAvatar(false);

    if (error) {
      let msg =
        lang === 'ar'
          ? 'حدث خطأ أثناء رفع الصورة الشخصية.'
          : 'Failed to upload profile photo.';
      if (error.message === 'INVALID_FILE_TYPE') {
        msg =
          lang === 'ar'
            ? 'يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP فقط.'
            : 'Please select a JPG, PNG, or WEBP image.';
      } else if (error.message === 'FILE_TOO_LARGE') {
        msg =
          lang === 'ar'
            ? 'حجم الصورة يتجاوز الحد الأقصى المسموح به (2 ميجابايت).'
            : 'Image exceeds the 2 MB maximum size limit.';
      }
      setFeedback({ type: 'error', text: msg });
      return;
    }

    setForm((prev) => ({ ...prev, avatar_url: publicUrl }));
    await refreshProfile();
    setFeedback({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم تحديث صورتك الشخصية بنجاح.'
          : 'Profile photo updated successfully.',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (form.display_name.trim().length < 2) {
      setFeedback({
        type: 'error',
        text:
          lang === 'ar'
            ? 'يجب أن يتكون الاسم الظاهر من حرفين على الأقل.'
            : 'Display name must be at least 2 characters.',
      });
      return;
    }

    if (
      form.linkedin_url.trim() &&
      !/^https?:\/\/([a-z0-9-]+\.)?linkedin\.com\/.*/i.test(form.linkedin_url.trim())
    ) {
      setFeedback({
        type: 'error',
        text:
          lang === 'ar'
            ? 'يرجى إدخال رابط LinkedIn صحيح يبدأ بـ https://www.linkedin.com/...'
            : 'Please enter a valid LinkedIn URL starting with https://www.linkedin.com/...',
      });
      return;
    }

    setSaving(true);
    const { error } = await saveMyProfileAndPreferences(user.id, form, prefs);
    setSaving(false);

    if (error) {
      setFeedback({
        type: 'error',
        text:
          lang === 'ar'
            ? `تعذر حفظ التغييرات: ${error.message}`
            : `Could not save changes: ${error.message}`,
      });
      return;
    }

    await refreshProfile();
    setFeedback({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم حفظ ملفك الشخصي وإعدادات الخصوصية بنجاح!'
          : 'Your profile and privacy settings have been saved!',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (authLoading || loadingData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        {lang === 'ar' ? 'جاري تحميل بيانات ملفك الشخصي...' : 'Loading your profile...'}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="teal">
              {lang === 'ar' ? 'إدارة الهوية والخصوصية' : 'Profile & Privacy Settings'}
            </Badge>
            {roles.map((r) => (
              <Badge key={r} variant={r === 'admin' ? 'amber' : r === 'moderator' ? 'indigo' : 'navy'}>
                {r === 'admin'
                  ? lang === 'ar'
                    ? 'مدير المنصة'
                    : 'Admin'
                  : r === 'moderator'
                  ? lang === 'ar'
                    ? 'مشرف'
                    : 'Moderator'
                  : lang === 'ar'
                  ? 'عضو'
                  : 'Member'}
              </Badge>
            ))}
          </div>
          <h1 className="font-display font-bold text-2xl text-navy-900">
            {lang === 'ar' ? 'تعديل ملفي الشخصي' : 'Edit My Member Profile'}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {lang === 'ar'
              ? 'أضف معلوماتك الأساسية والمهنية الاختيارية، وتحكم بدقة فيما يظهر لزوار وأعضاء المجتمع.'
              : 'Customize your basic identity, optional insurance credentials, and field-level visibility.'}
          </p>
        </div>

        {user?.id && (
          <Link
            to={`/members/${user.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-navy-900 transition-colors flex-shrink-0"
          >
            <span>{lang === 'ar' ? 'معاينة ملفي العام' : 'View Public Profile'}</span>
            <ExternalLink className="w-4 h-4 text-teal-700" />
          </Link>
        )}
      </div>

      {feedback && (
        <div
          role="alert"
          className={`rounded-2xl p-4 text-sm flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-red-50 border border-red-200 text-red-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <p className="font-medium">{feedback.text}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Basic Community Identity */}
        <section className="bg-white rounded-2xl p-6 sm:p-7 ring-1 ring-slate-200/80 space-y-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <User className="w-5 h-5 text-teal-700" />
            <h2 className="font-display font-bold text-lg text-navy-900">
              {lang === 'ar' ? '1. المعلومات الأساسية في المجتمع' : '1. Basic Community Identity'}
            </h2>
          </div>

          {/* Avatar Uploader */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50/80 rounded-2xl p-4 ring-1 ring-slate-200/70">
            <MemberAvatar name={form.display_name} avatarUrl={form.avatar_url} size="lg" />
            <div className="space-y-2">
              <p className="text-sm font-semibold text-navy-900">
                {lang === 'ar' ? 'الصورة الشخصية' : 'Profile Photo'}
              </p>
              <p className="text-xs text-slate-500">
                {lang === 'ar'
                  ? 'صيغ مدعومة: JPG، PNG، WEBP — بحد أقصى 2 ميجابايت.'
                  : 'Supported formats: JPG, PNG, WEBP — Max size 2 MB.'}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>
                    {uploadingAvatar
                      ? lang === 'ar'
                        ? 'جاري رفع الصورة...'
                        : 'Uploading...'
                      : lang === 'ar'
                      ? 'رفع صورة جديدة'
                      : 'Upload Photo'}
                  </span>
                </button>
                {form.avatar_url && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, avatar_url: '' }))}
                    className="rounded-xl border border-slate-300 hover:bg-white px-3 py-2 text-xs font-medium text-slate-600 cursor-pointer"
                  >
                    {lang === 'ar' ? 'إزالة الصورة' : 'Remove'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'الاسم الظاهر في المجتمع' : 'Display Name'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={form.display_name}
                onChange={(e) => setForm((prev) => ({ ...prev, display_name: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'الصفة الحالية في القطاع' : 'Member Status'}
              </label>
              <select
                value={form.member_type}
                onChange={(e) => setForm((prev) => ({ ...prev, member_type: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {MEMBER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'المحافظة أو المدينة (اختياري)' : 'City / Governorate (Optional)'}
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                <option value="">
                  {lang === 'ar' ? 'غير محدد' : 'Not specified'}
                </option>
                {EGYPTIAN_GOVERNORATES.map((gov) => (
                  <option key={gov.value} value={gov.value}>
                    {gov[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:pt-6">
              <PrivacyToggle
                checked={prefs.show_city}
                onChange={(val) => setPrefs((prev) => ({ ...prev, show_city: val }))}
                labelAr="إظهار المحافظة في ملفي العام"
                labelEn="Show city on my public profile"
                hintAr="عند الإيقاف لن تظهر محافظتك للزوار أو الأعضاء"
                hintEn="When off, your city is hidden from public visitors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-slate-700">
                {lang === 'ar' ? 'نبذة تعريفية قصيرة (اختياري)' : 'Short Biography (Optional)'}
              </label>
              <span className="text-xs text-slate-400">{form.bio.length} / 600</span>
            </div>
            <textarea
              rows={3}
              maxLength={600}
              value={form.bio}
              onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
              placeholder={
                lang === 'ar'
                  ? 'عرّف أعضاء المجتمع بنفسك، خبراتك، أو اهتماماتك في مجال التأمين...'
                  : 'Introduce yourself, your background, or what interests you in the insurance sector...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </section>

        {/* 2. Optional Professional Profile */}
        <section className="bg-white rounded-2xl p-6 sm:p-7 ring-1 ring-slate-200/80 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <Briefcase className="w-5 h-5 text-teal-700" />
              <div>
                <h2 className="font-display font-bold text-lg text-navy-900">
                  {lang === 'ar'
                    ? '2. الملف المهني التأميني (اختياري بالكامل)'
                    : '2. Optional Professional Insurance Profile'}
                </h2>
                <p className="text-xs text-slate-500">
                  {lang === 'ar'
                    ? 'مناسب للعاملين بالقطاع؛ ويمكن للطلاب والجدد ترك الحقول غير المنطبقة فارغة.'
                    : 'Tailored for practitioners; students and newcomers can leave any field blank.'}
                </p>
              </div>
            </div>
          </div>

          <PrivacyToggle
            checked={prefs.show_professional_info}
            onChange={(val) => setPrefs((prev) => ({ ...prev, show_professional_info: val }))}
            labelAr="إظهار القسم المهني في ملفي الشخصي العام"
            labelEn="Display professional section on my public profile"
            hintAr="يتحكم في إظهار المسمى الوظيفي والتخصص وسنوات الخبرة والشهادات والاهتمامات"
            hintEn="Controls visibility of job title, specialty, experience, certifications, and interests"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'المسمى الوظيفي الحالي' : 'Current Job Title'}
              </label>
              <input
                type="text"
                maxLength={120}
                value={form.job_title}
                onChange={(e) => setForm((prev) => ({ ...prev, job_title: e.target.value }))}
                placeholder={
                  lang === 'ar'
                    ? 'مثال: أخصائي اكتتاب طبي / وسيط تأمين'
                    : 'e.g. Senior Medical Underwriter'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'التخصص التأميني' : 'Insurance Specialty'}
              </label>
              <select
                value={form.insurance_specialty}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, insurance_specialty: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                <option value="">{lang === 'ar' ? 'اختر التخصص...' : 'Select specialty...'}</option>
                {INSURANCE_SPECIALTIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'جهة العمل أو الشركة' : 'Employer or Company'}
              </label>
              <input
                type="text"
                maxLength={120}
                value={form.company}
                onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
                placeholder={
                  lang === 'ar'
                    ? 'اسم شركة التأمين / الوساطة / الـ TPA'
                    : 'Company, Brokerage, or TPA name'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="sm:pt-6">
              <PrivacyToggle
                checked={prefs.show_company}
                disabled={!prefs.show_professional_info}
                onChange={(val) => setPrefs((prev) => ({ ...prev, show_company: val }))}
                labelAr="إظهار اسم جهة العمل للعامة"
                labelEn="Show employer name publicly"
                hintAr="يمكنك إخفاء اسم شركتك مع إبقاء مسماك الوظيفي وتخصصك ظاهرَين"
                hintEn="Hide your employer while still showing your job title and specialty"
              />
            </div>
          </div>

          <div className="max-w-xs">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {lang === 'ar' ? 'سنوات الخبرة في القطاع' : 'Years of Experience'}
            </label>
            <input
              type="number"
              min={0}
              max={60}
              dir="ltr"
              value={form.years_of_experience}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, years_of_experience: e.target.value }))
              }
              placeholder="0"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {/* Certifications */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-600" />
                {lang === 'ar'
                  ? 'المؤهلات والشهادات المهنية (مثل CII، LOMA، IFCE)'
                  : 'Qualifications & Certifications'}
              </span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={certInput}
                onChange={(e) => setCertInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagItem('certifications', certInput, setCertInput);
                  }
                }}
                placeholder={
                  lang === 'ar' ? 'اكتب اسم الشهادة ثم اضغط إضافة...' : 'Add certification...'
                }
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTagItem('certifications', certInput, setCertInput)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-2 text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة' : 'Add'}</span>
              </button>
            </div>

            {form.certifications.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {form.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-900 ring-1 ring-amber-600/25 px-3 py-1 text-xs font-semibold"
                  >
                    {cert}
                    <button
                      type="button"
                      onClick={() => removeTagItem('certifications', cert)}
                      className="text-amber-700 hover:text-red-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-slate-400 me-1">
                {lang === 'ar' ? 'إضافة سريعة:' : 'Quick add:'}
              </span>
              {SUGGESTED_CERTIFICATIONS.filter((c) => !form.certifications.includes(c)).map(
                (cert) => (
                  <button
                    key={cert}
                    type="button"
                    onClick={() => addTagItem('certifications', cert)}
                    className="rounded-full border border-dashed border-slate-300 hover:border-teal-600 hover:text-teal-800 px-2.5 py-0.5 text-[11px] text-slate-600 transition-colors cursor-pointer"
                  >
                    + {cert}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Professional Interests */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" />
                {lang === 'ar' ? 'الاهتمامات المهنية' : 'Professional Interests'}
              </span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagItem('interests', interestInput, setInterestInput);
                  }
                }}
                placeholder={
                  lang === 'ar' ? 'أضف مجال اهتمام مهني...' : 'Add professional interest...'
                }
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTagItem('interests', interestInput, setInterestInput)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3.5 py-2 text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة' : 'Add'}</span>
              </button>
            </div>

            {form.interests.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {form.interests.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 text-teal-900 ring-1 ring-teal-600/20 px-3 py-1 text-xs font-semibold"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => removeTagItem('interests', item)}
                      className="text-teal-700 hover:text-red-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-slate-400 me-1">
                {lang === 'ar' ? 'مقترحات:' : 'Suggestions:'}
              </span>
              {SUGGESTED_INTERESTS.filter((i) => !form.interests.includes(i)).map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => addTagItem('interests', interest)}
                  className="rounded-full border border-dashed border-slate-300 hover:border-teal-600 hover:text-teal-800 px-2.5 py-0.5 text-[11px] text-slate-600 transition-colors cursor-pointer"
                >
                  + {interest}
                </button>
              ))}
            </div>
          </div>

          {/* LinkedIn */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start pt-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {lang === 'ar' ? 'رابط حساب LinkedIn (اختياري)' : 'LinkedIn Profile URL (Optional)'}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.linkedin_url}
                onChange={(e) => setForm((prev) => ({ ...prev, linkedin_url: e.target.value }))}
                placeholder="https://www.linkedin.com/in/your-profile"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="sm:pt-6">
              <PrivacyToggle
                checked={prefs.show_linkedin}
                onChange={(val) => setPrefs((prev) => ({ ...prev, show_linkedin: val }))}
                labelAr="إظهار رابط LinkedIn في ملفي العام"
                labelEn="Show LinkedIn button on public profile"
                hintAr="يسمح للزملاء ومسؤولي التوظيف بزيارة حسابك المهني"
                hintEn="Lets peers and recruiters visit your LinkedIn profile"
              />
            </div>
          </div>
        </section>

        {/* 3. Directory Visibility */}
        <section className="bg-white rounded-2xl p-6 sm:p-7 ring-1 ring-slate-200/80 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Shield className="w-5 h-5 text-teal-700" />
            <h2 className="font-display font-bold text-lg text-navy-900">
              {lang === 'ar' ? '3. الظهور في دليل الأعضاء العام' : '3. Public Directory Visibility'}
            </h2>
          </div>

          <PrivacyToggle
            checked={form.is_public}
            onChange={(val) => setForm((prev) => ({ ...prev, is_public: val }))}
            labelAr="إتاحة ملفي الشخصي في دليل أعضاء المجتمع العام"
            labelEn="Make my profile visible in the public members directory"
            hintAr="تُطبق كافة إعدادات الخصوصية أعلاه على مستوى قاعدة البيانات تلقائياً بحيث لا تُكشف أي حقول مخفية."
            hintEn="Field visibility choices above are strictly enforced at the database level."
          />
        </section>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3">
          {user?.id && (
            <Link
              to={`/members/${user.id}`}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2.5 text-sm shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>
              {saving
                ? lang === 'ar'
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : lang === 'ar'
                ? 'حفظ الملف الشخصي والخصوصية'
                : 'Save Profile & Privacy'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
