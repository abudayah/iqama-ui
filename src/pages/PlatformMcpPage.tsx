import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import claudeMcpIcon from '../assets/claude-mcp-icon.webp';
import {
  fetchMcpSetup,
  type McpSetupInfo,
  type McpTokenStatus,
} from '../services/platform-service';
import { getConfig } from '../store/config-store';

type ClientTab = 'claude-desktop' | 'claude-code';

function CopyButton({ value, label }: { value: string; label: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browser contexts
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={label}
      className="inline-flex min-h-[36px] shrink-0 items-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {copied ? t('mcpSetup.copied') : t('mcpSetup.copy')}
    </button>
  );
}

function TokenStatusBanner({ status, minLength }: { status: McpTokenStatus; minLength: number }) {
  const { t } = useTranslation();

  const meta: Record<
    McpTokenStatus,
    { badge: string; dot: string; box: string; title: string; help: string }
  > = {
    ready: {
      badge: 'bg-emerald-50 text-emerald-700',
      dot: 'bg-emerald-500',
      box: 'border-emerald-200 bg-emerald-50/60 text-emerald-900',
      title: t('mcpSetup.statusReady'),
      help: t('mcpSetup.statusHelpReady'),
    },
    unconfigured: {
      badge: 'bg-amber-50 text-amber-800',
      dot: 'bg-amber-500',
      box: 'border-amber-200 bg-amber-50/70 text-amber-900',
      title: t('mcpSetup.statusUnconfigured'),
      help: t('mcpSetup.statusHelpUnconfigured'),
    },
    too_short: {
      badge: 'bg-rose-50 text-rose-700',
      dot: 'bg-rose-500',
      box: 'border-rose-200 bg-rose-50/70 text-rose-900',
      title: t('mcpSetup.statusTooShort', { min: minLength }),
      help: t('mcpSetup.statusHelpTooShort', { min: minLength }),
    },
    matches_admin_password: {
      badge: 'bg-rose-50 text-rose-700',
      dot: 'bg-rose-500',
      box: 'border-rose-200 bg-rose-50/70 text-rose-900',
      title: t('mcpSetup.statusMatchesAdmin'),
      help: t('mcpSetup.statusHelpMatchesAdmin'),
    },
  };

  const current = meta[status];

  return (
    <div role="status" className={['rounded-2xl border p-4 sm:p-5', current.box].join(' ')}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={[
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
            current.badge,
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className={['h-1.5 w-1.5 rounded-full', current.dot].join(' ')}
          />
          {current.title}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{current.help}</p>
    </div>
  );
}

export function PlatformMcpPage() {
  const { t } = useTranslation();
  const [info, setInfo] = useState<McpSetupInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<ClientTab>('claude-desktop');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const loadSetup = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMcpSetup();
      setInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('mcpSetup.loadFailed'));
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

  const resolvedEndpoint = info ? `${apiOrigin}${info.endpointPath}` : '';

  const resolvedClaudeCodeCommand = useMemo(() => {
    if (!info) return '';
    return info.setupGuides.claudeCodeCommand.split('<API_BASE_URL>').join(apiOrigin);
  }, [apiOrigin, info]);

  const resolvedClaudeDesktopJson = useMemo(() => {
    if (!info) return '';
    return JSON.stringify(info.setupGuides.claudeDesktopConfig, null, 2)
      .split('<API_BASE_URL>')
      .join(apiOrigin);
  }, [apiOrigin, info]);

  const envSnippet = info ? `${info.setupGuides.envVarName}="<paste-generated-token>"` : '';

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
                {t('mcpSetup.title')}
              </h1>
              <p className="mt-1 text-sm text-gray-600">{t('mcpSetup.subtitle')}</p>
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
            className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-300 bg-white px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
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
          {info.tokenStatus !== 'ready' && (
            <TokenStatusBanner
              status={info.tokenStatus}
              minLength={info.setupGuides.minTokenLength}
            />
          )}

          {/* Quick Start for Imam / Superadmin */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
            <h2 className="text-base font-semibold text-gray-900">How to use Claude with Iqama</h2>
            <p className="mt-1 text-sm text-gray-600">
              Manage prayer schedules, overrides, Ramadan Qiyam, and Eid times in plain language
              for <span className="font-medium text-gray-900">{info.writeTenantScope.name}</span>.
            </p>

            <ol className="mt-4 space-y-3 text-sm text-gray-700">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600">
                  1
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-medium text-gray-900">
                    Connect in Claude.ai (Web &amp; Mobile)
                  </span>{' '}
                  — open <span className="font-medium text-gray-900">claude.ai</span> →{' '}
                  <span className="font-medium text-gray-900">
                    Settings → Connectors → Add custom connector
                  </span>
                  , paste this link, click <span className="font-medium text-gray-900">Connect</span>
                  , and sign in with your Super Admin Google account:
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5">
                    <code dir="ltr" className="break-all font-mono text-xs font-medium text-gray-900">
                      {resolvedEndpoint}
                    </code>
                    <CopyButton value={resolvedEndpoint} label="Copy Claude connector link" />
                  </div>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600">
                  2
                </span>
                <div>
                  <span className="font-medium text-gray-900">
                    Create a Project named &ldquo;{info.setupGuides.claudeProjectName}&rdquo;
                  </span>{' '}
                  and paste the instructions below so Claude always formats times clearly and asks
                  before publishing.
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-600">
                  3
                </span>
                <div>
                  <span className="font-medium text-gray-900">Ask in plain language</span> — Claude
                  will preview every change in a table and wait for your &ldquo;Yes&rdquo; before
                  updating the live schedule.
                </div>
              </li>
            </ol>

            {/* Starter Prompts */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-900">{t('mcpSetup.promptsTitle')}</h3>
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

            {/* Safety Guardrails */}
            <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
              <h3 className="text-sm font-semibold text-gray-900">{t('mcpSetup.step4Title')}</h3>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-gray-700">
                <li>{t('mcpSetup.safetyBullets.preview')}</li>
                <li>{t('mcpSetup.safetyBullets.confirm')}</li>
                <li>{t('mcpSetup.safetyBullets.scope')}</li>
                <li>{t('mcpSetup.safetyBullets.audit')}</li>
              </ul>
            </div>
          </section>

          {/* Claude Project Instructions */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  {t('mcpSetup.step3Title')}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {t('mcpSetup.step3Body', {
                    name: info.setupGuides.claudeProjectName,
                  })}
                </p>
              </div>
              <CopyButton
                value={info.setupGuides.claudeProjectSystemPrompt}
                label="Copy Claude Project instructions"
              />
            </div>
            <pre
              dir="ltr"
              className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs leading-relaxed text-gray-900"
            >
              {info.setupGuides.claudeProjectSystemPrompt}
            </pre>
          </section>

          {/* Advanced / Technical Setup (collapsed by default) */}
          <section className="rounded-2xl border border-gray-200 bg-white shadow-theme-xs">
            <button
              type="button"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-start sm:px-6"
            >
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  Advanced / Technical setup (for engineers)
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Endpoint URL, server token generation, Claude Desktop / Claude Code config, and
                  tool allowlist.
                </p>
              </div>
              <span className="shrink-0 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700">
                {showAdvanced ? 'Hide' : 'Show'}
              </span>
            </button>

            {showAdvanced && (
              <div className="space-y-6 border-t border-gray-200 p-5 sm:p-6">
                {info.tokenStatus === 'ready' && (
                  <TokenStatusBanner
                    status={info.tokenStatus}
                    minLength={info.setupGuides.minTokenLength}
                  />
                )}

                {/* Endpoint & Scope Overview */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 md:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                        {t('mcpSetup.endpointLabel')}
                      </p>
                      <CopyButton value={resolvedEndpoint} label="Copy MCP endpoint URL" />
                    </div>
                    <p
                      dir="ltr"
                      className="mt-2 break-all font-mono text-sm font-medium text-gray-900"
                    >
                      {resolvedEndpoint}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t('mcpSetup.writeScopeLabel')}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {info.writeTenantScope.name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      ID {info.writeTenantScope.masjidId}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      {t('mcpSetup.rateLimitLabel')}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {t('mcpSetup.rateLimitValue', { limit: info.rateLimitPerMin })}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">{info.transport}</p>
                  </div>
                </div>

                {/* Server Token Setup */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{t('mcpSetup.step1Title')}</h3>
                  <p className="mt-1 text-xs text-gray-600">
                    {t('mcpSetup.step1Body', { envVar: info.setupGuides.envVarName })}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">Token generator</span>
                        <CopyButton
                          value={info.setupGuides.tokenGenerationCommand}
                          label="Copy token generator command"
                        />
                      </div>
                      <pre dir="ltr" className="mt-2 overflow-x-auto font-mono text-xs text-gray-900">
                        <code>{info.setupGuides.tokenGenerationCommand}</code>
                      </pre>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">.env</span>
                        <CopyButton value={envSnippet} label="Copy env variable line" />
                      </div>
                      <pre dir="ltr" className="mt-2 overflow-x-auto font-mono text-xs text-gray-900">
                        <code>{envSnippet}</code>
                      </pre>
                    </div>
                  </div>
                </div>

                {/* Connect Claude Desktop / Claude Code */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">
                        {t('mcpSetup.step2Title')}
                      </h3>
                      <p className="mt-1 text-xs text-gray-600">{t('mcpSetup.step2Body')}</p>
                    </div>
                    <div
                      role="tablist"
                      aria-label="Claude client setup"
                      className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'claude-desktop'}
                        onClick={() => setActiveTab('claude-desktop')}
                        className={[
                          'min-h-[36px] rounded-lg px-3 text-xs font-medium transition',
                          activeTab === 'claude-desktop'
                            ? 'bg-white text-gray-900 shadow-theme-xs'
                            : 'text-gray-600 hover:text-gray-900',
                        ].join(' ')}
                      >
                        {t('mcpSetup.claudeDesktopTab')}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'claude-code'}
                        onClick={() => setActiveTab('claude-code')}
                        className={[
                          'min-h-[36px] rounded-lg px-3 text-xs font-medium transition',
                          activeTab === 'claude-code'
                            ? 'bg-white text-gray-900 shadow-theme-xs'
                            : 'text-gray-600 hover:text-gray-900',
                        ].join(' ')}
                      >
                        {t('mcpSetup.claudeCodeTab')}
                      </button>
                    </div>
                  </div>

                  {activeTab === 'claude-desktop' ? (
                    <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">
                          claude_desktop_config.json
                        </span>
                        <CopyButton
                          value={resolvedClaudeDesktopJson}
                          label="Copy Claude Desktop JSON config"
                        />
                      </div>
                      <pre
                        dir="ltr"
                        className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-gray-900"
                      >
                        <code>{resolvedClaudeDesktopJson}</code>
                      </pre>
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">Terminal command</span>
                        <CopyButton
                          value={resolvedClaudeCodeCommand}
                          label="Copy Claude Code command"
                        />
                      </div>
                      <pre
                        dir="ltr"
                        className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-gray-900"
                      >
                        <code>{resolvedClaudeCodeCommand}</code>
                      </pre>
                    </div>
                  )}
                </div>

                {/* Tools Allowlist */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {t('mcpSetup.readToolsTitle', { count: info.readTools.length })}
                    </h3>
                    <ul className="mt-2.5 divide-y divide-gray-100 rounded-xl border border-gray-200">
                      {info.readTools.map((tool) => (
                        <li key={tool.name} className="p-3">
                          <code
                            dir="ltr"
                            className="font-mono text-xs font-semibold text-brand-500"
                          >
                            {tool.name}
                          </code>
                          <p className="mt-1 text-xs text-gray-600">{tool.description}</p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {t('mcpSetup.writeToolsTitle', { count: info.writeTools.length })}
                    </h3>
                    <ul className="mt-2.5 divide-y divide-gray-100 rounded-xl border border-gray-200">
                      {info.writeTools.map((tool) => (
                        <li key={tool.name} className="p-3">
                          <code
                            dir="ltr"
                            className="font-mono text-xs font-semibold text-amber-700"
                          >
                            {tool.name}
                          </code>
                          <p className="mt-1 text-xs text-gray-600">{tool.description}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
