import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const PLACEHOLDER_VALUES = [
  'https://YOUR_PROJECT.supabase.co',
  'YOUR_PUBLISHABLE_OR_ANON_KEY',
  '',
];

/**
 * Security guard: Ensure a secret / service_role key is never accidentally bundled in the frontend.
 */
function detectUnsafeSecretKey(key) {
  if (!key) return false;
  if (key.startsWith('sb_secret_')) return true;

  // Inspect JWT payload role claim if key is a legacy JWT
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload?.role === 'service_role') {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

const hasUnsafeKey = detectUnsafeSecretKey(supabaseAnonKey);

if (hasUnsafeKey) {
  console.error(
    '[Security Error] Refusing to initialize Supabase with a service_role or secret key in the browser. Use the publishable / anon key only.'
  );
}

export const isSupabaseConfigured =
  !hasUnsafeKey &&
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !PLACEHOLDER_VALUES.includes(supabaseUrl) &&
  !PLACEHOLDER_VALUES.includes(supabaseAnonKey) &&
  supabaseUrl.startsWith('http');

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Builds an absolute redirect URL honoring Vite's configured BASE_URL (important for GitHub Pages).
 */
export function getAuthRedirectUrl(relativePath = 'verify-email') {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${window.location.origin}${normalizedBase}${cleanPath}`;
}
