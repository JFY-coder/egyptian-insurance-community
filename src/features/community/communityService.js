import { isSupabaseConfigured, supabase } from '../../services/supabase';

const POST_SELECT_QUERY = `
  id,
  author_id,
  section_slug,
  category_id,
  title,
  content,
  status,
  is_pinned,
  comments_count,
  reactions_count,
  created_at,
  updated_at,
  author:public_profiles!posts_author_id_fkey (
    id,
    display_name,
    avatar_url,
    member_type,
    job_title,
    company,
    insurance_specialty
  ),
  category:categories!posts_category_id_fkey (
    id,
    section_slug,
    slug,
    name_ar,
    name_en
  )
`;

const COMMENT_SELECT_QUERY = `
  id,
  post_id,
  author_id,
  parent_id,
  content,
  status,
  reactions_count,
  created_at,
  updated_at,
  author:public_profiles!comments_author_id_fkey (
    id,
    display_name,
    avatar_url,
    member_type,
    job_title,
    company,
    insurance_specialty
  )
`;

export async function fetchCategories(sectionSlug) {
  if (!isSupabaseConfigured || !supabase) {
    return { categories: [], error: null };
  }

  let query = supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (sectionSlug) {
    query = query.eq('section_slug', sectionSlug);
  }

  const { data, error } = await query;
  return { categories: data || [], error };
}

export async function fetchSectionPosts({
  sectionSlug,
  categoryId = '',
  search = '',
  sortBy = 'newest',
  includeHidden = false,
  limit = 40,
} = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { posts: [], error: null };
  }

  let query = supabase
    .from('posts')
    .select(POST_SELECT_QUERY)
    .order('is_pinned', { ascending: false });

  if (sectionSlug) {
    query = query.eq('section_slug', sectionSlug);
  }

  if (!includeHidden) {
    query = query.eq('status', 'published');
  }

  if (categoryId) {
    query = query.eq('category_id', Number(categoryId));
  }

  if (search.trim()) {
    const safeTerm = search.trim().replace(/[%_,]/g, '');
    if (safeTerm) {
      query = query.or(`title.ilike.%${safeTerm}%,content.ilike.%${safeTerm}%`);
    }
  }

  if (sortBy === 'popular') {
    query = query.order('reactions_count', { ascending: false }).order('created_at', { ascending: false });
  } else if (sortBy === 'discussed') {
    query = query.order('comments_count', { ascending: false }).order('created_at', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query.limit(limit);
  return { posts: data || [], error };
}

export async function fetchLatestHomePosts(limit = 3) {
  if (!isSupabaseConfigured || !supabase) {
    return { posts: [], error: null };
  }

  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT_QUERY)
    .eq('status', 'published')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);

  return { posts: data || [], error };
}

export async function fetchPostThread(postId) {
  if (!isSupabaseConfigured || !supabase || !postId) {
    return { post: null, comments: [], reactions: [], error: null };
  }

  const numericId = Number(postId);
  if (Number.isNaN(numericId)) {
    return { post: null, comments: [], reactions: [], error: new Error('INVALID_POST_ID') };
  }

  const [postRes, commentsRes, postReactionsRes] = await Promise.all([
    supabase.from('posts').select(POST_SELECT_QUERY).eq('id', numericId).maybeSingle(),
    supabase
      .from('comments')
      .select(COMMENT_SELECT_QUERY)
      .eq('post_id', numericId)
      .order('created_at', { ascending: true }),
    supabase
      .from('reactions')
      .select('id, user_id, post_id, comment_id, reaction_type')
      .eq('post_id', numericId),
  ]);

  if (postRes.error || !postRes.data) {
    return {
      post: null,
      comments: [],
      reactions: [],
      error: postRes.error || null,
    };
  }

  const comments = commentsRes.data || [];
  let commentReactions = [];

  if (comments.length > 0) {
    const commentIds = comments.map((c) => c.id);
    const { data: cReacts } = await supabase
      .from('reactions')
      .select('id, user_id, post_id, comment_id, reaction_type')
      .in('comment_id', commentIds);
    commentReactions = cReacts || [];
  }

  return {
    post: postRes.data,
    comments,
    reactions: [...(postReactionsRes.data || []), ...commentReactions],
    error: commentsRes.error || postReactionsRes.error || null,
  };
}

export async function createPost({ authorId, sectionSlug, categoryId, title, content }) {
  if (!isSupabaseConfigured || !supabase) {
    return { post: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: authorId,
      section_slug: sectionSlug,
      category_id: Number(categoryId),
      title: title.trim(),
      content: content.trim(),
    })
    .select(POST_SELECT_QUERY)
    .single();

  return { post: data, error };
}

