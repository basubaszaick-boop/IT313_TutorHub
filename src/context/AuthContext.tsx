import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type {
  Session,
  User,
} from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  signIn: (
    email: string,
    password: string
  ) => Promise<void>;

  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<boolean>;

  signOut: () => Promise<void>;
};

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [session, setSession] =
    useState<Session | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let authEventReceived = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        authEventReceived = true;

        if (mounted) {
          setSession(currentSession);
          setError(null);
          setLoading(false);
        }
      }
    );

    async function initializeAuth() {
      try {
        const {
          data,
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (mounted && !authEventReceived) {
          setSession(data.session);
        }
      } catch (err) {
        if (mounted && !authEventReceived) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to restore your session.'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(
    email: string,
    password: string
  ): Promise<void> {
    const {
      error: signInError,
    } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError) {
      throw signInError;
    }
  }

  async function signUp(
    email: string,
    password: string,
    fullName: string
  ): Promise<boolean> {
    const {
      data,
      error: signUpError,
    } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,

      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (signUpError) {
      throw signUpError;
    }

    return Boolean(data.session);
  }

  async function signOut(): Promise<void> {
    const {
      error: signOutError,
    } = await supabase.auth.signOut({
      scope: 'local',
    });

    if (signOutError) {
      throw signOutError;
    }
  }

  const user = session?.user ?? null;

  const isAuthenticated =
    Boolean(user && !user.is_anonymous);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        error,
        isAuthenticated,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider.'
    );
  }

  return context;
}