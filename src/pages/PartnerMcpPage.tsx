import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import claudeMcpIcon from '../assets/claude-mcp-icon.webp';
import { CopyButton } from '../components/CopyButton';
import { McpConnectionsCard } from '../components/McpConnectionsCard';
import { fetchPartnerMcpSetup, type PartnerMcpSetupInfo } from '../services/mcp-service';
import { getConfig } from '../store/config-store';

export function PartnerMcpPage() {
  const { t } = useTranslation();
  const [info, setInfo] = useState<PartnerMcpSetupInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSetup = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPartnerMcpSetup();
      setInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('partnerMcp.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadSetup();
  }, [loadSetup]);

  const apiOrigin = useMemo(() => {
    const raw = getConfig().baseUrl || window.location.origin;
    return raw.replace(/\/+$/, '');
  }, []);

  const resolvedConnectorUrl = useMemo(() => {
    if (!info) return '';
    return info.setupGuides.connectorUrl.split('<API_BASE_URL>').join(apiOrigin);
  }, [apiOrigin, info]);

  const resolvedClaudeCodeCommand = useMemo(() => {
    if (!info) return '';
    return info.setupGuides.claudeCodeCommand.split('<API_BASE_URL>').join(apiOrigin);
  }, [apiOrigin, info]);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 p-2">
              <img
                src={claudeMcpIcon}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
                {t('partnerMcp.title')}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {info
                  ? t('partnerMcp.subtitle', { masjidName: info.masjid.name })
                  : t('mcpSetup.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadSetup()}
            disabled={loading}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {loading ? t('common.loading') : t('common.refresh')}
          </button>
        </div>

        {info && (
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                {t('partnerMcp.authMethodLabel')}
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-900">{info.authMethod}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                {t('partnerMcp.scopeLabel')}
              </p>
              <p dir="ltr" className="mt-1 font-mono text-sm font-semibold text-gray-900">
                {info.scope}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                {t('partnerMcp.rateLimitLabel')}
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                {t('mcpSetup.rateLimitValue', { limit: info.rateLimitPerMin })} · {info.transport}
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadSetup()}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-rose-300 bg-white px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {loading && !info && (
        <div role="status" className="space-y-4">
          <div className="h-24 animate-pulse rounded-2xl border border-gray-200 bg-white" />
          <div className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white" />
          <span className="sr-only">{t('common.loading')}</span>
        </div>
      )}

      {info && (
        <>
          {info.masjid.status === 'PENDING_APPROVAL' && (
            <div
              role="status"
              className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-amber-900 sm:p-5"
            >
              <h2 className="text-sm font-semibold">{t('partnerMcp.pendingApprovalTitle')}</h2>
              <p className="mt-1 text-sm leading-relaxed">{t('partnerMcp.pendingApprovalBody')}</p>
            </div>
          )}

          {/* OAuth 2.1 Connector URL */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
            <h2 className="text-base font-semibold text-gray-900">
              {t('partnerMcp.connectorTitle')}
            </h2>
            <p className="mt-1 text-sm text-gray-600">{t('partnerMcp.connectorBody')}</p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5">
              <code dir="ltr" className="break-all font-mono text-xs font-medium text-gray-900">
                {resolvedConnectorUrl}
              </code>
              <CopyButton value={resolvedConnectorUrl} label={t('partnerMcp.copyConnectorAria')} />
            </div>

            <ul className="mt-4 list-disc space-y-1.5 ps-5 text-sm text-gray-700">
              <li>{t('partnerMcp.connectorSteps.webMobile')}</li>
              <li>{t('partnerMcp.connectorSteps.desktop')}</li>
            </ul>
            <p className="mt-3 text-xs text-gray-500">
              {t('partnerMcp.connectorSteps.oauthNote', {
                authMethod: info.authMethod,
                scope: info.scope,
              })}
            </p>
          </section>

          {/* Claude Code CLI */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  {t('partnerMcp.claudeCodeTitle')}
                </h2>
                <p className="mt-1 text-sm text-gray-600">{t('partnerMcp.claudeCodeBody')}</p>
              </div>
              <CopyButton
                value={resolvedClaudeCodeCommand}
                label={t('partnerMcp.copyClaudeCodeAria')}
              />
            </div>
            <pre
              dir="ltr"
              className="mt-3 overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs leading-relaxed text-gray-900"
            >
              <code>{resolvedClaudeCodeCommand}</code>
            </pre>
          </section>

          {/* Claude Project System Prompt */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  {t('partnerMcp.projectTitle')}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {t('partnerMcp.projectBody', {
                    name: info.setupGuides.claudeProjectName,
                    masjidName: info.masjid.name,
                  })}
                </p>
                <p className="mt-1 text-xs font-medium text-gray-700">
                  {t('partnerMcp.projectNameLabel', { name: info.setupGuides.claudeProjectName })}
                </p>
              </div>
              <CopyButton
                value={info.setupGuides.claudeProjectSystemPrompt}
                label={t('partnerMcp.copyProjectPromptAria')}
              />
            </div>
            <pre
              dir="ltr"
              className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs leading-relaxed text-gray-900"
            >
              {info.setupGuides.claudeProjectSystemPrompt}
            </pre>
          </section>

          {/* Prompts & Role-filtered Tools */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 space-y-6">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                {t('partnerMcp.promptsTitle')}
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {info.prompts.map((prompt) => (
                  <div
                    key={prompt.name}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900">{prompt.title}</span>
                      <code
                        dir="ltr"
                        className="rounded bg-white px-2 py-0.5 font-mono text-xs text-gray-600 ring-1 ring-gray-200"
                      >
                        /{prompt.name}
                      </code>
                    </div>
                    <p className="mt-1.5 text-xs text-gray-600">{prompt.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {t('partnerMcp.readToolsTitle', { count: info.readTools.length })}
                </h3>
                <ul className="mt-2.5 divide-y divide-gray-100 rounded-xl border border-gray-200">
                  {info.readTools.map((tool) => (
                    <li key={tool.name} className="p-3">
                      <code dir="ltr" className="font-mono text-xs font-semibold text-brand-500">
                        {tool.name}
                      </code>
                      <p className="mt-1 text-xs text-gray-600">{tool.description}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {t('partnerMcp.writeToolsTitle', { count: info.writeTools.length })}
                </h3>
                {info.writeTools.length === 0 ? (
                  <p className="mt-2.5 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4 text-xs text-gray-500">
                    {t('partnerMcp.noWriteTools')}
                  </p>
                ) : (
                  <ul className="mt-2.5 divide-y divide-gray-100 rounded-xl border border-gray-200">
                    {info.writeTools.map((tool) => (
                      <li key={tool.name} className="p-3">
                        <code dir="ltr" className="font-mono text-xs font-semibold text-amber-700">
                          {tool.name}
                        </code>
                        <p className="mt-1 text-xs text-gray-600">{tool.description}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Connected MCP Sessions */}
      <McpConnectionsCard />
    </div>
  );
}
