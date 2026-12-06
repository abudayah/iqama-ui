import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AuthError } from '../api/errors';
import { fetchMe, logout } from '../services/auth-service';
import { ApiKeyEntryScreen } from './ApiKeyEntryScreen';
import { OnboardingPage } from '../pages/OnboardingPage';
import { useAdminColorMode } from '../hooks/useAdminColorMode';
import {
  getSessionState,
  setSessionState,
  subscribeSession,
  type AuthPrincipal,
} from '../store/session-store';

interface AdminAuthContextValue {
  principal: AuthPrincipal;
  activeMasjidId: number | null;
  setActiveMasjidId: (id: number | null) => void;
  signOut: () => Promise<void>;
}
const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

// Compatibility hook for components that need to force the admin gate back to login.
export const AuthErrorContext = createContext<() => void>(() => {});
export function useAuthError() {
  return useContext(AuthErrorContext);
}

export function useAdminAuth(): AdminAuthContextValue {
  const value = useContext(AdminAuthContext);
  if (!value) throw new Error('useAdminAuth must be used inside AdminAuthGate');
  return value;
}

interface AdminAuthGateProps {
  children: React.ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const [principal, setPrincipal] = useState<AuthPrincipal | null>(getSessionState().principal);
  const [activeMasjidId, setActiveMasjidIdState] = useState<number | null>(
    getSessionState().activeMasjidId,
  );
  const { resolvedDark } = useAdminColorMode();
  const [checking, setChecking] = useState(!principal);

  useEffect(() => {
    const unsubscribe = subscribeSession(() => {
      setPrincipal(getSessionState().principal);
      setActiveMasjidIdState(getSessionState().activeMasjidId);
    });
    if (!getSessionState().principal) {
      fetchMe()
        .then((session) => setSessionState(session, session.masjidId))
        .catch((error: unknown) => {
          if (error instanceof AuthError && error.status === 401) setSessionState(null);
          else setSessionState(null);
        })
        .finally(() => setChecking(false));
    }
    return unsubscribe;
  }, []);

  const context = useMemo<AdminAuthContextValue | null>(() => {
    if (!principal) return null;
    return {
      principal,
      activeMasjidId,
      setActiveMasjidId: (id) => {
        setSessionState(principal, id);
      },
      signOut: async () => {
        try {
          await logout();
        } finally {
          setSessionState(null);
        }
      },
    };
  }, [principal, activeMasjidId]);

  if (checking)
    return (
      <div
        className={[
          'min-h-screen flex items-center justify-center',
          resolvedDark ? 'bg-[#101828] text-gray-300' : 'bg-gray-50 text-gray-500',
        ].join(' ')}
        role="status"
      >
        Checking administrator session…
      </div>
    );
  if (!principal)
    return (
      <ApiKeyEntryScreen
        onAuthenticated={(session) => setSessionState(session, session.masjidId)}
      />
    );
  if (principal.role === 'PENDING_USER' && principal.masjidId === null) return <OnboardingPage />;
  return (
    <AdminAuthContext.Provider value={context!}>
      <AuthErrorContext.Provider value={() => setSessionState(null)}>
        {children}
      </AuthErrorContext.Provider>
    </AdminAuthContext.Provider>
  );
}
