import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  PlusCircle,
  X,
} from 'lucide-react';
import {
  COURSE_LANGUAGES,
  DIFFICULTY_LEVELS,
  RESOURCE_TYPES,
  fetchLearningCatalog,
  getDifficultyInfo,
  getResourceTypeLabel,
  publishLearningEntry,
} from '../../features/learning';
import { getSpecialtyLabel } from '../../features/profiles/profileConstants';
import { INSURANCE_SPECIALTIES } from '../../utils/navigation';
import { NavIcon } from '../../components/navigation/NavIcon';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

const CONTENT_TABS = [
  { value: 'all', ar: 'كل المسارات والمصادر', en: 'All Learning Content' },
  { value: 'certifications', ar: 'الشهادات المهنية المعتمدة', en: 'Certifications' },
  { value: 'courses', ar: 'الدورات التدريبية', en: 'Courses' },
  { value: 'resources', ar: 'المواد والتشريعات والأدلة', en: 'Resources & Guides' },
];

const INITIAL_LEARNING_FORM = {
  entryType: 'resource', // 'resource' | 'course' | 'certification'
  code: '',
  title: '',
  provider: '',
  resource_type: 'guide',
  specialty: '',
  difficulty: 'beginner',
  language: 'ar',
  duration_text: '',
  is_free: true,
  description: '',
  external_url: '',
};

