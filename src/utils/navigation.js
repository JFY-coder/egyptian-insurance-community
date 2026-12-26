export const NAVIGATION_TABS = [
  {
    id: 'general-discussion',
    order: 1,
    path: '/general-discussion',
    icon: 'MessageSquare',
    status: 'active',
    accent: 'teal',
    label: {
      ar: 'النقاشات العامة',
      en: 'General Discussion',
    },
    shortLabel: {
      ar: 'النقاشات العامة',
      en: 'General',
    },
    description: {
      ar: 'مساحة مفتوحة للتعارف المهني، الأسئلة العامة، وبناء العلاقات بين أعضاء مجتمع التأمين.',
      en: 'Community conversations, introductions, general questions, and professional networking.',
    },
    highlights: {
      ar: ['تعارف الأعضاء الجدد', 'نقاشات القطاع العامة', 'استفسارات وتوجيه مهني'],
      en: ['Member introductions', 'Broad industry topics', 'General Q&A and networking'],
    },
  },
  {
    id: 'volunteer-teams',
    order: 2,
    path: '/volunteer-teams',
    icon: 'Users',
    status: 'active',
    accent: 'emerald',
    label: {
      ar: 'المجتمع وفرق المتطوعين',
      en: 'Community & Volunteer Teams',
    },
    shortLabel: {
      ar: 'فرق المتطوعين',
      en: 'Volunteers',
    },
    description: {
      ar: 'المبادرات المجتمعية، فرق العمل التطوعية، الفعاليات، واستقطاب المتطوعين للمشاركة في خدمة القطاع.',
      en: 'Volunteer recruitment, community initiatives, events, and collaborative team activities.',
    },
    highlights: {
      ar: ['فريق المحتوى والمعرفة', 'فريق الفعاليات واللقاءات', 'فريق دعم الخريجين والجدد'],
      en: ['Content & knowledge team', 'Events & meetups team', 'Newcomers support initiative'],
    },
  },
  {
    id: 'careers',
    order: 3,
    path: '/careers',
    icon: 'Briefcase',
    status: 'active',
    accent: 'blue',
    label: {
      ar: 'الوظائف والفرص التأمينية',
      en: 'Insurance Careers & Opportunities',
    },
    shortLabel: {
      ar: 'الوظائف والفرص',
      en: 'Careers',
    },
    description: {
      ar: 'الوظائف الشاغرة، برامج التدريب الصيفي وحديثي التخرج، الترشيحات المهنية، وفرص العمل في شركات التأمين والوساطة والـ TPA.',
      en: 'Vacancies, internships, recruitment, referrals, and career opportunities across the Egyptian insurance market.',
    },
    highlights: {
      ar: ['وظائف شركات التأمين والـ TPA', 'فرص تدريب للطلاب والخريجين', 'ترشيحات مهنية موثوقة'],
      en: ['Insurer, broker & TPA roles', 'Graduate internships', 'Trusted community referrals'],
    },
  },
  {
    id: 'development',
    order: 4,
    path: '/development',
    icon: 'GraduationCap',
    status: 'active',
    accent: 'amber',
    label: {
      ar: 'التعلم والتطوير المهني',
      en: 'Learning & Career Development',
    },
    shortLabel: {
      ar: 'التعلم والتطوير',
      en: 'Learning',
    },
    description: {
      ar: 'الدورات التدريبية، الشهادات المهنية المعتمدة (مثل CII وLOMA)، المواد التعليمية، ومسارات الترقي الوظيفي.',
      en: 'Courses, professional certifications, educational materials, and structured career growth resources.',
    },
    highlights: {
      ar: ['دليل الشهادات المهنية (CII, LOMA)', 'مكتبة المواد والشروحات', 'مسارات التخصص التأميني'],
      en: ['Certification guides (CII, LOMA)', 'Educational resource library', 'Career progression roadmaps'],
    },
  },
  {
    id: 'insurance-discussion',
    order: 5,
    path: '/insurance-discussion',
    icon: 'ShieldCheck',
    status: 'active',
    accent: 'indigo',
    label: {
      ar: 'النقاشات التأمينية المتخصصة',
      en: 'Insurance Discussions',
    },
    shortLabel: {
      ar: 'النقاشات المتخصصة',
      en: 'Technical Topics',
    },
    description: {
      ar: 'نقاشات فنية معمقة في التأمين الطبي، المطالبات، الموافقات المسبقة، الاكتتاب، الوثائق، الشبكات الطبية، والتشريعات.',
      en: 'Technical discussions covering medical insurance, claims, approvals, underwriting, policy wording, and regulations.',
    },
    highlights: {
      ar: ['التأمين الطبي والموافقات والمطالبات', 'الاكتتاب وصياغة الوثائق', 'تشريعات الهيئة العامة للرقابة المالية'],
      en: ['Medical claims & pre-authorization', 'Underwriting & policy wording', 'FRA regulatory updates'],
    },
  },
  {
    id: 'events',
    order: 6,
    path: '/events',
    icon: 'CalendarDays',
    status: 'active',
    accent: 'teal',
    label: {
      ar: 'الفعاليات المتاحة',
      en: 'Available Events',
    },
    shortLabel: {
      ar: 'الفعاليات المتاحة',
      en: 'Events',
    },
    description: {
      ar: 'المؤتمرات التأمينية، الندوات الإلكترونية، ورش العمل التطبيقية، ولقاءات التواصل المهني المتاحة للتسجيل والحضور.',
      en: 'Upcoming insurance conferences, webinars, practical workshops, and professional networking meetups open for registration.',
    },
    highlights: {
      ar: ['ورش عمل وندوات تأمينية متخصصة', 'مؤتمرات ولقاءات تواصل مهني', 'حجز مقعد حضور مباشر عبر المنصة'],
      en: ['Specialized insurance workshops & webinars', 'Conferences & networking meetups', 'One-click in-platform seat reservation'],
    },
  },
];

export const INSURANCE_SPECIALTIES = [
  { value: 'medical_claims', ar: 'التأمين الطبي والمطالبات (Medical & Claims)', en: 'Medical Insurance & Claims' },
  { value: 'pre_auth', ar: 'الموافقات الطبية ومراجعة الاستخدام (Approvals / TPA)', en: 'Pre-Authorization & Utilization Review' },
  { value: 'underwriting', ar: 'الاكتتاب التأميني (Underwriting)', en: 'Underwriting' },
  { value: 'broking_sales', ar: 'الوساطة وتطوير الأعمال (Broking & Distribution)', en: 'Insurance Broking & Business Development' },
  { value: 'life_general', ar: 'تأمينات الحياة والممتلكات والمسؤوليات', en: 'Life, Property & Casualty Insurance' },
  { value: 'actuarial_risk', ar: 'العلوم الاكتوارية وإدارة المخاطر وإعادة التأمين', en: 'Actuarial, Risk & Reinsurance' },
  { value: 'provider_network', ar: 'إدارة الشبكات الطبية ومقدمي الخدمة', en: 'Provider Network Management' },
  { value: 'student_newcomer', ar: 'طالب / حديث تخرج / مهتم بالمجال', en: 'Student / Newcomer / Exploring Insurance' },
];
