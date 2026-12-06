import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthError, ApiError } from '../api/errors';
import { login } from '../services/auth-service';
import type { AuthPrincipal } from '../store/session-store';

interface ApiKeyEntryScreenProps {
  onAuthenticated: (principal: AuthPrincipal) => void;
}

export function ApiKeyEntryScreen({ onAuthenticated }: ApiKeyEntryScreenProps) {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password) return;
    setLoading(true);
    setError('');
    try {
      const response = await login(username.trim(), password);
      const account = response.account;
      onAuthenticated({
        actorId: account.id,
        username: account.username,
        role: account.role,
        masjidId: account.masjidId,
        authType: 'session',
        scopes: [],
      });
    } catch (err) {
      if (err instanceof AuthError && err.status === 401) {
        setError('Incorrect username or password.');
      } else if (err instanceof ApiError && err.status === 429) {
        setError(t('api.tooManyRequests'));
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-lg shadow p-6">
        <h1 className="text-xl font-bold mb-2">{t('gate.loginTitle')}</h1>
        <p className="text-gray-600 mb-5 text-sm">
          Sign in with your masjid administrator account.
        </p>
        {error && (
          <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="admin-username">
          Username
        </label>
        <input
          id="admin-username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-3 text-sm mb-4 min-h-[44px]"
        />
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="admin-password">
          {t('gate.password')}
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-3 text-sm min-h-[44px]"
        />
        <button
          type="submit"
          disabled={loading || !username.trim() || !password}
          className="mt-4 w-full bg-blue-600 text-white rounded py-3 font-medium disabled:opacity-50 min-h-[44px]"
        >
          {loading ? 'Signing in…' : t('gate.signIn')}
        </button>
      </form>
    </main>
  );
}
