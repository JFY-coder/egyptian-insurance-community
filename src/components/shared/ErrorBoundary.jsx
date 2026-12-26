import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const msg = String(this.state.error?.message || '');
      const isStaleChunk =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed');

      return (
        <div
          dir="rtl"
          className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center"
        >
          <div className="max-w-md bg-white rounded-2xl p-6 ring-1 ring-slate-200 shadow-sm space-y-4">
            <h1 className="font-display font-bold text-xl text-navy-900">
              {isStaleChunk
                ? 'تم نشر تحديث جديد للمنصة'
                : 'حدث خطأ غير متوقع أثناء عرض الصفحة'}
            </h1>
            <p className="text-sm text-slate-600">
              {isStaleChunk
                ? 'يرجى تحديث الصفحة لتحميل أحدث نسخة من ملفات الموقع.'
                : 'يمكنك إعادة تحميل الصفحة للمتابعة.'}
            </p>
            {!isStaleChunk && (
              <p
                className="text-xs font-mono text-red-700 bg-red-50 rounded-xl p-3 text-start break-words"
                dir="ltr"
              >
                {msg || 'Unexpected runtime error'}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold px-5 py-2.5 text-sm cursor-pointer"
            >
              تحديث الصفحة الآن
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
