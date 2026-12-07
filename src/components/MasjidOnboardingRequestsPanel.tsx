import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  listMasjidOnboardingRequests,
  reviewMasjidOnboardingRequest,
  type MasjidOnboardingRequest,
} from '../services/platform-service';

export function MasjidOnboardingRequestsPanel() {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<MasjidOnboardingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setRequests(await listMasjidOnboardingRequests());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('masjidOnboarding.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function markReviewed(request: MasjidOnboardingRequest) {
    setBusyId(request.id);
    try {
      await reviewMasjidOnboardingRequest(
        request.id,
        'Reviewed by platform administrator. Provisioning remains a separate manual step.',
      );
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : t('masjidOnboarding.updateError'));
    } finally {
      setBusyId(null);
    }
  }

  const pending = requests.filter((request) => request.status === 'PENDING');
  return (
    <section className="rounded-2xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            {t('masjidOnboarding.panelTitle')}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">{t('masjidOnboarding.panelSubtitle')}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${pending.length ? 'bg-amber-50 text-amber-800' : 'bg-gray-100 text-gray-600'}`}
        >
          {t('masjidOnboarding.pendingBadge', { count: pending.length })}
        </span>
      </div>
      {error && (
        <p role="alert" className="px-5 pt-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {loading ? (
        <p className="px-5 py-6 text-sm text-gray-500">{t('masjidOnboarding.loading')}</p>
      ) : requests.length === 0 ? (
        <p className="px-5 py-6 text-sm text-gray-500">{t('masjidOnboarding.empty')}</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {requests.map((request) => (
            <li
              key={request.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{request.masjidName}</p>
                <p className="mt-0.5 text-sm text-gray-600">{request.address}</p>
                <p dir="auto" className="mt-0.5 text-xs text-gray-500">
                  {request.adminEmail} · {new Date(request.createdAt).toLocaleDateString()}
                </p>
                <p className="mt-1 text-xs font-medium text-gray-500">
                  {request.status === 'PENDING'
                    ? t('masjidOnboarding.statusPending')
                    : t('masjidOnboarding.statusReviewed')}
                </p>
              </div>
              {request.status === 'PENDING' && (
                <button
                  type="button"
                  disabled={busyId === request.id}
                  onClick={() => void markReviewed(request)}
                  className="min-h-[44px] shrink-0 rounded-lg border border-gray-300 bg-white px-3.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  {busyId === request.id ? t('common.saving') : t('masjidOnboarding.markReviewed')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
