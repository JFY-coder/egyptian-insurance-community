import { DiscussionBoard } from '../../components/posts/DiscussionBoard';

export function GeneralDiscussionPage() {
  return (
    <DiscussionBoard
      sectionSlug="general-discussion"
      icon="MessageSquare"
      badgeAr="القسم الأول • مجتمع مفتوح"
      badgeEn="Section 01 • Open Community"
      badgeVariant="teal"
      titleAr="النقاشات العامة"
      titleEn="General Discussion"
      descriptionAr="مساحة ترحيبية للحوارات العامة، التعارف بين الأعضاء، طرح التساؤلات غير التخصصية، وبناء شبكة علاقات مهنية داخل مجتمع التأمين المصري."
      descriptionEn="A welcoming space for general community conversations, introductions, questions, and networking across the Egyptian insurance community."
      ctaAr="بدء نقاش عام"
      ctaEn="Start Discussion"
    />
  );
}
