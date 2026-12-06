import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOverrides } from '../hooks/useOverrides';
import { OverrideList } from '../components/OverrideList';
import { OverrideFormModal } from '../components/OverrideFormModal';

function getTodayDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function OverridesPage() {
  const { t } = useTranslation();
  const { overrides, loading, error, create, update, remove, refetch } = useOverrides();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const today = getTodayDate();

  return (
    <div id="overrides-page" className="space-y-5">
      <div
        id="overrides-page-header"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <h1 className="text-xl font-semibold text-gray-900">{t('overrides.title')}</h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void refetch()}
            className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50"
            aria-label={t('overrides.refreshAria')}
          >
            {t('overrides.refresh')}
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="min-h-[44px] rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600"
          >
            {t('overrides.newOverride')}
          </button>
        </div>
      </div>

      {loading && (
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 rounded-2xl border border-gray-200 bg-white" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center" role="alert">
          <p className="mb-3 text-sm text-rose-700">{error.message}</p>
          <button
            onClick={() => void refetch()}
            className="min-h-[44px] rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && (
        <OverrideList overrides={overrides} today={today} onUpdate={update} onRemove={remove} />
      )}

      {showCreateModal && (
        <OverrideFormModal
          onSave={async (payload) => {
            await create(payload);
          }}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
}
