import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import claudeMcpIcon from '../assets/claude-mcp-icon.webp';
import { AuthError } from '../api/errors';
import { useAdminAuth } from '../components/AdminAuthGate';
import {
  approveMcpAuthorize,
  fetchMcpAuthorizeInfo,
  type McpAuthorizeInfo,
} from '../services/mcp-service';
import type { AdminRole } from '../store/session-store';

const ALLOWED_MCP_ROLES = new Set<AdminRole>([
  'PLATFORM_ADMIN',
  'MASJID_OWNER',
  'MASJID_ADMIN',
  'MASJID_EDITOR',
]);

export function McpAuthorizePage() {
  const { t } = useTranslation();
  const { principal } = useAdminAuth();
  const [searchParams] = useSearchParams();
  const [info, setInfo] = useState<McpAuthorizeInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEligibleRole = ALLOWED_MCP_ROLES.has(principal.role);

  const clientId = searchParams.get('client_id') ?? '';
  const redirectUri = searchParams.get('redirect_uri') ?? '';
  const codeChallenge = searchParams.get('code_challenge') ?? '';
  const codeChallengeMethod = searchParams.get('code_challenge_method') ?? '';
  const state = searchParams.get('state') ?? '';
  const scope = searchParams.get('scope') ?? '';
  const resource = searchParams.get('resource') ?? '';

  useEffect(() => {
    if (!isEligibleRole) {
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
        const data = await fetchMcpAuthorizeInfo(qs);
        if (active) setInfo(data);
      } catch (err) {
        if (active) {
          if (err instanceof AuthError && err.status === 403) {
            const hasCustomMessage = err.message && err.message !== 'Authentication failed: 403';
            setError(hasCustomMessage ? err.message : t('mcpAuthorize.forbiddenError'));
          } else {
            setError(err instanceof Error ? err.message : t('mcpAuthorize.invalidRequest'));
          }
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
    isEligibleRole,
    clientId,
    redirectUri,
    codeChallenge,
    codeChallengeMethod,
    state,
    scope,
    resource,
    t,
  ]);

  async function handleApprove() {
    setSubmitting(true);
    setError('');
    try {
      const res = await approveMcpAuthorize({
        client_id: clientId,
        redirect_uri: redirectUri,
        code_challenge: codeChallenge,
        code_challenge_method: codeChallengeMethod,
        ...(state ? { state } : {}),
        ...(scope ? { scope } : {}),
        ...(resource ? { resource } : {}),
      });
      window.location.assign(res.redirectUrl);
    } catch (err) {
      if (err instanceof AuthError && err.status === 403) {
        const hasCustomMessage = err.message && err.message !== 'Authentication failed: 403';
        setError(hasCustomMessage ? err.message : t('mcpAuthorize.forbiddenError'));
      } else {
        setError(err instanceof Error ? err.message : t('mcpAuthorize.approveFailed'));
      }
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

  if (!isEligibleRole) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <section
          role="alert"
          className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-theme-sm"
        >
          <h1 className="text-lg font-semibold text-gray-900">{t('mcpAuthorize.pendingTitle')}</h1>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {t('mcpAuthorize.pendingBody', { email: principal.email })}
          </p>
        </section>
      </main>
    );
  }

  const isPartnerScope = info?.scope === 'mcp:partner';
  const masjidName = info?.masjid?.name ?? 'Masjid al-Hidayah';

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
              {t('mcpAuthorize.eyebrow')}
            </p>
            <h1 className="mt-0.5 text-xl font-semibold text-gray-900">
              {t('mcpAuthorize.title')}
            </h1>
          </div>
        </div>

        {loading ? (
          <p role="status" className="py-10 text-center text-sm text-gray-500">
            {t('mcpAuthorize.verifying')}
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
              {isPartnerScope
                ? t('mcpAuthorize.partnerConsentIntro', {
                    clientName: info.clientName,
                    origin: info.redirectOrigin,
                    masjidName,
                    email: principal.email,
                  })
                : t('mcpAuthorize.superadminConsentIntro', {
                    clientName: info.clientName,
                    origin: info.redirectOrigin,
                    email: principal.email,
                  })}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
              <span
                dir="ltr"
                className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-gray-700"
              >
                {info.redirectOrigin}
              </span>
              <span
                dir="ltr"
                className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-brand-700"
              >
                {info.scope}
              </span>
              {info.masjid && (
                <span className="rounded-md bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
                  {info.masjid.name}
                </span>
              )}
            </div>

            {isPartnerScope ? (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                <p className="font-semibold text-gray-900">
                  {t('mcpAuthorize.partnerScopeTitle', { masjidName })}
                </p>
                <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm">
                  <li>{t('mcpAuthorize.partnerScopeBullets.masjidOnly', { masjidName })}</li>
                  <li>{t('mcpAuthorize.partnerScopeBullets.prayerSettings')}</li>
                  <li>{t('mcpAuthorize.partnerScopeBullets.previewConfirm')}</li>
                  <li>{t('mcpAuthorize.partnerScopeBullets.excluded')}</li>
                </ul>
              </div>
            ) : (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                <p className="font-semibold text-gray-900">
                  {t('mcpAuthorize.superadminScopeTitle')}
                </p>
                <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm">
                  <li>{t('mcpAuthorize.superadminScopeBullets.read')}</li>
                  <li>{t('mcpAuthorize.superadminScopeBullets.preview')}</li>
                  <li>{t('mcpAuthorize.superadminScopeBullets.publish', { masjidName })}</li>
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleApprove()}
                className="min-h-[46px] flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition hover:bg-brand-600 disabled:opacity-50"
              >
                {submitting ? t('mcpAuthorize.approvingButton') : t('mcpAuthorize.approveButton')}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleDeny}
                className="min-h-[46px] rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {t('mcpAuthorize.cancelButton')}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
