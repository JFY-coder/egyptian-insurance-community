import { useEffect, useState } from 'react';
import { AlertCircle, FileEdit, PlusCircle, Send, X } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export function PostComposerModal({
  isOpen,
  onClose,
  categories = [],
  initialCategoryId = '',
  editingPost = null,
  onSubmit,
}) {
  const { lang } = useLanguage();
  const isEditing = Boolean(editingPost);

  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingPost) {
      setCategoryId(String(editingPost.category_id || ''));
      setTitle(editingPost.title || '');
      setContent(editingPost.content || '');
    } else {
      const defaultCat =
        initialCategoryId || (categories.length > 0 ? String(categories[0].id) : '');
      setCategoryId(defaultCat);
      setTitle('');
      setContent('');
    }
  }, [isOpen, editingPost, initialCategoryId, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!categoryId) {
      setErrorMsg(
        lang === 'ar' ? 'يرجى اختيار تصنيف الموضوع.' : 'Please select a topic category.'
      );
      return;
    }

    if (title.trim().length < 5) {
      setErrorMsg(
        lang === 'ar'
          ? 'يجب أن يتكون عنوان الموضوع من 5 أحرف على الأقل.'
          : 'Post title must be at least 5 characters.'
      );
      return;
    }

    if (content.trim().length < 10) {
      setErrorMsg(
        lang === 'ar'
          ? 'يجب أن يتكون محتوى الموضوع من 10 أحرف على الأقل.'
          : 'Post content must be at least 10 characters.'
      );
      return;
    }

    setSubmitting(true);
    const result = await onSubmit({
      categoryId: Number(categoryId),
      title: title.trim(),
      content: content.trim(),
    });
    setSubmitting(false);

    if (result?.error) {
      setErrorMsg(
        result.error.message ||
          (lang === 'ar'
            ? 'تعذر حفظ الموضوع. تأكد من تفعيل بريدك الإلكتروني والمحاولة مجدداً.'
            : 'Could not save post. Ensure your email is verified and try again.')
      );
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden my-8">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {isEditing ? (
              <FileEdit className="w-5 h-5 text-teal-700" />
            ) : (
              <PlusCircle className="w-5 h-5 text-teal-700" />
            )}
            <h2 className="font-display font-bold text-lg text-navy-900">
              {isEditing
                ? lang === 'ar'
                  ? 'تعديل الموضوع'
                  : 'Edit Discussion Post'
                : lang === 'ar'
                ? 'نشر موضوع جديد'
                : 'Create New Discussion Post'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p>{errorMsg}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {lang === 'ar' ? 'التصنيف الفرعي' : 'Topic Category'}{' '}
              <span className="text-red-500">*</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'ar' ? cat.name_ar : cat.name_en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-slate-700">
                {lang === 'ar' ? 'عنوان الموضوع' : 'Title'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-slate-400">{title.length} / 200</span>
            </div>
            <input
              type="text"
              dir="auto"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'اكتب عنواناً واضحاً يلخص سؤالك أو موضوع النقاش (يدعم العربية والإنجليزية)...'
                  : 'Write a clear, descriptive title (Arabic or English supported)...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-slate-700">
                {lang === 'ar' ? 'تفاصيل الموضوع' : 'Content'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-slate-400">{content.length} / 15000</span>
            </div>
            <textarea
              dir="auto"
              rows={7}
              required
              maxLength={15000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'اطرح فكرتك أو استفسارك المهني بالتفصيل. يرجى عدم إدراج أي بيانات شخصية سرية تخص عملاء أو مرضى...'
                  : 'Share your insight, question, or discussion points. Do not include confidential client or patient data...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold px-6 py-2.5 text-sm shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting
                  ? lang === 'ar'
                    ? 'جاري الحفظ...'
                    : 'Publishing...'
                  : isEditing
                  ? lang === 'ar'
                    ? 'حفظ التعديلات'
                    : 'Save Changes'
                  : lang === 'ar'
                  ? 'نشر الموضوع'
                  : 'Publish Post'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
