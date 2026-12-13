import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthError, ApiError } from '../api/errors';
import { login, loginWithGoogle, principalFromLogin } from '../services/auth-service';
import { GoogleSignInButton } from './GoogleSignInButton';
import type { AuthPrincipal } from '../store/session-store';

interface ApiKeyEntryScreenProps {
  onAuthenticated: (principal: AuthPrincipal) => void;
}

export function ApiKeyEntryScreen({ onAuthenticated }: ApiKeyEntryScreenProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) return;
    setLoading(true);
    setError('');
    try {
      const response = await login(email.trim(), password);
      onAuthenticated(principalFromLogin(response));
    } catch (err) {
      if (err instanceof AuthError && err.status === 401) {
        setError('Incorrect email or password.');
      } else if (err instanceof ApiError && err.status === 429) {
        setError(t('api.tooManyRequests'));
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setLoading(true);
    setError('');
    try {
      const response = await loginWithGoogle(idToken);
      onAuthenticated(principalFromLogin(response));
    } catch (err) {
      if (err instanceof AuthError && err.status === 403) {
        setError(t('auth.googleSignupDisabled'));
      } else if (err instanceof ApiError && err.status === 429) {
        setError(t('api.tooManyRequests'));
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8"
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-base font-bold text-white shadow-theme-xs">
            I
          </span>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{t('gate.loginTitle')}</h1>
            <p className="text-xs text-gray-500">Iqama Administration</p>
          </div>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Sign in with your masjid administrator account.
        </p>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <GoogleSignInButton
          onCredential={(token) => void handleGoogleCredential(token)}
          disabled={loading}
        />
        {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <div className="mt-5 flex items-center gap-3 text-xs text-gray-400" aria-hidden="true">
            <span className="h-px flex-1 bg-gray-200" />
            <span>{t('auth.signInWithAccount')}</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>
        )}
        <label className="mb-1.5 block text-sm font-medium text-gray-700" htmlFor="admin-email">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mb-4 min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
        />
        <label className="mb-1.5 block text-sm font-medium text-gray-700" htmlFor="admin-password">
          {t('gate.password')}
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
        />
        <button
          type="submit"
          disabled={loading || !email.trim() || !password}
          className="mt-6 min-h-[44px] w-full rounded-lg bg-brand-500 py-2.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {loading ? 'Signing in…' : t('gate.signIn')}
        </button>
        <p className="mt-4 text-center text-xs text-gray-500">
          <a
            href="/signup"
            className="inline-flex min-h-[44px] items-center font-medium text-brand-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {t('gate.signupLink')}
          </a>
        </p>
      </form>
    </main>
  );
}
