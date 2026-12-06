import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import claudeMcpIcon from '../assets/claude-mcp-icon.webp';
import { apiFetch } from '../api/api-client';
import { useAdminAuth } from '../components/AdminAuthGate';

interface AuthorizeInfoResponse {
  clientId: string;
  clientName: string;
  redirectOrigin: string;
  scope: string;
}

export function McpAuthorizePage() {
  const { principal } = useAdminAuth();
  const [searchParams] = useSearchParams();
  const [info, setInfo] = useState<AuthorizeInfoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const clientId = searchParams.get('client_id') ?? '';
  const redirectUri = searchParams.get('redirect_uri') ?? '';
  const codeChallenge = searchParams.get('code_challenge') ?? '';
  const codeChallengeMethod = searchParams.get('code_challenge_method') ?? '';
  const state = searchParams.get('state') ?? '';
  const scope = searchParams.get('scope') ?? '';
  const resource = searchParams.get('resource') ?? '';

  useEffect(() => {
    if (principal.role !== 'PLATFORM_ADMIN') {
      setLoading(false);
      return;
    }
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const qs = new URLSearchParams({
          client_id: clientId,
          redirect_uri: redirectUri,
          code_challenge: codeChallenge,
          code_challenge_method: codeChallengeMethod,
          ...(state ? { state } : {}),
          ...(scope ? { scope } : {}),
          ...(resource ? { resource } : {}),
        });
        const data = await apiFetch<AuthorizeInfoResponse>(
          `/api/v1/mcp/oauth/authorize/info?${qs.toString()}`,
        );
        if (active) setInfo(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'This Claude connection request is invalid or has expired.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [
    principal.role,
    clientId,
    redirectUri,
    codeChallenge,
    codeChallengeMethod,
    state,
    scope,
    resource,
  ]);

  async function handleApprove() {
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch<{ redirectUrl: string }>('/api/v1/mcp/oauth/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          redirect_uri: redirectUri,
          code_challenge: codeChallenge,
          code_challenge_method: codeChallengeMethod,
          ...(state ? { state } : {}),
          ...(scope ? { scope } : {}),
          ...(resource ? { resource } : {}),
        }),
      });
      window.location.assign(res.redirectUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to approve Claude connection.');
      setSubmitting(false);
    }
  }

  function handleDeny() {
    try {
      const url = new URL(redirectUri);
      url.searchParams.set('error', 'access_denied');
      url.searchParams.set('error_description', 'Administrator declined the connection request');
      if (state) url.searchParams.set('state', state);
      window.location.assign(url.toString());
    } catch {
      window.location.assign('/admin');
    }
  }

  if (principal.role !== 'PLATFORM_ADMIN') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <section
          role="alert"
          className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-theme-sm"
        >
          <h1 className="text-lg font-semibold text-gray-900">Super Admin access required</h1>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            You are signed in as <span className="font-medium text-gray-900">{principal.email}</span>
            , which does not have platform super administrator access to connect Claude MCP.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 p-2">
            <img
              src={claudeMcpIcon}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Claude Remote MCP
            </p>
            <h1 className="mt-0.5 text-xl font-semibold text-gray-900">
              Connect Claude to Iqama
            </h1>
          </div>
        </div>

        {loading ? (
          <p role="status" className="py-10 text-center text-sm text-gray-500">
            Verifying connection request…
          </p>
        ) : error ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        ) : info ? (
          <div className="mt-5 space-y-5">
            <p className="text-sm leading-6 text-gray-600">
              <span className="font-semibold text-gray-900">{info.clientName}</span> ({' '}
              <span dir="ltr" className="font-mono text-xs text-gray-700">
                {info.redirectOrigin}
              </span>{' '}
              ) is requesting permission to connect using your Super Admin account{' '}
              <span className="font-medium text-gray-900">{principal.email}</span>.
            </p>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
              <p className="font-semibold text-gray-900">This allows Claude to:</p>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm">
                <li>Read live Azan and Iqama schedules, rules, overrides, Qiyam, and Eid times.</li>
                <li>Preview proposed prayer-time changes before anything is published.</li>
                <li>Publish schedule updates for Masjid al-Hidayah after you confirm in chat.</li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleApprove()}
                className="min-h-[46px] flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition hover:bg-brand-600 disabled:opacity-50"
              >
                {submitting ? 'Connecting…' : 'Approve & Connect Claude'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleDeny}
                className="min-h-[46px] rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
