import { INSURANCE_SPECIALTIES } from '../../utils/navigation';

export const MEMBER_TYPES = [
  { value: 'professional', ar: 'متخصص عامل بقطاع التأمين', en: 'Insurance Professional', badge: 'teal' },
  { value: 'student', ar: 'طالب جامعي / دارس للتأمين', en: 'University Student', badge: 'amber' },
  { value: 'graduate', ar: 'حديث تخرج', en: 'Fresh Graduate', badge: 'emerald' },
  { value: 'job_seeker', ar: 'باحث عن فرصة مهنية', en: 'Job Seeker', badge: 'blue' },
  { value: 'interested', ar: 'مهتم بقطاع التأمين', en: 'Industry Enthusiast', badge: 'slate' },
];

export const EGYPTIAN_GOVERNORATES = [
  { value: 'القاهرة', ar: 'القاهرة', en: 'Cairo' },
  { value: 'الجيزة', ar: 'الجيزة', en: 'Giza' },
  { value: 'الإسكندرية', ar: 'الإسكندرية', en: 'Alexandria' },
  { value: 'الدقهلية', ar: 'الدقهلية', en: 'Dakahlia' },
  { value: 'الشرقية', ar: 'الشرقية', en: 'Sharqia' },
  { value: 'القليوبية', ar: 'القليوبية', en: 'Qalyubia' },
  { value: 'الغربية', ar: 'الغربية', en: 'Gharbia' },
  { value: 'المنوفية', ar: 'المنوفية', en: 'Monufia' },
  { value: 'البحيرة', ar: 'البحيرة', en: 'Beheira' },
  { value: 'بورسعيد', ar: 'بورسعيد', en: 'Port Said' },
  { value: 'الإسماعيلية', ar: 'الإسماعيلية', en: 'Ismailia' },
  { value: 'السويس', ar: 'السويس', en: 'Suez' },
  { value: 'دمياط', ar: 'دمياط', en: 'Damietta' },
  { value: 'كفر الشيخ', ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
  { value: 'الفيوم', ar: 'الفيوم', en: 'Faiyum' },
  { value: 'بني سويف', ar: 'بني سويف', en: 'Beni Suef' },
  { value: 'المنيا', ar: 'المنيا', en: 'Minya' },
  { value: 'أسيوط', ar: 'أسيوط', en: 'Assiut' },
  { value: 'سوهاج', ar: 'سوهاج', en: 'Sohag' },
  { value: 'قنا', ar: 'قنا', en: 'Qena' },
  { value: 'الأقصر', ar: 'الأقصر', en: 'Luxor' },
  { value: 'أسوان', ar: 'أسوان', en: 'Aswan' },
  { value: 'البحر الأحمر', ar: 'البحر الأحمر', en: 'Red Sea' },
  { value: 'مطروح', ar: 'مطروح', en: 'Matrouh' },
  { value: 'الوادي الجديد', ar: 'الوادي الجديد', en: 'New Valley' },
  { value: 'شمال سيناء', ar: 'شمال سيناء', en: 'North Sinai' },
  { value: 'جنوب سيناء', ar: 'جنوب سيناء', en: 'South Sinai' },
  { value: 'خارج مصر', ar: 'خارج مصر', en: 'Outside Egypt' },
];

export const SUGGESTED_CERTIFICATIONS = [
  'Cert CII',
  'Dip CII',
  'ACII',
  'LOMA (FLMI)',
  'IFCE',
  'FRM',
  'SOA / Actuarial',
  'دبلوم التأمين - جامعة القاهرة',
  'وسيط تأمين معتمد (FRA)',
];

export const SUGGESTED_INTERESTS = [
  'التأمين الطبي',
  'إدارة المطالبات',
  'الموافقات المسبقة (TPA)',
  'الاكتتاب التأميني',
  'إعادة التأمين',
  'التحول الرقمي (InsurTech)',
  'الشبكات الطبية',
  'تشريعات الرقابة المالية',
];

export function getSpecialtyLabel(value, lang = 'ar') {
  if (!value) return '';
  const match = INSURANCE_SPECIALTIES.find((item) => item.value === value);
  return match ? match[lang] : value;
}

export function getMemberTypeInfo(value, lang = 'ar') {
  const match = MEMBER_TYPES.find((item) => item.value === value) || MEMBER_TYPES[0];
  return {
    label: match[lang],
    badge: match.badge,
  };
}

export function getCityLabel(value, lang = 'ar') {
  if (!value) return '';
  const match = EGYPTIAN_GOVERNORATES.find((item) => item.value === value);
  return match ? match[lang] : value;
}
