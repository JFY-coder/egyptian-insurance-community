import { useNavigate } from 'react-router-dom';
import { Lightbulb, ThumbsUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function ReactionBar({
  reactions = [],
  postId = null,
  commentId = null,
  onToggle,
  compact = false,
}) {
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const targetReactions = reactions.filter((r) =>
    postId ? r.post_id === postId : r.comment_id === commentId
  );

  const likeCount = targetReactions.filter((r) => r.reaction_type === 'like').length;
  const insightfulCount = targetReactions.filter((r) => r.reaction_type === 'insightful').length;

  const userLiked = Boolean(
    user?.id &&
      targetReactions.some((r) => r.user_id === user.id && r.reaction_type === 'like')
  );
  const userInsightful = Boolean(
    user?.id &&
      targetReactions.some((r) => r.user_id === user.id && r.reaction_type === 'insightful')
  );

  const handleClick = (type) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isEmailVerified) {
      navigate('/verify-email');
      return;
    }
    onToggle(type);
  };

  const btnPadding = compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs sm:text-sm';

  return (
    <div className="inline-flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={() => handleClick('like')}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${btnPadding} ${
          userLiked
            ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-600/35'
            : 'bg-slate-100/90 hover:bg-slate-200/70 text-slate-600'
        }`}
      >
        <ThumbsUp className={`w-3.5 h-3.5 ${userLiked ? 'text-teal-700' : ''}`} />
        <span>{lang === 'ar' ? 'أعجبني' : 'Like'}</span>
        {likeCount > 0 && (
          <span className="rounded-full bg-white/80 px-1.5 text-[11px] font-bold">
            {likeCount}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => handleClick('insightful')}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${btnPadding} ${
          userInsightful
            ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-600/35'
            : 'bg-slate-100/90 hover:bg-slate-200/70 text-slate-600'
        }`}
      >
        <Lightbulb className={`w-3.5 h-3.5 ${userInsightful ? 'text-amber-600' : ''}`} />
        <span>{lang === 'ar' ? 'طرح قيّم' : 'Insightful'}</span>
        {insightfulCount > 0 && (
          <span className="rounded-full bg-white/80 px-1.5 text-[11px] font-bold">
            {insightfulCount}
          </span>
        )}
      </button>
    </div>
  );
}
