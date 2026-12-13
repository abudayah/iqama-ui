import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Override, OverridePayload } from '../types/index';
import { OverrideRow } from './OverrideRow';
import { OverrideFormModal } from './OverrideFormModal';
import { useOverrideClamps } from '../hooks/useOverrideClamps';

interface OverrideListProps {
  overrides: Override[];
  today: string;
  onUpdate: (id: number, payload: Partial<OverridePayload>) => Promise<Override>;
  onRemove: (id: number) => Promise<void>;
}

const toDateOnly = (d: string) => d.split('T')[0] ?? d;

export function OverrideList({ overrides, today, onUpdate, onRemove }: OverrideListProps) {
  const { t } = useTranslation();
  const [editingOverride, setEditingOverride] = useState<Override | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const clamped = useOverrideClamps(overrides, today);

  const activeUpcoming = overrides.filter(
    (override) => !override.endDate || toDateOnly(override.endDate) >= today,
  );
  const past = overrides.filter(
    (override) => !!override.endDate && toDateOnly(override.endDate) < today,
  );

  const confirmDelete = async () => {
    if (pendingDeleteId === null) return;
    const id = pendingDeleteId;
    setDeletingId(id);
    setDeleteError(null);
    try {
      await onRemove(id);
      setPendingDeleteId(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : t('overrideForm.errors.saveFailed'));
    } finally {
      setDeletingId(null);
    }
  };

  if (overrides.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-sm">{t('overrides.emptyTitle')}</p>
        <p className="text-xs mt-1">{t('overrides.emptyHint')}</p>
      </div>
    );
  }

  return (
    <>
      <div id="override-list" className="space-y-4">
        {deleteError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {deleteError}
          </div>
        )}
        {activeUpcoming.length > 0 && (
          <section aria-labelledby="active-upcoming-overrides">
            <h2 id="active-upcoming-overrides" className="mb-2 text-sm font-semibold text-gray-900">
              {t('overrides.activeUpcomingGroup')}
            </h2>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              {activeUpcoming.map((override) => (
                <OverrideRow
                  key={override.id}
                  override={override}
                  today={today}
                  clamped={clamped.has(override.id)}
                  onEdit={setEditingOverride}
                  onDelete={(id) => {
                    setDeleteError(null);
                    setPendingDeleteId(id);
                  }}
                  confirmingDelete={pendingDeleteId === override.id}
                  deleting={deletingId === override.id}
                  onConfirmDelete={() => void confirmDelete()}
                  onCancelDelete={() => {
                    setDeleteError(null);
                    setPendingDeleteId(null);
                  }}
                />
              ))}
            </div>
          </section>
        )}
        {past.length > 0 && (
          <details className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <summary className="flex min-h-[44px] cursor-pointer items-center px-4 py-3 text-sm font-semibold text-gray-700">
              {t('overrides.pastGroup', { count: past.length })}
            </summary>
            <div className="border-t border-gray-100">
              {past.map((override) => (
                <OverrideRow
                  key={override.id}
                  override={override}
                  today={today}
                  clamped={clamped.has(override.id)}
                  onEdit={setEditingOverride}
                  onDelete={(id) => {
                    setDeleteError(null);
                    setPendingDeleteId(id);
                  }}
                  confirmingDelete={pendingDeleteId === override.id}
                  deleting={deletingId === override.id}
                  onConfirmDelete={() => void confirmDelete()}
                  onCancelDelete={() => {
                    setDeleteError(null);
                    setPendingDeleteId(null);
                  }}
                />
              ))}
            </div>
          </details>
        )}
      </div>
      {editingOverride && (
        <OverrideFormModal
          initial={editingOverride}
          onSave={async (payload) => {
            await onUpdate(editingOverride.id, payload);
          }}
          onClose={() => setEditingOverride(null)}
        />
      )}
    </>
  );
}
