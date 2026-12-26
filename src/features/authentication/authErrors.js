export function formatAuthError(error, lang = 'ar') {
  const message = error?.message || '';

  if (message === 'SUPABASE_NOT_CONFIGURED') {
    return lang === 'ar'
      ? 'لم يتم ربط مشروع Supabase بعد. أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env لتفعيل التسجيل الفعلي.'
      : 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to enable live authentication.';
  }

  if (message.toLowerCase().includes('provider is not enabled')) {
    return lang === 'ar'
      ? 'تسجيل الدخول عبر Google غير مفعّل بعد في إعدادات مشروع Supabase (Authentication → Providers → Google).'
      : 'Google Sign-In is not enabled yet in your Supabase project settings (Authentication → Providers → Google).';
  }

  if (message.toLowerCase().includes('invalid login credentials')) {
    return lang === 'ar'
      ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
      : 'Invalid email address or password.';
  }

  if (message.toLowerCase().includes('email not confirmed')) {
    return lang === 'ar'
      ? 'يرجى تفعيل بريدك الإلكتروني أولاً عبر الرابط المرسل إليك قبل تسجيل الدخول.'
      : 'Please verify your email address using the confirmation link sent to your inbox.';
  }

  if (message.toLowerCase().includes('user already registered')) {
    return lang === 'ar'
      ? 'هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول مباشرة.'
      : 'An account with this email already exists. Please sign in instead.';
  }

  if (message.toLowerCase().includes('rate limit') || message.toLowerCase().includes('security purposes')) {
    return lang === 'ar'
      ? 'تم إرسال عدة طلبات متتالية. يرجى الانتظار دقيقة قبل المحاولة مرة أخرى.'
      : 'Too many requests in a short period. Please wait a minute and try again.';
  }

  return (
    message ||
    (lang === 'ar'
      ? 'حدث خطأ غير متوقع أثناء العملية. يرجى المحاولة مرة أخرى.'
      : 'An unexpected error occurred. Please try again.')
  );
}
