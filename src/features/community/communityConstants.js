export const REPORT_REASONS = [
  {
    value: 'spam',
    ar: 'محتوى ترويجي مزعج أو إعلان غير مصرح',
    en: 'Spam or unauthorized promotion',
  },
  {
    value: 'confidential_data',
    ar: 'إفشاء بيانات سرية لعملاء أو مرضى أو وثائق خاصة',
    en: 'Exposure of confidential client, patient, or policy data',
  },
  {
    value: 'misinformation',
    ar: 'معلومات تأمينية أو طبية أو تنظيمية مضللة',
    en: 'Misleading insurance, clinical, or regulatory information',
  },
  {
    value: 'harassment',
    ar: 'إساءة أو مخالفة آداب الحوار المهني',
    en: 'Harassment or unprofessional conduct',
  },
  {
    value: 'off_topic',
    ar: 'موضوع في غير القسم المناسب',
    en: 'Off-topic for this section',
  },
  {
    value: 'other',
    ar: 'سبب آخر يحتاج مراجعة الإشراف',
    en: 'Other moderation concern',
  },
];

export const REACTION_TYPES = [
  {
    value: 'like',
    ar: 'أعجبني',
    en: 'Like',
  },
  {
    value: 'insightful',
    ar: 'طرح قيّم',
    en: 'Insightful',
  },
];

export const SORT_OPTIONS = [
  { value: 'newest', ar: 'الأحدث نشراً', en: 'Newest First' },
  { value: 'popular', ar: 'الأكثر تفاعلاً', en: 'Most Reactions' },
  { value: 'discussed', ar: 'الأكثر تعليقاً', en: 'Most Discussed' },
];

export function formatPostTimestamp(isoDate, lang = 'ar') {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSeconds < 60) {
    return lang === 'ar' ? 'الآن' : 'Just now';
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return lang === 'ar' ? `منذ ${diffMinutes} د` : `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return lang === 'ar' ? `منذ ${diffHours} س` : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return lang === 'ar' ? `منذ ${diffDays} يوم` : `${diffDays}d ago`;
  }

  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function getReportReasonLabel(value, lang = 'ar') {
  const found = REPORT_REASONS.find((r) => r.value === value);
  return found ? found[lang] : value;
}
