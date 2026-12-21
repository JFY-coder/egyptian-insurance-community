import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Building2,
  CheckCircle2,
  ExternalLink,
  Lock,
  Mail,
  MailWarning,
  MapPin,
  PlusCircle,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import {
  COMPANY_TYPES,
  EXPERIENCE_LEVELS,
  OPPORTUNITY_TYPES,
  WORK_MODES,
  createOpportunity,
  fetchOpportunitiesFeed,
  getOptionLabel,
  reviewOpportunitySubmission,
  setOpportunityClosedState,
  toggleSavedOpportunity,
} from '../../features/opportunities';
import {
  EGYPTIAN_GOVERNORATES,
  getSpecialtyLabel,
} from '../../features/profiles/profileConstants';
import { formatPostTimestamp } from '../../features/community/communityConstants';
import { INSURANCE_SPECIALTIES } from '../../utils/navigation';
import { NavIcon } from '../../components/navigation/NavIcon';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const INITIAL_JOB_FORM = {
  title: '',
  company_name: '',
  company_type: 'insurer',
  opportunity_type: 'full_time',
  work_mode: 'onsite',
  city: 'القاهرة',
  specialty: '',
  experience_level: 'mid_level',
  description: '',
  requirements: '',
  application_method: 'email',
  application_target: '',
};

