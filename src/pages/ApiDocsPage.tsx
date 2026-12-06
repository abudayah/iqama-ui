import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { buildAgentApiDoc, type AgentDocFormat } from '../logic/api-skill-doc';
import { getConfig } from '../store/config-store';

const FALLBACK_API_BASE = 'https://your-engine.example.com';

function CopyButton({ value, ariaLabel }: { value: string; ariaLabel: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browser contexts
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={ariaLabel}
      className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {copied ? t('apiDocs.copied') : t('apiDocs.copy')}
    </button>
  );
}

function CodeSample({ children }: { children: string }) {
  return (
    <pre
      dir="ltr"
      className="overflow-x-auto rounded-xl bg-gray-950 p-4 text-left text-xs leading-6 text-gray-100"
    >
      <code>{children}</code>
    </pre>
  );
}

function DocSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6"
    >
      <div className="mb-4">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        {description && <p className="mt-1 text-sm leading-6 text-gray-600">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:items-start sm:gap-4">
      <span
        dir="ltr"
        className="w-16 shrink-0 rounded-md bg-gray-100 px-2 py-1 text-center font-mono text-[11px] font-semibold text-gray-700"
      >
        {method}
      </span>
      <div className="min-w-0">
        <code dir="ltr" className="inline-block break-all text-xs font-semibold text-gray-900">
          {path}
        </code>
        <p className="mt-1 text-xs leading-5 text-gray-600">{description}</p>
      </div>
    </div>
  );
}

