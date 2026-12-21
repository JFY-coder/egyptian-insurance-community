import { Calendar, Newspaper, Sparkles, Wrench } from 'lucide-react';
import { Badge } from '../../components/shared/Badge';
import { useLanguage } from '../../hooks/useLanguage';

const CANDIDATE_CONCEPTS = [
  {
    icon: Calendar,
    title: { ar: 'الفعاليات والتواصل المهني', en: 'Events & Networking' },
    desc: {
      ar: 'أجندة مؤتمرات التأمين، الندوات الإلكترونية، ولقاءات التواصل المهني في السوق المصري.',
      en: 'Directory of insurance conferences, webinars, workshops, and community meetups.',
    },
  },
  {
    icon: Newspaper,
    title: { ar: 'أخبار ومستجدات التأمين', en: 'Insurance News & Updates' },
    desc: {
      ar: 'متابعة القرارات التنظيمية، أخبار شركات التأمين، وتقارير نمو السوق المصري.',
      en: 'Curated regulatory announcements, market reports, and Egyptian insurance news.',
    },
  },
  {
    icon: Wrench,
    title: { ar: 'أدوات ومصادر التأمين', en: 'Insurance Tools & Resources' },
    desc: {
      ar: 'قاموس المصطلحات التأمينية، النماذج الاسترشادية، وأدوات مساعدة للعاملين بالقطاع.',
      en: 'Bilingual insurance glossary, reference templates, and practical practitioner utilities.',
    },
  },
];

export function SixthSectionPage() {
  const { lang } = useLanguage();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="bg-white rounded-3xl p-6 sm:p-10 ring-1 ring-slate-200/90 shadow-2xs space-y-8">
        <div className="space-y-3 max-w-2xl">
          <Badge variant="amber">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'ar' ? 'القسم السادس • قيد الحسم المنتجي' : 'Sixth Tab • Pending Product Decision'}
          </Badge>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
            {lang === 'ar'
              ? 'القسم السادس (يُحدد لاحقاً)'
              : 'Sixth Navigation Section (To Be Defined)'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {lang === 'ar'
              ? 'وفقاً لمخطط المنصة (Blueprint)، تم حجز الموقع السادس في شريط التنقل دون تثبيت تنفيذ نهائي حتى يتم الاتفاق على الغرض والاسم النهائي للقسم قبل اعتماد فئات قاعدة البيانات.'
              : 'Per the platform blueprint, this sixth navigation slot is intentionally kept as a placeholder until its final purpose and title are confirmed.'}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
            {lang === 'ar'
              ? 'أبرز التصورات المقترحة قيد الدراسة (ليست قراراً نهائياً بعد)'
              : 'Candidate Concepts Previously Considered (Unconfirmed)'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CANDIDATE_CONCEPTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-white ring-1 ring-slate-200 text-navy-900 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-base text-navy-900">
                    {item.title[lang]}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
