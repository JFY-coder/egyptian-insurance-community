import { MessageCircle, ThumbsUp, User } from 'lucide-react';
import { Badge } from '../shared/Badge';
import { useLanguage } from '../../hooks/useLanguage';

export function PostPreviewCard({ post }) {
  const { lang } = useLanguage();

  return (
    <article className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 hover:ring-teal-600/40 hover:shadow-sm transition-all flex flex-col justify-between gap-4">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Badge variant={post.badgeVariant || 'teal'}>{post.category[lang]}</Badge>
          <span className="text-xs text-slate-400">{post.timeAgo[lang]}</span>
        </div>

        <h3 className="font-display font-bold text-base text-navy-900 leading-snug">
          {post.title[lang]}
        </h3>

        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
          {post.excerpt[lang]}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-slate-100 text-navy-900 flex items-center justify-center">
            <User className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-semibold text-slate-700">{post.author[lang]}</span>
            {post.role && (
              <span className="text-slate-400 ms-1.5 hidden sm:inline">
                • {post.role[lang]}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="w-3.5 h-3.5" />
            {post.likes}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5" />
            {post.comments}
          </span>
        </div>
      </div>
    </article>
  );
}
