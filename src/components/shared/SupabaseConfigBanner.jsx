import { useState } from 'react';
import { Database, X } from 'lucide-react';
import { isSupabaseConfigured } from '../../services/supabase';
import { useLanguage } from '../../hooks/useLanguage';

export function SupabaseConfigBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { lang } = useLanguage();

  if (isSupabaseConfigured || dismissed) {
    return null;
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200/80 text-amber-950 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <p className="leading-relaxed">
            {lang === 'ar' ? (
              <>
                <strong className="font-semibold">وضع المعاينة المحلية:</strong> لتفعيل التسجيل والدخول الفعلي عبر{' '}
                <span className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">Supabase Auth</span>، انسخ ملف{' '}
                <span className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">.env.example</span> إلى{' '}
                <span className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">.env</span> وأضف بيانات مشروعك.
              </>
            ) : (
              <>
                <strong className="font-semibold">Local Preview Mode:</strong> Copy{' '}
                <span className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">.env.example</span> to{' '}
                <span className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">.env</span> and add your{' '}
                <span className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">Supabase</span> URL and publishable key to enable live Auth.
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1 rounded-md text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer"
          aria-label={lang === 'ar' ? 'إغلاق التنبيه' : 'Dismiss notice'}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
