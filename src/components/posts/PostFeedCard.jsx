import { Link } from 'react-router-dom';
import { EyeOff, MessageCircle, Pin, ThumbsUp } from 'lucide-react';
import { MemberAvatar } from '../profiles/MemberAvatar';
import { Badge } from '../shared/Badge';
import { formatPostTimestamp } from '../../features/community/communityConstants';
import { getSpecialtyLabel } from '../../features/profiles/profileConstants';
import { useLanguage } from '../../hooks/useLanguage';

export function PostFeedCard({ post, badgeVariant = 'teal' }) {
  const { lang } = useLanguage();

  const categoryName = post.category
    ? lang === 'ar'
      ? post.category.name_ar
      : post.category.name_en
    : '';

  const authorName =
    post.author?.display_name || (lang === 'ar' ? 'عضو المجتمع' : 'Community Member');
  const authorSubtitle =
    post.author?.job_title ||
    getSpecialtyLabel(post.author?.insurance_specialty, lang) ||
    '';

  return (
    <article
      className={`bg-white rounded-2xl p-5 sm:p-6 ring-1 transition-all flex flex-col justify-between gap-4 ${
        post.status === 'hidden'
          ? 'ring-red-200 bg-red-50/20 opacity-85'
          : post.is_pinned
          ? 'ring-amber-300/90 shadow-xs'
          : 'ring-slate-200/85 hover:ring-teal-600/45 hover:shadow-sm'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {post.is_pinned && (
              <Badge variant="amber">
                <Pin className="w-3 h-3" />
                {lang === 'ar' ? 'مثبّت' : 'Pinned'}
              </Badge>
            )}
            {post.status === 'hidden' && (
              <Badge variant="slate">
                <EyeOff className="w-3 h-3" />
                {lang === 'ar' ? 'مخفي إشرافياً' : 'Hidden by Moderator'}
              </Badge>
            )}
            {categoryName && <Badge variant={badgeVariant}>{categoryName}</Badge>}
          </div>

          <span className="text-xs text-slate-400">
            {formatPostTimestamp(post.created_at, lang)}
          </span>
        </div>

        <Link to={`/posts/${post.id}`} className="block group space-y-2">
          <h3
            dir="auto"
            className="font-display font-bold text-base sm:text-lg text-navy-900 group-hover:text-teal-800 transition-colors leading-snug"
          >
            {post.title}
          </h3>
          <p
            dir="auto"
            className="text-sm text-slate-600 leading-relaxed line-clamp-3 whitespace-pre-line"
          >
            {post.content}
          </p>
        </Link>
      </div>

      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-500">
        <Link
          to={post.author?.id ? `/members/${post.author.id}` : '#'}
          className="flex items-center gap-2.5 min-w-0 hover:opacity-90"
        >
          <MemberAvatar
            name={authorName}
            avatarUrl={post.author?.avatar_url || ''}
            size="xs"
          />
          <div className="min-w-0">
            <span className="font-semibold text-navy-900 block truncate">
              {authorName}
            </span>
            {authorSubtitle && (
              <span className="text-[11px] text-slate-400 block truncate">
                {authorSubtitle}
              </span>
            )}
          </div>
        </Link>

        <Link
          to={`/posts/${post.id}`}
          className="flex items-center gap-3.5 text-slate-500 hover:text-teal-700 font-medium flex-shrink-0"
        >
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="w-3.5 h-3.5" />
            {post.reactions_count || 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5" />
            {post.comments_count || 0}
          </span>
        </Link>
      </div>
    </article>
  );
}
