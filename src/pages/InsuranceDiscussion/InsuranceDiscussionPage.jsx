import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, ShieldCheck } from 'lucide-react';
import { DiscussionBoard } from '../../components/posts/DiscussionBoard';
import { useLanguage } from '../../hooks/useLanguage';

export function InsuranceDiscussionPage() {
  const { lang } = useLanguage();

  return (
    <div>
      <DiscussionBoard
        sectionSlug="insurance-discussion"
        icon="ShieldCheck"
        badgeAr="القسم الخامس • نقاشات فنية متخصصة"
        badgeEn="Section 05 • Technical Insurance Forum"
        badgeVariant="indigo"
        titleAr="النقاشات التأمينية المتخصصة"
        titleEn="Insurance Discussions"
        descriptionAr="مساحة مهنية مخصصة للموضوعات الفنية الدقيقة في التأمين الطبي، المطالبات، الموافقات المسبقة، الاكتتاب، الوثائق، الشبكات الطبية، والتشريعات."
        descriptionEn="Dedicated forum for specialized insurance subjects: medical insurance, claims, approvals, underwriting, policies, networks, and regulations."
        ctaAr="طرح موضوع فني متخصص"
        ctaEn="New Technical Topic"
      />

      {/* Cross-Module Integration Strip connecting Technical Discussions with Learning & Careers */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="rounded-2xl bg-indigo-950 text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-amber-300 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-sm sm:text-base text-white">
                {lang === 'ar'
                  ? 'اربط النقاش الفني بالتطوير المهني والفرص المتخصصة'
                  : 'Connect Technical Practice with Certifications & Specialized Roles'}
              </h2>
              <p className="text-xs sm:text-sm text-indigo-200 mt-0.5">
                {lang === 'ar'
                  ? 'استعرض الشهادات المعتمدة (CII، LOMA) والمراجع التشريعية لقانون التأمين الموحد أو تصفح الوظائف الفنية المرتبطة بتخصصك.'
                  : 'Explore CII/LOMA certification tracks, FRA regulatory guides, or technical insurance vacancies.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Link
              to="/development"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-amber-300" />
              <span>{lang === 'ar' ? 'الشهادات والمراجع' : 'Certifications & Guides'}</span>
            </Link>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Briefcase className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الوظائف التأمينية' : 'Insurance Careers'}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