export function CareersPage() {
  const { lang } = useLanguage();
  const { user, isAuthenticated, isEmailVerified, isModerator } = useAuth();

  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [opportunityType, setOpportunityType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [showClosed, setShowClosed] = useState(false);
  const [moderationView, setModerationView] = useState('public');

  const [opportunities, setOpportunities] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const [composerOpen, setComposerOpen] = useState(false);
  const [jobForm, setJobForm] = useState(INITIAL_JOB_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bannerNotice, setBannerNotice] = useState('');

  const loadFeed = useCallback(() => {
    setLoading(true);
    fetchOpportunitiesFeed({
      search,
      specialty,
      opportunityType,
      experienceLevel,
      showClosed,
      moderationView: isModerator ? moderationView : 'public',
      currentUserId: user?.id || null,
    }).then(({ opportunities: list, savedIds: sIds }) => {
      setOpportunities(list);
      setSavedIds(sIds);
      setLoading(false);
    });
  }, [
    search,
    specialty,
    opportunityType,
    experienceLevel,
    showClosed,
    isModerator,
    moderationView,
    user?.id,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => loadFeed(), 180);
    return () => clearTimeout(timer);
  }, [loadFeed]);

  const handleToggleSave = async (oppId) => {
    if (!user?.id) return;
    const currentlySaved = savedIds.has(oppId);
    const { saved } = await toggleSavedOpportunity(user.id, oppId, currentlySaved);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (saved) next.add(oppId);
      else next.delete(oppId);
      return next;
    });
  };

  const handleToggleClosed = async (opp) => {
    const { error } = await setOpportunityClosedState(opp.id, !opp.is_closed);
    if (!error) loadFeed();
  };

  const handleModerate = async (oppId, status) => {
    if (!user?.id) return;
    const { error } = await reviewOpportunitySubmission(oppId, user.id, status);
    if (!error) loadFeed();
  };

  const handleCreateOpportunity = async (e) => {
    e.preventDefault();
    setFormError('');

    if (jobForm.title.trim().length < 4 || jobForm.company_name.trim().length < 2) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال المسمى الوظيفي واسم الشركة بشكل صحيح.'
          : 'Please enter a valid job title and company name.'
      );
      return;
    }

    if (jobForm.description.trim().length < 15) {
      setFormError(
        lang === 'ar'
          ? 'يرجى كتابة وصف وظيفي واضح (15 حرفاً على الأقل).'
          : 'Description must be at least 15 characters.'
      );
      return;
    }

    if (
      jobForm.application_method === 'email' &&
      !jobForm.application_target.includes('@')
    ) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال بريد إلكتروني صحيح لاستقبال طلبات التقديم.'
          : 'Please enter a valid application email address.'
      );
      return;
    }

    if (
      jobForm.application_method === 'url' &&
      !/^https?:\/\/.+/i.test(jobForm.application_target.trim())
    ) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال رابط تقديم يبدأ بـ https://'
          : 'Please enter a valid application URL starting with https://'
      );
      return;
    }

    setSubmitting(true);
    const { error } = await createOpportunity(user.id, isModerator, jobForm);
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    setComposerOpen(false);
    setJobForm(INITIAL_JOB_FORM);
    setBannerNotice(
      isModerator
        ? lang === 'ar'
          ? 'تم نشر الفرصة الوظيفية واعتمادها مباشرة.'
          : 'Opportunity published and approved.'
        : lang === 'ar'
        ? 'تم استلام الفرصة الوظيفية بنجاح وستظهر للعامة فور اعتمادها من فريق الإشراف.'
        : 'Opportunity submitted and queued for moderator approval before public listing.'
    );
    loadFeed();
  };

  const visibleList = savedOnly
    ? opportunities.filter((o) => savedIds.has(o.id))
    : opportunities;

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <NavIcon name="Briefcase" className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <Badge variant="blue">
                {lang === 'ar' ? 'القسم الثالث • المسار الوظيفي' : 'Section 03 • Careers'}
              </Badge>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
                {lang === 'ar'
                  ? 'الوظائف والفرص التأمينية'
                  : 'Insurance Careers & Opportunities'}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lang === 'ar'
                  ? 'الوظائف الشاغرة، فرص التدريب لحديثي التخرج، والترشيحات المهنية الموثوقة في شركات التأمين والوساطة والـ TPA في مصر.'
                  : 'Verified vacancies, internships, and referrals across insurers, brokerages, and TPAs in Egypt.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            {isModerator && (
              <button
                type="button"
                onClick={() =>
                  setModerationView((prev) =>
                    prev === 'public' ? 'pending_approval' : 'public'
                  )
                }
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  moderationView === 'pending_approval'
                    ? 'bg-amber-600 text-white'
                    : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>
                  {moderationView === 'pending_approval'
                    ? lang === 'ar'
                      ? 'العودة للفرص المعتمدة'
                      : 'Back to Approved Jobs'
                    : lang === 'ar'
                    ? 'مراجعة الفرص المعلقة'
                    : 'Review Pending Jobs'}
                </span>
              </button>
            )}

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5"
              >
                <Lock className="w-4 h-4 text-teal-300" />
                <span>
                  {lang === 'ar' ? 'سجّل الدخول لنشر فرصة' : 'Sign in to Post a Job'}
                </span>
              </Link>
            ) : !isEmailVerified ? (
              <Link
                to="/verify-email"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 text-white text-sm font-semibold px-4 py-2.5"
              >
                <MailWarning className="w-4 h-4" />
                <span>{lang === 'ar' ? 'فعّل بريدك للنشر' : 'Verify Email'}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 shadow-2xs transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{lang === 'ar' ? 'نشر فرصة وظيفية' : 'Post Opportunity'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {bannerNotice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              {bannerNotice}
            </span>
            <button
              type="button"
              onClick={() => setBannerNotice('')}
              className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200/80 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                dir="auto"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث بالمسمى الوظيفي أو الشركة...'
                    : 'Search job title, company, or keywords...'
                }
                className="w-full rounded-xl border border-slate-300 ps-10 pe-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  {lang === 'ar' ? 'كل التخصصات' : 'All Specialties'}
                </option>
                {INSURANCE_SPECIALTIES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={opportunityType}
                onChange={(e) => setOpportunityType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  {lang === 'ar' ? 'نوع الفرصة' : 'Job Type'}
                </option>
                {OPPORTUNITY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  {lang === 'ar' ? 'مستوى الخبرة' : 'Experience'}
                </option>
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl.value} value={lvl.value}>
                    {lvl[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-1 text-xs text-slate-600">
            <div className="flex items-center gap-4">
              {isAuthenticated && (
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={savedOnly}
                    onChange={(e) => setSavedOnly(e.target.checked)}
                    className="rounded border-slate-300 text-teal-700 accent-teal-700"
                  />
                  <span>
                    {lang === 'ar'
                      ? `الفرص المحفوظة فقط (${savedIds.size})`
                      : `Saved Opportunities (${savedIds.size})`}
                  </span>
                </label>
              )}

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showClosed}
                  onChange={(e) => setShowClosed(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 accent-teal-700"
                />
                <span>
                  {lang === 'ar' ? 'إظهار الفرص المغلقة/المنتهية' : 'Include closed roles'}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Opportunities List */}
        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">
            {lang === 'ar' ? 'جاري تحميل الفرص الوظيفية...' : 'Loading opportunities...'}
          </div>
        ) : visibleList.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 ring-1 ring-slate-200/80 text-center text-sm text-slate-500">
            {lang === 'ar'
              ? 'لا توجد فرص وظيفية مطابقة لخيارات البحث الحالية.'
              : 'No career opportunities match your current filters.'}
          </div>
        ) : (
          <div className="space-y-4">
            {visibleList.map((opp) => {
              const typeObj =
                OPPORTUNITY_TYPES.find((t) => t.value === opp.opportunity_type) ||
                OPPORTUNITY_TYPES[0];
              const isSaved = savedIds.has(opp.id);
              const isOwner = Boolean(user?.id && user.id === opp.posted_by);
              const applyHref =
                opp.application_method === 'email'
                  ? `mailto:${opp.application_target}?subject=${encodeURIComponent(opp.title)}`
                  : opp.application_target;

              return (
                <article
                  key={opp.id}
                  className={`bg-white rounded-2xl p-5 sm:p-6 ring-1 space-y-4 transition-all ${
                    opp.is_closed
                      ? 'ring-slate-200 opacity-75 bg-slate-50/60'
                      : opp.moderation_status === 'pending_approval'
                      ? 'ring-amber-300 bg-amber-50/20'
                      : 'ring-slate-200/85 hover:ring-teal-600/40'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={typeObj.badge}>{typeObj[lang]}</Badge>
                        <Badge variant="navy">
                          {getOptionLabel(EXPERIENCE_LEVELS, opp.experience_level, lang)}
                        </Badge>
                        {opp.specialty && (
                          <Badge variant="teal">
                            {getSpecialtyLabel(opp.specialty, lang)}
                          </Badge>
                        )}
                        {opp.is_closed && (
                          <Badge variant="slate">
                            {lang === 'ar' ? 'مغلقة / مكتملة' : 'Closed'}
                          </Badge>
                        )}
                        {opp.moderation_status === 'pending_approval' && (
                          <Badge variant="amber">
                            {lang === 'ar' ? 'بانتظار اعتماد الإشراف' : 'Pending Approval'}
                          </Badge>
                        )}
                      </div>

                      <h2
                        dir="auto"
                        className="font-display font-bold text-lg sm:text-xl text-navy-900"
                      >
                        {opp.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                          <Building2 className="w-4 h-4 text-teal-700" />
                          {opp.company_name} (
                          {getOptionLabel(COMPANY_TYPES, opp.company_type, lang)})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          {opp.city} • {getOptionLabel(WORK_MODES, opp.work_mode, lang)}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatPostTimestamp(opp.created_at, lang)}
                        </span>
                      </div>
                    </div>

                    {/* Save & Apply Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isAuthenticated && (
                        <button
                          type="button"
                          onClick={() => handleToggleSave(opp.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-amber-600" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                          <span>
                            {isSaved
                              ? lang === 'ar'
                                ? 'محفوظة'
                                : 'Saved'
                              : lang === 'ar'
                              ? 'حفظ'
                              : 'Save'}
                          </span>
                        </button>
                      )}

                      {!opp.is_closed && opp.moderation_status === 'approved' && (
                        <a
                          href={applyHref}
                          target={opp.application_method === 'url' ? '_blank' : undefined}
                          rel={
                            opp.application_method === 'url'
                              ? 'noopener noreferrer'
                              : undefined
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
                        >
                          {opp.application_method === 'email' ? (
                            <Mail className="w-4 h-4 text-teal-300" />
                          ) : (
                            <ExternalLink className="w-4 h-4 text-teal-300" />
                          )}
                          <span>{lang === 'ar' ? 'التقديم الآن' : 'Apply Now'}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <p
                    dir="auto"
                    className="text-sm text-slate-700 leading-relaxed whitespace-pre-line"
                  >
                    {opp.description}
                  </p>

                  {opp.requirements && (
                    <div className="rounded-xl bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-700 ring-1 ring-slate-200/70">
                      <strong className="block text-navy-900 mb-1">
                        {lang === 'ar' ? 'المتطلبات والمؤهلات:' : 'Requirements:'}
                      </strong>
                      <p dir="auto" className="whitespace-pre-line">
                        {opp.requirements}
                      </p>
                    </div>
                  )}

                  {/* Owner & Moderator Bar */}
                  {(isOwner || isModerator) && (
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 flex-wrap">
                      {isModerator && opp.moderation_status === 'pending_approval' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleModerate(opp.id, 'approved')}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'ar' ? 'اعتماد ونشر الفرصة' : 'Approve & Publish'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleModerate(opp.id, 'rejected')}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? 'رفض' : 'Reject'}</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleClosed(opp)}
                        className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        {opp.is_closed
                          ? lang === 'ar'
                            ? 'إعادة فتح الفرصة'
                            : 'Reopen Role'
                          : lang === 'ar'
                          ? 'تحديد كمغلقة / انتهى التقديم'
                          : 'Mark as Closed'}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Post New Opportunity */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-navy-900">
                {lang === 'ar'
                  ? 'نشر فرصة وظيفية أو تدريبية جديدة'
                  : 'Submit Insurance Career Opportunity'}
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOpportunity} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'المسمى الوظيفي *' : 'Job Title *'}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder={
                      lang === 'ar'
                        ? 'مثال: أخصائي مطالبات طبية'
                        : 'e.g. Medical Claims Specialist'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'اسم الشركة أو المؤسسة *' : 'Company Name *'}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    required
                    value={jobForm.company_name}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, company_name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'تصنيف الجهة' : 'Organization Type'}
                  </label>
                  <select
                    value={jobForm.company_type}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, company_type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {COMPANY_TYPES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'نوع الفرصة' : 'Employment Type'}
                  </label>
                  <select
                    value={jobForm.opportunity_type}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, opportunity_type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {OPPORTUNITY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'مستوى الخبرة' : 'Experience Level'}
                  </label>
                  <select
                    value={jobForm.experience_level}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, experience_level: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {EXPERIENCE_LEVELS.map((l) => (
                      <option key={l.value} value={l.value}>
                        {l[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'المحافظة' : 'Location'}
                  </label>
                  <select
                    value={jobForm.city}
                    onChange={(e) => setJobForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {EGYPTIAN_GOVERNORATES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'نظام العمل' : 'Work Mode'}
                  </label>
                  <select
                    value={jobForm.work_mode}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, work_mode: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {WORK_MODES.map((w) => (
                      <option key={w.value} value={w.value}>
                        {w[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'التخصص التأميني' : 'Specialty'}
                  </label>
                  <select
                    value={jobForm.specialty}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, specialty: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">{lang === 'ar' ? 'عام' : 'General'}</option>
                    {INSURANCE_SPECIALTIES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'الوصف الوظيفي والمهام *' : 'Role Description *'}
                </label>
                <textarea
                  rows={3}
                  dir="auto"
                  required
                  value={jobForm.description}
                  onChange={(e) =>
                    setJobForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'المتطلبات والمؤهلات (اختياري)' : 'Requirements (Optional)'}
                </label>
                <textarea
                  rows={2}
                  dir="auto"
                  value={jobForm.requirements}
                  onChange={(e) =>
                    setJobForm((p) => ({ ...p, requirements: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'طريقة التقديم' : 'Application Method'}
                  </label>
                  <select
                    value={jobForm.application_method}
                    onChange={(e) =>
                      setJobForm((p) => ({
                        ...p,
                        application_method: e.target.value,
                        application_target: '',
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="email">
                      {lang === 'ar' ? 'بريد إلكتروني' : 'Email Address'}
                    </option>
                    <option value="url">
                      {lang === 'ar' ? 'رابط تقديم خارجي' : 'External Apply URL'}
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {jobForm.application_method === 'email'
                      ? lang === 'ar'
                        ? 'البريد الإلكتروني لاستقبال السير الذاتية *'
                        : 'Recruitment Email *'
                      : lang === 'ar'
                      ? 'رابط صفحة التقديم *'
                      : 'External Application URL *'}
                  </label>
                  <input
                    type={jobForm.application_method === 'email' ? 'email' : 'url'}
                    dir="ltr"
                    required
                    value={jobForm.application_target}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, application_target: e.target.value }))
                    }
                    placeholder={
                      jobForm.application_method === 'email'
                        ? 'hr@company.com'
                        : 'https://company.com/careers/apply'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              {!isModerator && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                  {lang === 'ar'
                    ? 'ملاحظة: تخضع الفرص المضافة من الأعضاء لمراجعة سريعة من فريق الإشراف قبل ظهورها العام لضمان موثوقية الإعلانات.'
                    : 'Note: Member-submitted opportunities undergo moderator approval before public publication.'}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {submitting
                    ? lang === 'ar'
                      ? 'جاري الحفظ...'
                      : 'Submitting...'
                    : isModerator
                    ? lang === 'ar'
                      ? 'نشر واعتماد الفرصة'
                      : 'Publish Opportunity'
                    : lang === 'ar'
                    ? 'إرسال للاعتماد'
                    : 'Submit for Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
