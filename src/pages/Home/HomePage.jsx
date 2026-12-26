import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  HeartHandshake,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { NAVIGATION_TABS } from '../../utils/navigation';
import { NavIcon } from '../../components/navigation/NavIcon';
import { Badge } from '../../components/shared/Badge';
import { PostPreviewCard } from '../../components/posts/PostPreviewCard';
import { PostFeedCard } from '../../components/posts/PostFeedCard';
import { RoleAccessMatrix } from '../../components/profiles/RoleAccessMatrix';
import { SAMPLE_POSTS } from '../../features/community/samplePosts';
import { fetchLatestHomePosts } from '../../features/community/communityService';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../hooks/useAuth';

export function HomePage() {
  const { lang, isRTL } = useLanguage();
  const { isAuthenticated, displayName } = useAuth();
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight;
  const [livePosts, setLivePosts] = useState([]);

  useEffect(() => {
    let active = true;
    fetchLatestHomePosts(3).then(({ posts }) => {
      if (active && posts && posts.length > 0) {
        setLivePosts(posts);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-community-pattern text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/20 px-3.5 py-1.5 text-xs sm:text-sm text-teal-200 backdrop-blur-xs">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>
                {lang === 'ar'
                  ? 'منصة مجتمعية مهنية مفتوحة لقطاع التأمين في مصر'
                  : 'Open Professional Community for the Egyptian Insurance Industry'}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-tight tracking-tight">
              {lang === 'ar' ? (
                <>
                  نجمع خبراء ودارسي{' '}
                  <span className="text-amber-300">قطاع التأمين المصري</span> في مساحة مهنية واحدة
                </>
              ) : (
                <>
                  Connecting <span className="text-amber-300">Egypt’s Insurance Sector</span>{' '}
                  Through Knowledge, Careers & Community
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl">
              {lang === 'ar'
                ? 'تبادل الخبرات الفنية في التأمين الطبي والمطالبات والاكتتاب، استكشف الفرص الوظيفية، انضم إلى فرق العمل التطوعية، وطوّر مسارك المهني مع زملاء القطاع.'
                : 'Share technical insurance expertise, discover career opportunities, join volunteer initiatives, and access curated professional development resources.'}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isAuthenticated ? (
                <Link
                  to="/insurance-discussion"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold px-6 py-3 text-sm sm:text-base shadow-sm transition-colors"
                >
                  <Compass className="w-5 h-5" />
                  <span>
                    {lang === 'ar'
                      ? `أهلاً ${displayName} — استكشف النقاشات`
                      : `Welcome ${displayName} — Explore Discussions`}
                  </span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold px-6 py-3 text-sm sm:text-base shadow-sm transition-colors"
                  >
                    <UserPlus className="w-5 h-5" />
                    <span>
                      {lang === 'ar' ? 'انضم إلى المجتمع مجاناً' : 'Join the Community (Free)'}
                    </span>
                  </Link>
                  <Link
                    to="/insurance-discussion"
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 ring-1 ring-white/25 text-white font-semibold px-5 py-3 text-sm sm:text-base transition-colors"
                  >
                    <span>
                      {lang === 'ar' ? 'تصفح المحتوى العام كزائر' : 'Browse Public Sections'}
                    </span>
                    <ForwardArrow className="w-4 h-4" />
                  </Link>
                </>
              )}
            </div>

            {/* Domain Pillars */}
            <div className="pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm text-slate-200">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-teal-300 flex-shrink-0" />
                <span>{lang === 'ar' ? 'نقاشات عامة ومتخصصة' : 'General & Technical Forums'}</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-amber-300 flex-shrink-0" />
                <span>{lang === 'ar' ? 'فرق عمل تطوعية' : 'Volunteer Initiatives'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-teal-300 flex-shrink-0" />
                <span>{lang === 'ar' ? 'وظائف وتدريب مهني' : 'Careers & Internships'}</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-300 flex-shrink-0" />
                <span>{lang === 'ar' ? 'شهادات وتعلم مستمر' : 'Courses & Certifications'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Sections Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Badge variant="navy">
              {lang === 'ar' ? 'هيكل المنصة الرئيسي' : 'Platform Architecture'}
            </Badge>
            <h2 className="mt-2 font-display font-bold text-2xl sm:text-3xl text-navy-900">
              {lang === 'ar'
                ? 'أقسام مجتمع التأمين المصري'
                : 'Community Sections & Modules'}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              {lang === 'ar'
                ? 'ستة أقسام متكاملة تغطي النقاشات العامة والمتخصصة، العمل التطوعي، الوظائف، التعلم المهني، والفعاليات المتاحة.'
                : 'Six integrated community pillars covering discussions, volunteering, careers, professional development, and live events.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {NAVIGATION_TABS.map((tab) => {
            const isPending = tab.status === 'pending';
            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={`group rounded-2xl p-6 transition-all flex flex-col justify-between gap-5 ${
                  isPending
                    ? 'bg-slate-100/80 border-2 border-dashed border-slate-300 hover:border-slate-400'
                    : 'bg-white ring-1 ring-slate-200/85 hover:ring-teal-600/50 hover:shadow-md'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        isPending
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-navy-900 text-white group-hover:bg-teal-700 transition-colors'
                      }`}
                    >
                      <NavIcon name={tab.icon} className="w-5 h-5" />
                    </div>
                    {isPending ? (
                      <Badge variant="amber">
                        <Sparkles className="w-3 h-3" />
                        {lang === 'ar' ? 'قرار منتجي قادم' : 'Pending Decision'}
                      </Badge>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">
                        0{tab.order}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-lg text-navy-900 group-hover:text-teal-800 transition-colors">
                      {tab.label[lang]}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {tab.description[lang]}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-1">
                    {tab.highlights[lang].map((item, index) => (
                      <li
                        key={index}
                        className="text-xs text-slate-600 flex items-center gap-2"
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 flex-shrink-0 ${
                            isPending ? 'text-slate-400' : 'text-teal-600'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700 group-hover:text-teal-800">
                  <span>
                    {isPending
                      ? lang === 'ar'
                        ? 'استعراض المقترحات المطروحة'
                        : 'Review Candidate Concepts'
                      : lang === 'ar'
                      ? 'دخول القسم'
                      : 'Explore Section'}
                  </span>
                  <ForwardArrow className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Section Distinction Callout */}
        <div className="mt-8 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 text-white p-6 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <h3 className="font-display font-bold text-base sm:text-lg text-amber-300">
              {lang === 'ar'
                ? 'وضوح التصنيف بين النقاشات العامة والنقاشات التأمينية المتخصصة'
                : 'Clear Distinction: General vs. Technical Insurance Discussions'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {lang === 'ar'
                ? 'تم تخصيص «النقاشات العامة» للتعارف وبناء العلاقات والموضوعات المجتمعية الواسعة، بينما يركز قسم «النقاشات التأمينية المتخصصة» على القضايا الفنية الدقيقة كالتأمين الطبي، المطالبات، الموافقات، الاكتتاب، وصياغة الوثائق.'
                : 'General Discussion hosts broad networking and community conversations, while Insurance Discussions is dedicated to technical topics like medical claims, pre-authorization, underwriting, and policy wording.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 flex-shrink-0">
            <Link
              to="/general-discussion"
              className="rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
            >
              {lang === 'ar' ? 'النقاشات العامة' : 'General Discussion'}
            </Link>
            <Link
              to="/insurance-discussion"
              className="rounded-xl bg-teal-600 hover:bg-teal-500 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
            >
              {lang === 'ar' ? 'النقاشات المتخصصة' : 'Technical Discussions'}
            </Link>
          </div>
        </div>
      </section>

      {/* Public Discussions Preview & Access Governance */}
      <section className="bg-slate-100/80 border-y border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <Badge variant="teal">
                {livePosts.length > 0
                  ? lang === 'ar'
                    ? 'أحدث النقاشات الحية في المجتمع'
                    : 'Latest Live Community Discussions'
                  : lang === 'ar'
                  ? 'معاينة التصفح العام المفتوح'
                  : 'Public Browsing Preview'}
              </Badge>
              <h2 className="mt-2 font-display font-bold text-2xl text-navy-900">
                {livePosts.length > 0
                  ? lang === 'ar'
                    ? 'موضوعات منشورة حديثاً من أعضاء المجتمع'
                    : 'Recently Published Member Discussions'
                  : lang === 'ar'
                  ? 'نماذج من الموضوعات المهنية في المجتمع'
                  : 'Featured Community Topic Previews'}
              </h2>
            </div>
            <Link
              to="/insurance-discussion"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              <span>{lang === 'ar' ? 'عرض كافة الموضوعات' : 'View All Discussions'}</span>
              <ForwardArrow className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {livePosts.length > 0
              ? livePosts.map((post) => (
                  <PostFeedCard
                    key={post.id}
                    post={post}
                    badgeVariant={
                      post.section_slug === 'insurance-discussion' ? 'indigo' : 'teal'
                    }
                  />
                ))
              : SAMPLE_POSTS.map((post) => <PostPreviewCard key={post.id} post={post} />)}
          </div>

          <RoleAccessMatrix />
        </div>
      </section>
    </div>
  );
}
