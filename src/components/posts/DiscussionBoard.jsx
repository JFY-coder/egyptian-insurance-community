import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  MailWarning,
  MessageSquarePlus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { NavIcon } from '../navigation/NavIcon';
import { Badge } from '../shared/Badge';
import { PostFeedCard } from './PostFeedCard';
import { PostComposerModal } from './PostComposerModal';
import {
  createPost,
  fetchCategories,
  fetchSectionPosts,
} from '../../features/community/communityService';
import { SORT_OPTIONS } from '../../features/community/communityConstants';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function DiscussionBoard({
  sectionSlug,
  icon,
  badgeAr,
  badgeEn,
  badgeVariant = 'teal',
  titleAr,
  titleEn,
  descriptionAr,
  descriptionEn,
  ctaAr,
  ctaEn,
}) {
  const { lang } = useLanguage();
  const { user, isAuthenticated, isEmailVerified, isModerator } = useAuth();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [includeHidden, setIncludeHidden] = useState(false);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCategories(sectionSlug).then(({ categories: list }) => {
      if (active) setCategories(list);
    });
    return () => {
      active = false;
    };
  }, [sectionSlug]);

  const loadPosts = useCallback(() => {
    setLoading(true);
    fetchSectionPosts({
      sectionSlug,
      categoryId: selectedCategory,
      search,
      sortBy,
      includeHidden: isModerator && includeHidden,
    }).then(({ posts: list }) => {
      setPosts(list);
      setLoading(false);
    });
  }, [sectionSlug, selectedCategory, search, sortBy, isModerator, includeHidden]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPosts();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  const handleCreatePost = async ({ categoryId, title, content }) => {
    if (!user?.id) return { error: new Error('NOT_AUTHENTICATED') };
    const { post, error } = await createPost({
      authorId: user.id,
      sectionSlug,
      categoryId,
      title,
      content,
    });
    if (!error && post) {
      setPosts((prev) => [post, ...prev]);
    }
    return { post, error };
  };

  return (
    <div>
      {/* Section Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <NavIcon name={icon} className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <Badge variant={badgeVariant}>{lang === 'ar' ? badgeAr : badgeEn}</Badge>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
                {lang === 'ar' ? titleAr : titleEn}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lang === 'ar' ? descriptionAr : descriptionEn}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            {isModerator && (
              <Link
                to="/moderation"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2.5 text-xs font-semibold text-navy-900 transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>{lang === 'ar' ? 'لوحة الإشراف' : 'Moderation'}</span>
              </Link>
            )}

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5 shadow-xs transition-colors"
              >
                <Lock className="w-4 h-4 text-teal-300" />
                <span>
                  {lang === 'ar' ? `سجّل الدخول لـ ${ctaAr}` : `Sign in to ${ctaEn}`}
                </span>
              </Link>
            ) : !isEmailVerified ? (
              <Link
                to="/verify-email"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2.5 shadow-xs transition-colors"
              >
                <MailWarning className="w-4 h-4" />
                <span>
                  {lang === 'ar' ? 'فعّل بريدك للنشر' : 'Verify Email to Post'}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 shadow-xs transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>{lang === 'ar' ? ctaAr : ctaEn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Discussion Feed */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === ''
                ? 'bg-navy-900 text-white shadow-2xs'
                : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            {lang === 'ar' ? 'كل الموضوعات' : 'All Topics'}
          </button>

          {categories.map((cat) => {
            const active = String(selectedCategory) === String(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(active ? '' : String(cat.id))}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white shadow-2xs'
                    : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {lang === 'ar' ? cat.name_ar : cat.name_en}
              </button>
            );
          })}
        </div>

        {/* Search & Sort Bar */}
        <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              dir="auto"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث في عناوين ومحتوى النقاشات...'
                  : 'Search discussion titles and content...'
              }
              className="w-full rounded-xl border border-slate-300 ps-10 pe-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {isModerator && (
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHidden}
                  onChange={(e) => setIncludeHidden(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 accent-teal-700"
                />
                <span>{lang === 'ar' ? 'إظهار المخفي إشرافياً' : 'Show hidden'}</span>
              </label>
            )}

            <div className="inline-flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Posts Feed */}
        {loading ? (
          <div className="py-14 text-center text-sm text-slate-500">
            {lang === 'ar' ? 'جاري تحميل النقاشات...' : 'Loading discussions...'}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 ring-1 ring-slate-200/80 text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <NavIcon name={icon} className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-lg text-navy-900">
              {search || selectedCategory
                ? lang === 'ar'
                  ? 'لا توجد منشورات مطابقة لخيارات التصفية الحالية'
                  : 'No discussions match your current filter'
                : lang === 'ar'
                ? 'لا توجد منشورات منشورة في هذا القسم بعد — بادر بطرح أول موضوع!'
                : 'No discussions published in this section yet — start the first conversation!'}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {lang === 'ar'
                ? 'شارك سؤالك أو خبرتك المهنية مع أعضاء مجتمع التأمين المصري لإثراء النقاش.'
                : 'Share a question, case insight, or topic with members of the Egyptian Insurance Community.'}
            </p>
            {isAuthenticated && isEmailVerified && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>{lang === 'ar' ? ctaAr : ctaEn}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {posts.map((post) => (
              <PostFeedCard key={post.id} post={post} badgeVariant={badgeVariant} />
            ))}
          </div>
        )}
      </div>

      <PostComposerModal
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        categories={categories}
        initialCategoryId={selectedCategory}
        onSubmit={handleCreatePost}
      />
    </div>
  );
}
