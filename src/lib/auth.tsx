import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ClerkProvider, useClerk, useUser } from '@clerk/clerk-react';
import type { AuthUser } from '../types';

/**
 * Auth katmanı — "Clerk gerçek + Google-only mock fallback" (dual-mode).
 *
 * `VITE_CLERK_PUBLISHABLE_KEY` yapılandırılmışsa <ClerkProvider> aktif olur;
 * useUser/useClerk Clerk oturumunu yönetir, signInWithGoogle → Google OAuth.
 * Key yoksa Google-only local mock fallback çalışır. Email/şifre yok (sadece Google).
 * Tüm UI yalnızca useAuth() arayüzünü kullanır → Clerk active olduğunda değişiklik gerekmez.
 */

export const isClerkConfigured = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const AUTH_STORAGE_KEY = 'dss_radar_auth';

export interface AuthContextValue {
  user: AuthUser | null;
  isSignedIn: boolean;
  isReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function persistUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? email;
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1))
    .join(' ');
}

/* ── Clerk → AuthUser mapping ── */
function mapClerkUser(clerkUser: ReturnType<typeof useUser>['user']): AuthUser | null {
  if (!clerkUser) return null;
  const fullName =
    clerkUser.fullName ??
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ??
    null;
  return {
    id: clerkUser.id,
    email: clerkUser.primaryEmailAddress?.emailAddress ?? null,
    fullName: fullName ?? nameFromEmail(clerkUser.primaryEmailAddress?.emailAddress ?? ''),
    avatarUrl: clerkUser.imageUrl ?? null,
    provider: 'google',
  };
}

/* ── Mock provider (Google-only fallback) ── */
function MockAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setUser(loadUser());
    setIsReady(true);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const u: AuthUser = {
      id: 'google_' + crypto.randomUUID(),
      email: 'ogrenci@gmail.com',
      fullName: 'Google Kullanıcısı',
      avatarUrl: null,
      provider: 'google',
    };
    persistUser(u);
    setUser(u);
  }, []);

  const signOut = useCallback(() => {
    persistUser(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isSignedIn: Boolean(user), isReady, signInWithGoogle, signOut }),
    [user, isReady, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ── Clerk bridge: Clerk hooks → AuthContext ── */
function ClerkAuthBridge({ children }: { children: ReactNode }) {
  const { user: clerkUser, isLoaded } = useUser();
  const { openSignIn, signOut: clerkSignOut } = useClerk();

  const signInWithGoogle = useCallback(async () => {
    await openSignIn({ strategy: 'oauth_google' });
  }, [openSignIn]);

  const signOut = useCallback(() => {
    void clerkSignOut();
  }, [clerkSignOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: mapClerkUser(clerkUser),
      isSignedIn: Boolean(clerkUser),
      isReady: isLoaded,
      signInWithGoogle,
      signOut,
    }),
    [clerkUser, isLoaded, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ── Public AuthProvider: dual-mode ── */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (isClerkConfigured && CLERK_PUBLISHABLE_KEY) {
    return (
      <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
        <ClerkAuthBridge>{children}</ClerkAuthBridge>
      </ClerkProvider>
    );
  }
  return <MockAuthProvider>{children}</MockAuthProvider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth, bir <AuthProvider> içinde kullanılmalıdır.');
  }
  return ctx;
}
