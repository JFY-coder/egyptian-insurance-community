import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getAuthRedirectUrl, isSupabaseConfigured, supabase } from '../../services/supabase';
import { DEFAULT_PREFERENCES, fetchMyAccountBundle } from '../profiles/profileService';
import { fetchUnreadNotificationsCount } from '../administration';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [roles, setRoles] = useState(['member']);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  const refreshNotificationsCount = useCallback(async (targetUid) => {
    const uid = targetUid || user?.id;
    if (!uid) {
      setUnreadNotificationsCount(0);
      return;
    }
    const { count } = await fetchUnreadNotificationsCount(uid);
    setUnreadNotificationsCount(count);
  }, [user?.id]);

  const loadAccountBundle = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      setPreferences(DEFAULT_PREFERENCES);
      setRoles(['member']);
      return;
    }

    const bundle = await fetchMyAccountBundle(userId);
    if (!bundle.error || bundle.profile) {
      setProfile(bundle.profile);
      setPreferences(bundle.preferences);
      setRoles(bundle.roles);
    }
    const { count } = await fetchUnreadNotificationsCount(userId);
    setUnreadNotificationsCount(count);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session: currentSession } }) => {
        if (!isMounted) return;
        setSession(currentSession);
        const currentUser = currentSession?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          await loadAccountBundle(currentUser.id);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      const nextUser = nextSession?.user ?? null;
      setUser(nextUser);
      setIsLoading(false);
      if (nextUser) {
        loadAccountBundle(nextUser.id);
      } else {
        setProfile(null);
        setPreferences(DEFAULT_PREFERENCES);
        setRoles(['member']);
        setUnreadNotificationsCount(0);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadAccountBundle]);

  // Single centralized Realtime notifications listener with unique topic per effect mount (StrictMode-safe)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user?.id) return undefined;

    let channel = null;
    try {
      const uniqueTopic = `notifications:${user.id}:${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`;
      channel = supabase
        .channel(uniqueTopic)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            fetchUnreadNotificationsCount(user.id).then(({ count }) => {
              setUnreadNotificationsCount(count);
            });
          }
        )
        .subscribe();
    } catch (err) {
      console.warn('Realtime notifications subscription skipped:', err);
    }

    return () => {
      if (channel && supabase) {
        supabase.removeChannel(channel).catch(() => {});
      }
    };
  }, [user?.id]);

  const refreshProfile = useCallback(async () => {
    if (user?.id) {
      await loadAccountBundle(user.id);
    }
  }, [user?.id, loadAccountBundle]);

  const ensureConfigured = useCallback(() => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error: new Error('SUPABASE_NOT_CONFIGURED'),
      };
    }
    return { ok: true };
  }, []);

  const signUp = useCallback(
    async ({ email, password, displayName, specialty }) => {
      const check = ensureConfigured();
      if (!check.ok) return { data: null, error: check.error };

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl('verify-email'),
          data: {
            display_name: displayName?.trim() || '',
            insurance_specialty: specialty || '',
          },
        },
      });

      return { data, error };
    },
    [ensureConfigured]
  );

  const signIn = useCallback(
    async ({ email, password }) => {
      const check = ensureConfigured();
      if (!check.ok) return { data: null, error: check.error };

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      return { data, error };
    },
    [ensureConfigured]
  );

  const signInWithGoogle = useCallback(
    async (redirectPath = '') => {
      const check = ensureConfigured();
      if (!check.ok) return { data: null, error: check.error };

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getAuthRedirectUrl(redirectPath),
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      return { data, error };
    },
    [ensureConfigured]
  );

  const signOut = useCallback(async () => {
    const check = ensureConfigured();
    if (!check.ok) return { error: check.error };

    const { error } = await supabase.auth.signOut();
    return { error };
  }, [ensureConfigured]);

  const resendVerificationEmail = useCallback(
    async (email) => {
      const check = ensureConfigured();
      if (!check.ok) return { data: null, error: check.error };

      const targetEmail = (email || user?.email || '').trim();
      if (!targetEmail) {
        return { data: null, error: new Error('MISSING_EMAIL') };
      }

      const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail,
        options: {
          emailRedirectTo: getAuthRedirectUrl('verify-email'),
        },
      });

      return { data, error };
    },
    [ensureConfigured, user?.email]
  );

  const requestPasswordReset = useCallback(
    async (email) => {
      const check = ensureConfigured();
      if (!check.ok) return { data: null, error: check.error };

      const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: getAuthRedirectUrl('forgot-password?mode=reset'),
      });

      return { data, error };
    },
    [ensureConfigured]
  );

  const updatePassword = useCallback(
    async (newPassword) => {
      const check = ensureConfigured();
      if (!check.ok) return { data: null, error: check.error };

      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      return { data, error };
    },
    [ensureConfigured]
  );

  const isAuthenticated = Boolean(user);
  const isEmailVerified = Boolean(user?.email_confirmed_at);
  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    '';
  const avatarUrl =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    '';
  const isAdmin = roles.includes('admin');
  const isModerator = isAdmin || roles.includes('moderator');
  const canPublishLearning = isModerator || roles.includes('contributor');

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      preferences,
      roles,
      isAdmin,
      isModerator,
      canPublishLearning,
      displayName,
      avatarUrl,
      isLoading,
      isConfigured: isSupabaseConfigured,
      isAuthenticated,
      isEmailVerified,
      unreadNotificationsCount,
      refreshNotificationsCount,
      refreshProfile,
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
      resendVerificationEmail,
      requestPasswordReset,
      updatePassword,
    }),
    [
      session,
      user,
      profile,
      preferences,
      roles,
      isAdmin,
      isModerator,
      canPublishLearning,
      displayName,
      avatarUrl,
      isLoading,
      isAuthenticated,
      isEmailVerified,
      unreadNotificationsCount,
      refreshNotificationsCount,
      refreshProfile,
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
      resendVerificationEmail,
      requestPasswordReset,
      updatePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
