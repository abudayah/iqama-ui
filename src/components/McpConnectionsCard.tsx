import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchMcpConnections,
  revokeMcpConnection,
  type McpOAuthConnection,
} from '../services/mcp-service';

function formatTimestamp(iso: string | null, fallback: string): string {
  if (!iso) return fallback;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export function McpConnectionsCard() {
  const { t } = useTranslation();
  const [connections, setConnections] = useState<McpOAuthConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeError, setRevokeError] = useState('');

  const loadConnections = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMcpConnections();
      setConnections(data.connections ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('mcpConnections.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadConnections();
  }, [loadConnections]);

  async function handleRevoke(id: string | number) {
    const key = String(id);
    setRevokingId(key);
    setRevokeError('');
    try {
      await revokeMcpConnection(id);
      await loadConnections();
    } catch (err) {
      setRevokeError(err instanceof Error ? err.message : t('mcpConnections.revokeFailed'));
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">{t('mcpConnections.title')}</h2>
          <p className="mt-1 text-sm text-gray-600">{t('mcpConnections.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadConnections()}
          disabled={loading}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white px-3.5 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {t('common.refresh')}
        </button>
      </div>

      {revokeError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {revokeError}
        </div>
      )}

      {loading && connections.length === 0 ? (
        <p role="status" className="mt-4 text-sm text-gray-500">
          {t('mcpConnections.loading')}
        </p>
      ) : error ? (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadConnections()}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-300 bg-white px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            {t('common.retry')}
          </button>
        </div>
      ) : connections.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 py-5 text-center text-sm text-gray-500">
          {t('mcpConnections.empty')}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-200">
          {connections.map((conn) => {
            const key = String(conn.id);
            const isRevoking = revokingId === key;
            return (
              <li
                key={key}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900">{conn.clientName}</span>
                    <span
                      dir="ltr"
                      className="rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-medium text-brand-700"
                    >
                      {conn.scope}
                    </span>
                  </div>
                  <p dir="ltr" className="font-mono text-xs text-gray-500">
                    {conn.clientId}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span>
                      {t('mcpConnections.createdLabel')}: {formatTimestamp(conn.createdAt, '—')}
                    </span>
                    <span>
                      {t('mcpConnections.lastUsedLabel')}:{' '}
                      {formatTimestamp(conn.lastUsedAt, t('mcpConnections.lastUsedNever'))}
                    </span>
                    {conn.refreshExpiresAt && (
                      <span>
                        {t('mcpConnections.expiresLabel')}:{' '}
                        {formatTimestamp(conn.refreshExpiresAt, '—')}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isRevoking}
                  onClick={() => void handleRevoke(conn.id)}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-white px-4 text-xs font-semibold text-rose-700 shadow-theme-xs transition hover:bg-rose-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  {isRevoking
                    ? t('mcpConnections.revokingButton')
                    : t('mcpConnections.revokeButton')}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