export function DevelopmentPage() {
  const { lang } = useLanguage();
  const { user, canPublishLearning } = useAuth();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState('all');
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || '');
  const [difficulty, setDifficulty] = useState('');

  const [certifications, setCertifications] = useState([]);
  const [courses, setCourses] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_LEARNING_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadCatalog = useCallback(() => {
    setLoading(true);
    fetchLearningCatalog({ specialty, difficulty }).then(
      ({ certifications: certs, courses: crs, resources: res }) => {
        setCertifications(certs);
        setCourses(crs);
        setResources(res);
        setLoading(false);
      }
    );
  }, [specialty, difficulty]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handlePublish = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!/^https?:\/\/.+/i.test(form.external_url.trim())) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال رابط خارجي صحيح يبدأ بـ https://'
          : 'Please enter a valid external URL starting with https://'
      );
      return;
    }

    if (form.entryType === 'certification' && form.code.trim().length < 2) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال الرمز المختصر للشهادة (مثل Cert CII).'
          : 'Please enter the certification code (e.g. Cert CII).'
      );
      return;
    }

    setSubmitting(true);
    const { error } = await publishLearningEntry(user.id, form.entryType, form);
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    setModalOpen(false);
    setForm(INITIAL_LEARNING_FORM);
    loadCatalog();
  };

  const showCerts = activeTab === 'all' || activeTab === 'certifications';
  const showCourses = activeTab === 'all' || activeTab === 'courses';
  const showResources = activeTab === 'all' || activeTab === 'resources';

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <NavIcon name="GraduationCap" className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <Badge variant="amber">
                {lang === 'ar'
                  ? 'القسم الرابع • المعرفة والشهادات المهنية'
                  : 'Section 04 • Learning & Career Development'}
              </Badge>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
                {lang === 'ar'
                  ? 'التعلم والتطوير المهني'
                  : 'Learning & Career Development'}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lang === 'ar'
                  ? 'دليل منظم للشهادات الدولية والمحلية المعتمدة، الدورات التدريبية، والمراجع التشريعية والفنية مصنفة حسب التخصص ومستوى الخبرة.'
                  : 'Structured directory of professional certifications, training courses, and technical insurance guides organized by specialty and difficulty.'}
              </p>
            </div>
          </div>

          {canPublishLearning && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 shadow-2xs transition-colors cursor-pointer flex-shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {lang === 'ar' ? 'إضافة محتوى تعليمي' : 'Add Educational Resource'}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Tabs & Filters */}
        <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CONTENT_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.value
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab[lang]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="">
                {lang === 'ar' ? 'كل التخصصات التأمينية' : 'All Specialties'}
              </option>
              {INSURANCE_SPECIALTIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s[lang]}
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm"
            >
              <option value="">
                {lang === 'ar' ? 'كل المستويات المهنية' : 'All Difficulty Levels'}
              </option>
              {DIFFICULTY_LEVELS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            {lang === 'ar'
              ? 'جاري تحميل المكتبة التعليمية...'
              : 'Loading educational resources...'}
          </div>
        ) : (
          <div className="space-y-10">
            {/* 1. Professional Certifications */}
            {showCerts && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-600" />
                  <h2 className="font-display font-bold text-xl text-navy-900">
                    {lang === 'ar'
                      ? 'الشهادات المهنية المعتمدة'
                      : 'Professional Certifications'}
                  </h2>
                </div>

                {certifications.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-white rounded-2xl p-6 ring-1 ring-slate-200/70">
                    {lang === 'ar'
                      ? 'لا توجد شهادات مطابقة للتصفية المحددة.'
                      : 'No certifications match your selected filters.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {certifications.map((cert) => {
                      const diff = getDifficultyInfo(cert.difficulty, lang);
                      return (
                        <div
                          key={cert.id}
                          className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="rounded-xl bg-amber-50 text-amber-900 ring-1 ring-amber-600/25 px-3 py-1 text-xs font-extrabold font-mono">
                                {cert.code}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <Badge variant={diff.badge}>{diff.label}</Badge>
                                {cert.specialty && (
                                  <Badge variant="navy">
                                    {getSpecialtyLabel(cert.specialty, lang)}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div>
                              <h3 className="font-display font-bold text-base sm:text-lg text-navy-900">
                                {lang === 'ar'
                                  ? cert.title_ar
                                  : cert.title_en || cert.title_ar}
                              </h3>
                              <p className="text-xs font-semibold text-teal-800 mt-0.5">
                                {cert.issuing_body}
                              </p>
                            </div>

                            <p className="text-sm text-slate-600 leading-relaxed">
                              {lang === 'ar'
                                ? cert.overview_ar
                                : cert.overview_en || cert.overview_ar}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex justify-end">
                            <a
                              href={cert.official_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900"
                            >
                              <span>
                                {lang === 'ar'
                                  ? 'الموقع الرسمي للشهادة'
                                  : 'Official Certification Portal'}
                              </span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 2. Courses & Training Programs */}
            {showCourses && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-teal-700" />
                  <h2 className="font-display font-bold text-xl text-navy-900">
                    {lang === 'ar'
                      ? 'الدورات والبرامج التدريبية'
                      : 'Courses & Training Programs'}
                  </h2>
                </div>

                {courses.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-white rounded-2xl p-6 ring-1 ring-slate-200/70">
                    {lang === 'ar'
                      ? 'لا توجد دورات تدريبية مطابقة للتصفية المحددة.'
                      : 'No courses match your selected filters.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {courses.map((course) => {
                      const diff = getDifficultyInfo(course.difficulty, lang);
                      return (
                        <div
                          key={course.id}
                          className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                              <Badge variant={diff.badge}>{diff.label}</Badge>
                              {course.is_free && (
                                <Badge variant="emerald">
                                  {lang === 'ar' ? 'مجاني' : 'Free'}
                                </Badge>
                              )}
                            </div>

                            <div>
                              <h3
                                dir="auto"
                                className="font-display font-bold text-base text-navy-900 leading-snug"
                              >
                                {course.title}
                              </h3>
                              <p
                                dir="auto"
                                className="text-xs font-semibold text-teal-700 mt-1"
                              >
                                {course.provider}
                              </p>
                            </div>

                            <p
                              dir="auto"
                              className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                            >
                              {course.description}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-400 inline-flex items-center gap-1">
                              {course.duration_text && (
                                <>
                                  <Clock className="w-3.5 h-3.5" />
                                  {course.duration_text}
                                </>
                              )}
                            </span>

                            <a
                              href={course.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:text-teal-700"
                            >
                              <span>{lang === 'ar' ? 'الذهاب للدورة' : 'Open Course'}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 3. Educational Materials & Regulatory References */}
            {showResources && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-navy-900" />
                  <h2 className="font-display font-bold text-xl text-navy-900">
                    {lang === 'ar'
                      ? 'الأدلة المهنية والتشريعات والمصادر المفتوحة'
                      : 'Educational Guides, Articles & Regulatory References'}
                  </h2>
                </div>

                {resources.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-white rounded-2xl p-6 ring-1 ring-slate-200/70">
                    {lang === 'ar'
                      ? 'لا توجد مصادر تعليمية مطابقة للتصفية المحددة.'
                      : 'No learning resources match your selected filters.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {resources.map((res) => {
                      const diff = getDifficultyInfo(res.difficulty, lang);
                      return (
                        <div
                          key={res.id}
                          className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                              <Badge variant="teal">
                                <FileText className="w-3 h-3" />
                                {getResourceTypeLabel(res.resource_type, lang)}
                              </Badge>
                              <Badge variant={diff.badge}>{diff.label}</Badge>
                            </div>

                            <h3
                              dir="auto"
                              className="font-display font-bold text-base text-navy-900 leading-snug"
                            >
                              {res.title}
                            </h3>

                            <p
                              dir="auto"
                              className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                            >
                              {res.description}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                            <span className="text-slate-400 truncate max-w-36">
                              {res.specialty
                                ? getSpecialtyLabel(res.specialty, lang)
                                : ''}
                            </span>
                            <a
                              href={res.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900"
                            >
                              <span>{lang === 'ar' ? 'فتح المصدر' : 'View Resource'}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>

      {/* Modal: Publish Learning Content (Admins, Moderators & Approved Contributors) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-navy-900">
                {lang === 'ar'
                  ? 'نشر محتوى تعليمي أو شهادة مهنية'
                  : 'Publish Educational Resource'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'نوع المحتوى التعليمي' : 'Content Type'}
                </label>
                <select
                  value={form.entryType}
                  onChange={(e) => setForm((p) => ({ ...p, entryType: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                >
                  <option value="resource">
                    {lang === 'ar'
                      ? 'مصدر تعليمي / دليل / مرجع تشريعي'
                      : 'Educational Guide / Article / Regulation'}
                  </option>
                  <option value="course">
                    {lang === 'ar' ? 'دورة تدريبية' : 'Training Course'}
                  </option>
                  <option value="certification">
                    {lang === 'ar' ? 'شهادة مهنية معتمدة' : 'Professional Certification'}
                  </option>
                </select>
              </div>

              {form.entryType === 'certification' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar'
                      ? 'الرمز المختصر للشهادة (مثال: IFCE) *'
                      : 'Certification Code *'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={form.code}
                    onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'العنوان *' : 'Title *'}
                </label>
                <input
                  type="text"
                  dir="auto"
                  required
                  minLength={4}
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              {form.entryType === 'resource' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'تصنيف المصدر' : 'Resource Type'}
                  </label>
                  <select
                    value={form.resource_type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, resource_type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  >
                    {RESOURCE_TYPES.map((rt) => (
                      <option key={rt.value} value={rt.value}>
                        {rt[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {lang === 'ar' ? 'الجهة المانحة / المقدمة *' : 'Provider / Body *'}
                    </label>
                    <input
                      type="text"
                      dir="auto"
                      required
                      value={form.provider}
                      onChange={(e) => setForm((p) => ({ ...p, provider: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>

                  {form.entryType === 'course' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {lang === 'ar' ? 'المدة أو اللغة' : 'Duration'}
                      </label>
                      <input
                        type="text"
                        dir="auto"
                        value={form.duration_text}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, duration_text: e.target.value }))
                        }
                        placeholder={lang === 'ar' ? 'مثال: 15 ساعة' : 'e.g. 15 hours'}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'التخصص المرتبط' : 'Specialty'}
                  </label>
                  <select
                    value={form.specialty}
                    onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="">{lang === 'ar' ? 'عام' : 'General'}</option>
                    {INSURANCE_SPECIALTIES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'مستوى الصعوبة' : 'Difficulty'}
                  </label>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                  >
                    {DIFFICULTY_LEVELS.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {form.entryType === 'course' && (
                <div className="flex items-center justify-between gap-3">
                  <select
                    value={form.language}
                    onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  >
                    {COURSE_LANGUAGES.map((cl) => (
                      <option key={cl.value} value={cl.value}>
                        {cl[lang]}
                      </option>
                    ))}
                  </select>

                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_free}
                      onChange={(e) => setForm((p) => ({ ...p, is_free: e.target.checked }))}
                      className="rounded border-slate-300 text-teal-700 accent-teal-700"
                    />
                    <span>{lang === 'ar' ? 'دورة مجانية' : 'Free Course'}</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'وصف مختصر للمحتوى *' : 'Summary Description *'}
                </label>
                <textarea
                  rows={3}
                  dir="auto"
                  required
                  minLength={10}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'الرابط الخارجي للمصدر *' : 'External URL *'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  required
                  placeholder="https://..."
                  value={form.external_url}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, external_url: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
                      ? 'جاري النشر...'
                      : 'Publishing...'
                    : lang === 'ar'
                    ? 'نشر في المكتبة'
                    : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
