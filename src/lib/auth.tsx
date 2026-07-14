import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { ClerkProvider, useAuth as useClerkAuth, useClerk, useUser } from '@clerk/clerk-react';
import type { AuthUser } from '../types';

/**
 * Auth katmanı — Clerk (gerçek, mock'suz).
 *
 * Tüm login/logout işlemleri Clerk tarafından yönetilir. Kullanıcı rolü
 * (admin/user) Clerk publicMetadata.role üzerinden okunur. Admin ataması
 * scripts/create-admin.mjs (Clerk Backend API) ile yapılır.
 *
 * Vite yalnızca VITE_ prefix'li env'leri frontend'e expose eder; NEXT_PUBLIC_
 * fallback, Next.js'ten taşıma kolaylığı için bırakılmıştır.
 */

const CLERK_PUBLISHABLE_KEY =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ??
  import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ??
  '';

export const isClerkConfigured = Boolean(CLERK_PUBLISHABLE_KEY);

export type UserRole = 'admin' | 'user';

export interface AuthContextValue {
  user: AuthUser | null;
  isSignedIn: boolean;
  isReady: boolean;
  isAdmin: boolean;
  role: UserRole;
  signInWithGoogle: () => Promise<void>;
  signOut: () => void;
  /** Clerk session token'ı (JWT). server.js'e Bearer olarak gönderilir. */
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Clerk publicMetadata içindeki role alanını güvenli şekilde okur. */
function readRole(meta: unknown): UserRole {
  if (meta && typeof meta === 'object' && (meta as Record<string, unknown>).role === 'admin') {
    return 'admin';
  }
  return 'user';
}

/* ── Clerk → AuthUser mapping ── */
function mapClerkUser(clerkUser: ReturnType<typeof useUser>['user']): AuthUser | null {
  if (!clerkUser) return null;
  const fullName =
    clerkUser.fullName ??
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ??
    null;
  const email = clerkUser.primaryEmailAddress?.emailAddress ?? null;
  return {
    id: clerkUser.id,
    email,
    fullName: fullName ?? (email ? email.split('@')[0] : 'Kullanıcı'),
    avatarUrl: clerkUser.imageUrl ?? null,
    provider: 'clerk',
    role: readRole(clerkUser.publicMetadata),
  };
}

/* ── Clerk bridge: Clerk hooks → AuthContext ── */
function ClerkAuthBridge({ children }: { children: ReactNode }) {
  const { user: clerkUser, isLoaded } = useUser();
  const { openSignIn, signOut: clerkSignOut } = useClerk();
  const { getToken } = useClerkAuth();

  const signInWithGoogle = useCallback(async () => {
    // Clerk sign-in akışını açar; kullanıcı Google'ı (veya diğer yöntemleri) seçer.
    openSignIn();
  }, [openSignIn]);

  const signOut = useCallback(() => {
    void clerkSignOut();
  }, [clerkSignOut]);

  const getTokenCb = useCallback(async () => {
    try {
      return await getToken();
    } catch {
      return null;
    }
  }, [getToken]);

  // serverApi.ts (module-scope) token'a ulaşabilsin diye getter'ı bağla
  useEffect(() => {
    __bindTokenGetter(getTokenCb);
  }, [getTokenCb]);

  const authUser = useMemo(() => mapClerkUser(clerkUser), [clerkUser]);
  const role = authUser?.role ?? 'user';

  const value = useMemo<AuthContextValue>(
    () => ({
      user: authUser,
      isSignedIn: Boolean(clerkUser),
      isReady: isLoaded,
      isAdmin: role === 'admin',
      role,
      signInWithGoogle,
      signOut,
      getToken: getTokenCb,
    }),
    [authUser, clerkUser, isLoaded, role, signInWithGoogle, signOut, getTokenCb],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ── Public AuthProvider ── */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (!isClerkConfigured) {
    throw new Error(
      '[auth] Clerk publishable key eksik. .env.local içinde VITE_CLERK_PUBLISHABLE_KEY tanımlayın (pk_test_... veya pk_live_...).',
    );
  }
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
      <ClerkAuthBridge>{children}</ClerkAuthBridge>
    </ClerkProvider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth, bir <AuthProvider> içinde kullanılmalıdır.');
  }
  return ctx;
}

/**
 * Clerk session token'ını (server.js'e Bearer olarak gönderilir) modül-dışı
 * çağrılardan alabilmek için. serverApi.ts dinamik import ile bunu resolve eder.
 * useAuth() React hook'u içinden alınan getToken'ı geçici bir module-scope'a koyar.
 */
let _tokenGetter: (() => Promise<string | null>) | null = null;
export function __bindTokenGetter(fn: () => Promise<string | null>) {
  _tokenGetter = fn;
}
export async function getAuthToken(): Promise<string | null> {
  return _tokenGetter ? _tokenGetter() : null;
}
