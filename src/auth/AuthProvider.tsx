import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

export type Profile = {
  /** Nama asisten yang tampil di Chat. */
  assistantName: string;
  /** Nama user. */
  userName: string;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readProfile(user: User | null): Profile {
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  return {
    assistantName: typeof meta.assistant_name === 'string' ? meta.assistant_name : '',
    userName: typeof meta.user_name === 'string' ? meta.user_name : '',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) throw error;
    // Jika konfirmasi email aktif, session null sampai user mengonfirmasi.
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(async (patch: Partial<Profile>) => {
    const data: Record<string, string> = {};
    if (patch.assistantName !== undefined) data.assistant_name = patch.assistantName;
    if (patch.userName !== undefined) data.user_name = patch.userName;
    const { error } = await supabase.auth.updateUser({ data });
    if (error) throw error;
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null;
    return {
      session,
      user,
      profile: readProfile(user),
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
    };
  }, [session, loading, signIn, signUp, signOut, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>.');
  return ctx;
}