export async function updatePost(postId, { categoryId, title, content }) {
  if (!isSupabaseConfigured || !supabase) {
    return { post: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const updates = {};
  if (categoryId !== undefined) updates.category_id = Number(categoryId);
  if (title !== undefined) updates.title = title.trim();
  if (content !== undefined) updates.content = content.trim();

  const { data, error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', Number(postId))
    .select(POST_SELECT_QUERY)
    .single();

  return { post: data, error };
}

export async function deletePost(postId) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase.from('posts').delete().eq('id', Number(postId));
  return { error };
}

export async function moderatePost(postId, { status, is_pinned }) {
  if (!isSupabaseConfigured || !supabase) {
    return { post: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const updates = {};
  if (status !== undefined) updates.status = status;
  if (is_pinned !== undefined) updates.is_pinned = Boolean(is_pinned);

  const { data, error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', Number(postId))
    .select(POST_SELECT_QUERY)
    .single();

  return { post: data, error };
}

export async function createComment({ postId, authorId, parentId = null, content }) {
  if (!isSupabaseConfigured || !supabase) {
    return { comment: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('comments')
    .insert({
      post_id: Number(postId),
      author_id: authorId,
      parent_id: parentId ? Number(parentId) : null,
      content: content.trim(),
    })
    .select(COMMENT_SELECT_QUERY)
    .single();

  return { comment: data, error };
}

export async function updateComment(commentId, content) {
  if (!isSupabaseConfigured || !supabase) {
    return { comment: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('comments')
    .update({ content: content.trim() })
    .eq('id', Number(commentId))
    .select(COMMENT_SELECT_QUERY)
    .single();

  return { comment: data, error };
}

export async function deleteComment(commentId) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase.from('comments').delete().eq('id', Number(commentId));
  return { error };
}

export async function moderateComment(commentId, status) {
  if (!isSupabaseConfigured || !supabase) {
    return { comment: null, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('comments')
    .update({ status })
    .eq('id', Number(commentId))
    .select(COMMENT_SELECT_QUERY)
    .single();

  return { comment: data, error };
}

export async function toggleReaction({ userId, postId = null, commentId = null, reactionType = 'like' }) {
  if (!isSupabaseConfigured || !supabase) {
    return { added: false, error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  let existingQuery = supabase
    .from('reactions')
    .select('id')
    .eq('user_id', userId)
    .eq('reaction_type', reactionType);

  if (postId) {
    existingQuery = existingQuery.eq('post_id', Number(postId));
  } else {
    existingQuery = existingQuery.eq('comment_id', Number(commentId));
  }

  const { data: existing, error: findErr } = await existingQuery.maybeSingle();
  if (findErr) {
    return { added: false, error: findErr };
  }

  if (existing?.id) {
    const { error: delErr } = await supabase.from('reactions').delete().eq('id', existing.id);
    return { added: false, error: delErr };
  }

  const { error: insErr } = await supabase.from('reactions').insert({
    user_id: userId,
    post_id: postId ? Number(postId) : null,
    comment_id: commentId ? Number(commentId) : null,
    reaction_type: reactionType,
  });

  return { added: !insErr, error: insErr };
}

export async function submitContentReport({ reporterId, postId = null, commentId = null, reason, details = '' }) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase.from('reports').insert({
    reporter_id: reporterId,
    post_id: postId ? Number(postId) : null,
    comment_id: commentId ? Number(commentId) : null,
    reason,
    details: details.trim(),
  });

  return { error };
}

export async function fetchModerationReports(statusFilter = 'pending') {
  if (!isSupabaseConfigured || !supabase) {
    return { reports: [], error: null };
  }

  let query = supabase
    .from('reports')
    .select(
      `
      id,
      reporter_id,
      post_id,
      comment_id,
      reason,
      details,
      status,
      reviewed_by,
      resolution_note,
      created_at,
      reviewed_at,
      reporter:public_profiles!reports_reporter_id_fkey (
        id,
        display_name,
        avatar_url
      ),
      post:posts!reports_post_id_fkey (
        id,
        title,
        content,
        status,
        section_slug,
        author_id
      ),
      comment:comments!reports_comment_id_fkey (
        id,
        post_id,
        content,
        status,
        author_id
      )
    `
    )
    .order('created_at', { ascending: false })
    .limit(100);

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter);
  }

  const { data, error } = await query;
  return { reports: data || [], error };
}

export async function resolveModerationReport(reportId, reviewerId, { status, resolutionNote = '' }) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('reports')
    .update({
      status,
      reviewed_by: reviewerId,
      resolution_note: resolutionNote.trim(),
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', Number(reportId));

  return { error };
}
