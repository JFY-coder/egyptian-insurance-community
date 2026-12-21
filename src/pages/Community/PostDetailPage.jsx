import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CornerDownLeft,
  Edit3,
  Eye,
  EyeOff,
  Flag,
  Lock,
  MailWarning,
  MessageCircle,
  Pin,
  Send,
  Trash2,
} from 'lucide-react';
import {
  createComment,
  deleteComment,
  deletePost,
  fetchCategories,
  fetchPostThread,
  moderateComment,
  moderatePost,
  toggleReaction,
  updateComment,
  updatePost,
} from '../../features/community/communityService';
import { formatPostTimestamp } from '../../features/community/communityConstants';
import { getSpecialtyLabel } from '../../features/profiles/profileConstants';
import { MemberAvatar } from '../../components/profiles/MemberAvatar';
import { Badge } from '../../components/shared/Badge';
import { ReactionBar } from '../../components/posts/ReactionBar';
import { PostComposerModal } from '../../components/posts/PostComposerModal';
import { ReportContentModal } from '../../components/posts/ReportContentModal';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, isRTL } = useLanguage();
  const { user, isAuthenticated, isEmailVerified, isModerator } = useAuth();
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [reactions, setReactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const [replyToId, setReplyToId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  const [editPostOpen, setEditPostOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState(null); // { postId, commentId }
  const [confirmDeletePost, setConfirmDeletePost] = useState(false);

  const loadThread = useCallback(async () => {
    const { post: p, comments: c, reactions: r } = await fetchPostThread(id);
    setPost(p);
    setComments(c);
    setReactions(r);
    if (p?.section_slug) {
      const { categories: cats } = await fetchCategories(p.section_slug);
      setCategories(cats);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadThread();
  }, [loadThread]);

  const handleToggleReaction = async ({ postId = null, commentId = null, reactionType }) => {
    if (!user?.id) return;
    await toggleReaction({
      userId: user.id,
      postId,
      commentId,
      reactionType,
    });
    await loadThread();
  };

  const handleUpdatePost = async ({ categoryId, title, content }) => {
    const { post: updated, error } = await updatePost(post.id, {
      categoryId,
      title,
      content,
    });
    if (!error && updated) {
      setPost(updated);
    }
    return { post: updated, error };
  };

  const handleDeletePost = async () => {
    const sectionPath =
      post?.section_slug === 'insurance-discussion'
        ? '/insurance-discussion'
        : '/general-discussion';
    const { error } = await deletePost(post.id);
    if (!error) {
      navigate(sectionPath, { replace: true });
    }
  };

  const handleTogglePin = async () => {
    const { post: updated } = await moderatePost(post.id, {
      is_pinned: !post.is_pinned,
    });
    if (updated) setPost(updated);
  };

  const handleToggleHidePost = async () => {
    const nextStatus = post.status === 'hidden' ? 'published' : 'hidden';
    const { post: updated } = await moderatePost(post.id, { status: nextStatus });
    if (updated) setPost(updated);
  };

  const handleAddComment = async (e, parentId = null) => {
    e.preventDefault();
    if (!user?.id) return;
    const text = (parentId ? replyText : newComment).trim();
    if (text.length < 2) return;

    setSubmittingComment(true);
    const { error } = await createComment({
      postId: post.id,
      authorId: user.id,
      parentId,
      content: text,
    });
    setSubmittingComment(false);

    if (!error) {
      if (parentId) {
        setReplyText('');
        setReplyToId(null);
      } else {
        setNewComment('');
      }
      await loadThread();
    }
  };

  const handleSaveCommentEdit = async (commentId) => {
    if (editingCommentText.trim().length < 2) return;
    const { error } = await updateComment(commentId, editingCommentText);
    if (!error) {
      setEditingCommentId(null);
      setEditingCommentText('');
      await loadThread();
    }
  };

  const handleDeleteComment = async (commentId) => {
    const { error } = await deleteComment(commentId);
    if (!error) {
      await loadThread();
    }
  };

  const handleToggleHideComment = async (comment) => {
    const nextStatus = comment.status === 'hidden' ? 'published' : 'hidden';
    const { error } = await moderateComment(comment.id, nextStatus);
    if (!error) {
      await loadThread();
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        {lang === 'ar' ? 'جاري تحميل الموضوع والتعليقات...' : 'Loading discussion thread...'}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-xl sm:text-2xl text-navy-900">
          {lang === 'ar'
            ? 'الموضوع غير موجود أو تم إخفاؤه'
            : 'Discussion Not Found or Unavailable'}
        </h1>
        <Link
          to="/general-discussion"
          className="inline-flex items-center justify-center rounded-xl bg-navy-900 text-white px-5 py-2.5 text-sm font-semibold"
        >
          {lang === 'ar' ? 'العودة إلى النقاشات' : 'Back to Discussions'}
        </Link>
      </div>
    );
  }

  const sectionPath =
    post.section_slug === 'insurance-discussion'
      ? '/insurance-discussion'
      : '/general-discussion';
  const sectionLabel =
    post.section_slug === 'insurance-discussion'
      ? lang === 'ar'
        ? 'النقاشات التأمينية المتخصصة'
        : 'Insurance Discussions'
      : lang === 'ar'
      ? 'النقاشات العامة'
      : 'General Discussion';

  const isPostOwner = Boolean(user?.id && user.id === post.author_id);
  const authorName =
    post.author?.display_name || (lang === 'ar' ? 'عضو المجتمع' : 'Community Member');
  const authorSubtitle =
    post.author?.job_title ||
    getSpecialtyLabel(post.author?.insurance_specialty, lang) ||
    '';

  const topLevelComments = comments.filter((c) => !c.parent_id);
  const repliesByParent = comments.reduce((acc, c) => {
    if (c.parent_id) {
      acc[c.parent_id] = acc[c.parent_id] || [];
      acc[c.parent_id].push(c);
    }
    return acc;
  }, {});

  const renderCommentCard = (comment, isReply = false) => {
    const isCommentOwner = Boolean(user?.id && user.id === comment.author_id);
    const cAuthorName =
      comment.author?.display_name || (lang === 'ar' ? 'عضو المجتمع' : 'Community Member');
    const cSubtitle =
      comment.author?.job_title ||
      getSpecialtyLabel(comment.author?.insurance_specialty, lang) ||
      '';
    const childReplies = repliesByParent[comment.id] || [];

    return (
      <div
        key={comment.id}
        className={`${isReply ? 'ms-6 sm:ms-10 mt-3 border-s-2 border-slate-200 ps-4' : ''}`}
      >
        <div
          className={`rounded-2xl p-4 sm:p-5 ring-1 ${
            comment.status === 'hidden'
              ? 'bg-red-50/40 ring-red-200'
              : 'bg-white ring-slate-200/80'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <Link
              to={comment.author?.id ? `/members/${comment.author.id}` : '#'}
              className="flex items-center gap-2.5 min-w-0"
            >
              <MemberAvatar
                name={cAuthorName}
                avatarUrl={comment.author?.avatar_url || ''}
                size="sm"
              />
              <div className="min-w-0">
                <span className="font-semibold text-sm text-navy-900 block truncate">
                  {cAuthorName}
                </span>
                <span className="text-xs text-slate-400 block truncate">
                  {cSubtitle ? `${cSubtitle} • ` : ''}
                  {formatPostTimestamp(comment.created_at, lang)}
                </span>
              </div>
            </Link>

            {comment.status === 'hidden' && (
              <Badge variant="slate">
                <EyeOff className="w-3 h-3" />
                {lang === 'ar' ? 'مخفي إشرافياً' : 'Hidden'}
              </Badge>
            )}
          </div>

          {editingCommentId === comment.id ? (
            <div className="space-y-2.5">
              <textarea
                dir="auto"
                rows={3}
                value={editingCommentText}
                onChange={(e) => setEditingCommentText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingCommentId(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCommentEdit(comment.id)}
                  className="rounded-lg bg-teal-700 text-white px-3 py-1 text-xs font-semibold cursor-pointer"
                >
                  {lang === 'ar' ? 'حفظ' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <p
              dir="auto"
              className="text-sm text-slate-700 leading-relaxed whitespace-pre-line mb-3.5"
            >
              {comment.content}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-100">
            <ReactionBar
              reactions={reactions}
              commentId={comment.id}
              compact={true}
              onToggle={(type) =>
                handleToggleReaction({ commentId: comment.id, reactionType: type })
              }
            />

            <div className="flex items-center gap-2 text-xs text-slate-500">
              {!isReply && isAuthenticated && isEmailVerified && post.status === 'published' && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyToId(replyToId === comment.id ? null : comment.id);
                    setReplyText('');
                  }}
                  className="inline-flex items-center gap-1 hover:text-teal-700 font-semibold px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <CornerDownLeft className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'رد' : 'Reply'}</span>
                </button>
              )}

              {isCommentOwner && comment.status === 'published' && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCommentId(comment.id);
                    setEditingCommentText(comment.content);
                  }}
                  className="hover:text-navy-900 px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  {lang === 'ar' ? 'تعديل' : 'Edit'}
                </button>
              )}

              {(isCommentOwner || isModerator) && (
                <button
                  type="button"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg cursor-pointer"
                >
                  {lang === 'ar' ? 'حذف' : 'Delete'}
                </button>
              )}

              {isModerator && (
                <button
                  type="button"
                  onClick={() => handleToggleHideComment(comment)}
                  className="text-amber-700 hover:bg-amber-50 px-2 py-1 rounded-lg font-medium cursor-pointer"
                >
                  {comment.status === 'hidden'
                    ? lang === 'ar'
                      ? 'إظهار'
                      : 'Restore'
                    : lang === 'ar'
                    ? 'إخفاء'
                    : 'Hide'}
                </button>
              )}

              {isAuthenticated && isEmailVerified && !isCommentOwner && (
                <button
                  type="button"
                  onClick={() => setReportTarget({ postId: null, commentId: comment.id })}
                  className="text-slate-400 hover:text-red-600 px-1.5 py-1 rounded-lg cursor-pointer"
                  title={lang === 'ar' ? 'إبلاغ' : 'Report'}
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Inline Reply Form */}
        {replyToId === comment.id && (
          <form
            onSubmit={(e) => handleAddComment(e, comment.id)}
            className="mt-2.5 ms-6 sm:ms-10 flex gap-2"
          >
            <input
              type="text"
              dir="auto"
              required
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={
                lang === 'ar' ? `الرد على ${cAuthorName}...` : `Reply to ${cAuthorName}...`
              }
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingComment}
              className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {lang === 'ar' ? 'إرسال' : 'Send'}
            </button>
          </form>
        )}

        {childReplies.map((reply) => renderCommentCard(reply, true))}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to={sectionPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 transition-colors"
        >
          <BackArrow className="w-4 h-4" />
          <span>{sectionLabel}</span>
        </Link>
      </div>

      {/* Main Post Article */}
      <article className="bg-white rounded-3xl p-6 sm:p-8 ring-1 ring-slate-200/90 shadow-2xs space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {post.is_pinned && (
              <Badge variant="amber">
                <Pin className="w-3 h-3" />
                {lang === 'ar' ? 'موضوع مثبّت' : 'Pinned'}
              </Badge>
            )}
            {post.status === 'hidden' && (
              <Badge variant="slate">
                <EyeOff className="w-3 h-3" />
                {lang === 'ar' ? 'مخفي بواسطة الإشراف' : 'Hidden by Moderator'}
              </Badge>
            )}
            {post.category && (
              <Badge
                variant={
                  post.section_slug === 'insurance-discussion' ? 'indigo' : 'teal'
                }
              >
                {lang === 'ar' ? post.category.name_ar : post.category.name_en}
              </Badge>
            )}
          </div>

          <span className="text-xs text-slate-400">
            {formatPostTimestamp(post.created_at, lang)}
          </span>
        </div>

        <h1
          dir="auto"
          className="font-display font-bold text-2xl sm:text-3xl text-navy-900 leading-snug"
        >
          {post.title}
        </h1>

        {/* Author Strip */}
        <div className="flex items-center justify-between gap-3 py-3.5 border-y border-slate-100">
          <Link
            to={post.author?.id ? `/members/${post.author.id}` : '#'}
            className="flex items-center gap-3 hover:opacity-90"
          >
            <MemberAvatar
              name={authorName}
              avatarUrl={post.author?.avatar_url || ''}
              size="md"
            />
            <div>
              <span className="font-display font-bold text-sm sm:text-base text-navy-900 block">
                {authorName}
              </span>
              {authorSubtitle && (
                <span className="text-xs text-slate-500 block">{authorSubtitle}</span>
              )}
            </div>
          </Link>
        </div>

        {/* Post Body */}
        <div
          dir="auto"
          className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line"
        >
          {post.content}
        </div>

        {/* Post Reactions & Controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <ReactionBar
            reactions={reactions}
            postId={post.id}
            onToggle={(type) =>
              handleToggleReaction({ postId: post.id, reactionType: type })
            }
          />

          <div className="flex items-center gap-2 flex-wrap">
            {isModerator && (
              <>
                <button
                  type="button"
                  onClick={handleTogglePin}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer"
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>
                    {post.is_pinned
                      ? lang === 'ar'
                        ? 'إلغاء التثبيت'
                        : 'Unpin'
                      : lang === 'ar'
                      ? 'تثبيت'
                      : 'Pin'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleHidePost}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {post.status === 'hidden' ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'إظهار المنشور' : 'Restore'}</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'إخفاء إشرافي' : 'Hide'}</span>
                    </>
                  )}
                </button>
              </>
            )}

            {isPostOwner && post.status === 'published' && (
              <button
                type="button"
                onClick={() => setEditPostOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
              </button>
            )}

            {(isPostOwner || isModerator) && (
              <>
                {confirmDeletePost ? (
                  <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl px-2.5 py-1">
                    <span className="text-xs text-red-800 font-medium">
                      {lang === 'ar' ? 'تأكيد الحذف؟' : 'Delete?'}
                    </span>
                    <button
                      type="button"
                      onClick={handleDeletePost}
                      className="text-xs font-bold text-red-700 hover:underline cursor-pointer"
                    >
                      {lang === 'ar' ? 'نعم' : 'Yes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeletePost(false)}
                      className="text-xs text-slate-500 hover:underline cursor-pointer"
                    >
                      {lang === 'ar' ? 'لا' : 'No'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeletePost(true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                  </button>
                )}
              </>
            )}

            {isAuthenticated && isEmailVerified && !isPostOwner && (
              <button
                type="button"
                onClick={() => setReportTarget({ postId: post.id, commentId: null })}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إبلاغ' : 'Report'}</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-teal-700" />
          <h2 className="font-display font-bold text-lg text-navy-900">
            {lang === 'ar'
              ? `التعليقات والمشاركات (${post.comments_count || 0})`
              : `Comments & Replies (${post.comments_count || 0})`}
          </h2>
        </div>

        {/* New Comment Box */}
        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {lang === 'ar'
                ? 'سجّل دخولك للمشاركة بالتعليق أو التفاعل مع هذا الموضوع.'
                : 'Sign in to join this discussion and post comments.'}
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 text-white px-4 py-2 text-xs sm:text-sm font-semibold"
            >
              <Lock className="w-3.5 h-3.5 text-teal-300" />
              <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
            </Link>
          </div>
        ) : !isEmailVerified ? (
          <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-amber-950">
              {lang === 'ar'
                ? 'يرجى تأكيد بريدك الإلكتروني لتفعيل التعليق والتفاعل في المجتمع.'
                : 'Please verify your email address to comment and react.'}
            </p>
            <Link
              to="/verify-email"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 text-white px-4 py-2 text-xs sm:text-sm font-semibold"
            >
              <MailWarning className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تأكيد البريد' : 'Verify Email'}</span>
            </Link>
          </div>
        ) : post.status === 'published' ? (
          <form
            onSubmit={(e) => handleAddComment(e, null)}
            className="bg-white rounded-2xl p-5 ring-1 ring-slate-200/80 space-y-3"
          >
            <textarea
              dir="auto"
              rows={3}
              required
              maxLength={4000}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'أضف تعليقك أو مساهمتك المهنية في هذا النقاش...'
                  : 'Write a thoughtful comment or answer...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submittingComment || newComment.trim().length < 2}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold px-5 py-2 text-xs sm:text-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إضافة تعليق' : 'Post Comment'}</span>
              </button>
            </div>
          </form>
        ) : null}

        {/* Thread List */}
        {topLevelComments.length === 0 ? (
          <div className="bg-white/70 rounded-2xl p-8 ring-1 ring-slate-200/60 text-center text-sm text-slate-500">
            {lang === 'ar'
              ? 'لا توجد تعليقات بعد. كن أول المشاركين بالرأي!'
              : 'No comments yet. Be the first to share your thoughts!'}
          </div>
        ) : (
          <div className="space-y-4">
            {topLevelComments.map((comment) => renderCommentCard(comment, false))}
          </div>
        )}
      </section>

      <PostComposerModal
        isOpen={editPostOpen}
        onClose={() => setEditPostOpen(false)}
        categories={categories}
        editingPost={post}
        onSubmit={handleUpdatePost}
      />

      <ReportContentModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        postId={reportTarget?.postId || null}
        commentId={reportTarget?.commentId || null}
      />
    </div>
  );
}