export function ApiDocsPage() {
  const { t } = useTranslation();
  const [agentDocFormat, setAgentDocFormat] = useState<AgentDocFormat>('skill');
  const [previewOpen, setPreviewOpen] = useState(false);

  const apiBase = useMemo(() => {
    const raw = getConfig().baseUrl.trim();
    return (raw || FALLBACK_API_BASE).replace(/\/+$/, '');
  }, []);

  const agentDoc = useMemo(
    () => buildAgentApiDoc(agentDocFormat, apiBase),
    [agentDocFormat, apiBase],
  );

  function handleDownloadAgentDoc() {
    const blob = new Blob([agentDoc.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = agentDoc.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const curlExample = `curl --request GET --url "${apiBase}/api/v1/schedule/partner" --header "x-api-key: $IQAMA_PARTNER_API_KEY" --header "Accept: application/json"`;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <header className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-600">
          {t('apiDocs.eyebrow')}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
          {t('apiDocs.title')}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">{t('apiDocs.intro')}</p>
        <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-gray-700">{t('apiDocs.base')}</p>
            <CopyButton value={apiBase} ariaLabel={t('apiDocs.copyBaseUrl')} />
          </div>
          <code dir="ltr" className="mt-1 block break-all text-left text-sm text-gray-900">
            {apiBase}
          </code>
          <p className="mt-1 text-xs text-gray-500">{t('apiDocs.baseHint')}</p>
        </div>
      </header>

      <DocSection
        id="agent-skill"
        title={t('apiDocs.agentDocTitle')}
        description={t('apiDocs.agentDocDesc')}
      >
        <div className="space-y-4">
          <div
            role="tablist"
            aria-label={t('apiDocs.agentDocTablistAria')}
            className="inline-flex flex-wrap gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={agentDocFormat === 'skill'}
              onClick={() => setAgentDocFormat('skill')}
              className={[
                'min-h-[44px] rounded-lg px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                agentDocFormat === 'skill'
                  ? 'bg-white text-brand-500 shadow-theme-xs'
                  : 'text-gray-600 hover:text-gray-900',
              ].join(' ')}
            >
              {t('apiDocs.agentDocSkillTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={agentDocFormat === 'steering'}
              onClick={() => setAgentDocFormat('steering')}
              className={[
                'min-h-[44px] rounded-lg px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                agentDocFormat === 'steering'
                  ? 'bg-white text-brand-500 shadow-theme-xs'
                  : 'text-gray-600 hover:text-gray-900',
              ].join(' ')}
            >
              {t('apiDocs.agentDocSteeringTab')}
            </button>
          </div>

          <p className="text-xs leading-5 text-gray-600">
            {agentDocFormat === 'skill'
              ? t('apiDocs.agentDocSkillHint')
              : t('apiDocs.agentDocSteeringHint')}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadAgentDoc}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1"
            >
              {t('apiDocs.agentDocDownload', { filename: agentDoc.filename })}
            </button>
            <CopyButton
              value={agentDoc.content}
              ariaLabel={t('apiDocs.agentDocCopyAria', { filename: agentDoc.filename })}
            />
            <button
              type="button"
              onClick={() => setPreviewOpen((prev) => !prev)}
              aria-expanded={previewOpen}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              {previewOpen ? t('apiDocs.agentDocHidePreview') : t('apiDocs.agentDocShowPreview')}
            </button>
          </div>

          {previewOpen && (
            <pre
              dir="ltr"
              className="max-h-96 overflow-auto rounded-xl bg-gray-950 p-4 text-left text-xs leading-6 text-gray-100"
            >
              <code>{agentDoc.content}</code>
            </pre>
          )}
        </div>
      </DocSection>

      <DocSection
        id="partner"
        title={t('apiDocs.partnerTitle')}
        description={t('apiDocs.partnerDesc')}
      >
        <div className="space-y-3">
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <h3 className="text-sm font-semibold text-blue-800">{t('apiDocs.keyTitle')}</h3>
            <p className="mt-1 text-sm leading-6 text-gray-600">{t('apiDocs.keyDesc')}</p>
            <p className="mt-2 text-sm font-medium text-blue-700">{t('apiDocs.header')}</p>
          </div>
          <h3 className="pt-2 text-sm font-semibold text-gray-900">{t('apiDocs.scopes')}</h3>
          <ul className="list-disc space-y-1 ps-5 text-sm leading-6 text-gray-600">
            <li>{t('apiDocs.scheduleScope')}</li>
            <li>{t('apiDocs.hijriScope')}</li>
          </ul>
          <div className="pt-2">
            <h3 className="text-sm font-semibold text-gray-900">{t('apiDocs.schedule')}</h3>
            <p className="text-sm leading-6 text-gray-600">{t('apiDocs.scheduleDesc')}</p>
            <Endpoint
              method="GET"
              path="/api/v1/schedule/partner"
              description={t('apiDocs.partnerScheduleEndpoint')}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <h3 className="text-sm font-semibold text-gray-900">{t('apiDocs.example')}</h3>
            <CopyButton value={curlExample} ariaLabel={t('apiDocs.copyCurl')} />
          </div>
          <CodeSample>{curlExample}</CodeSample>
        </div>
      </DocSection>

      <DocSection
        id="sessions"
        title={t('apiDocs.adminTitle')}
        description={t('apiDocs.adminDesc')}
      >
        <h3 className="text-sm font-semibold text-gray-900">{t('apiDocs.auth')}</h3>
        <div className="mt-2">
          <Endpoint method="POST" path="/api/v1/auth/login" description={t('apiDocs.login')} />
          <Endpoint method="GET" path="/api/v1/auth/me" description={t('apiDocs.me')} />
          <Endpoint method="POST" path="/api/v1/auth/logout" description={t('apiDocs.logout')} />
        </div>
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          {t('apiDocs.csrf')}
        </p>
      </DocSection>

      <DocSection
        id="partner-admin"
        title={t('apiDocs.partnerAdmin')}
        description={t('apiDocs.partnerAdminDesc')}
      >
        <Endpoint
          method="GET"
          path="/api/v1/partner/admin/masjid"
          description={t('apiDocs.profile')}
        />
        <Endpoint
          method="PATCH"
          path="/api/v1/partner/admin/masjid"
          description={t('apiDocs.profile')}
        />
        <Endpoint
          method="GET"
          path="/api/v1/partner/admin/staff"
          description={t('apiDocs.staff')}
        />
        <Endpoint
          method="POST"
          path="/api/v1/partner/admin/staff"
          description={t('apiDocs.staff')}
        />
        <Endpoint
          method="PATCH"
          path="/api/v1/partner/admin/staff/:adminId"
          description={t('apiDocs.staff')}
        />
        <Endpoint
          method="POST"
          path="/api/v1/partner/admin/masjid/logo"
          description={t('apiDocs.logo')}
        />
        <Endpoint
          method="DELETE"
          path="/api/v1/partner/admin/masjid/logo"
          description={t('apiDocs.logo')}
        />
      </DocSection>

      <DocSection
        id="platform"
        title={t('apiDocs.platformTitle')}
        description={t('apiDocs.platformDesc')}
      >
        <Endpoint method="GET" path="/api/v1/platform/masjids" description={t('apiDocs.list')} />
        <Endpoint method="POST" path="/api/v1/platform/masjids" description={t('apiDocs.create')} />
        <Endpoint
          method="PATCH"
          path="/api/v1/platform/masjids/:id"
          description={t('apiDocs.update')}
        />
        <Endpoint
          method="GET"
          path="/api/v1/platform/masjids/:id/admins"
          description={t('apiDocs.admins')}
        />
        <Endpoint
          method="POST"
          path="/api/v1/platform/masjids/:id/admins"
          description={t('apiDocs.admins')}
        />
        <Endpoint
          method="PATCH"
          path="/api/v1/platform/masjids/:id/admins/:adminId"
          description={t('apiDocs.admins')}
        />
        <Endpoint
          method="GET"
          path="/api/v1/platform/masjids/:id/api-credentials"
          description={t('apiDocs.credentials')}
        />
        <Endpoint
          method="POST"
          path="/api/v1/platform/masjids/:id/api-credentials"
          description={t('apiDocs.credentials')}
        />
        <Endpoint
          method="POST"
          path="/api/v1/platform/masjids/:id/api-credentials/:credentialId/revoke"
          description={t('apiDocs.revoke')}
        />
        <p className="mt-3 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-700">
          {t('apiDocs.selected')}
        </p>
      </DocSection>

      <DocSection id="roles" title={t('apiDocs.rolesTitle')}>
        <ul className="space-y-2 text-sm leading-6 text-gray-600">
          <li>{t('apiDocs.platformRole')}</li>
          <li>{t('apiDocs.ownerRole')}</li>
          <li>{t('apiDocs.adminRole')}</li>
          <li>{t('apiDocs.editorRole')}</li>
          <li>{t('apiDocs.pendingRole')}</li>
        </ul>
      </DocSection>

      <DocSection id="security" title={t('apiDocs.securityTitle')}>
        <ul className="list-disc space-y-2 ps-5 text-sm leading-6 text-gray-600">
          <li>{t('apiDocs.security1')}</li>
          <li>{t('apiDocs.security2')}</li>
          <li>{t('apiDocs.security3')}</li>
          <li>{t('apiDocs.security4')}</li>
        </ul>
      </DocSection>

      <DocSection id="errors" title={t('apiDocs.errorsTitle')}>
        <p className="text-sm leading-6 text-gray-600">{t('apiDocs.errors')}</p>
      </DocSection>

      <DocSection id="compatibility" title={t('apiDocs.noteTitle')}>
        <p className="text-sm leading-6 text-gray-600">{t('apiDocs.note')}</p>
      </DocSection>
    </div>
  );
}
