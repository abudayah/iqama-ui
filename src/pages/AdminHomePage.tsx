import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../components/AdminAuthGate';
import { CopyButton } from '../components/CopyButton';
import { OverrideFormModal } from '../components/OverrideFormModal';
import { useIqamaRules } from '../hooks/useIqamaRules';
import { useOverrides } from '../hooks/useOverrides';
import { formatTime12 } from '../i18n/format-time';
import { isActive } from '../logic/is-active';
import { buildMasjidLinks } from '../logic/masjid-links';
import { hasPermission } from '../logic/permissions';
import { fetchMasjidProfile, type MasjidProfile } from '../services/platform-service';
import { fetchScheduleForDate } from '../services/schedule-service';
import type { DailySchedule, PrayerName } from '../types/index';

const PRAYERS: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AdminHomePage() {
  const { t } = useTranslation();
  const { principal, activeMasjidId } = useAdminAuth();
  const canEditRules = hasPermission(principal, 'masjid:iqama:write');
  const canEditOverrides = hasPermission(principal, 'masjid:overrides:write');

  const { config: rulesConfig } = useIqamaRules();
  const { overrides, create } = useOverrides();

  const [profile, setProfile] = useState<MasjidProfile | null>(null);
  const [schedule, setSchedule] = useState<DailySchedule | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState('');
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);

  const today = rulesConfig?.today ?? getTodayIso();

  useEffect(() => {
    let active = true;
    setScheduleLoading(true);
    setScheduleError('');

    Promise.all([fetchMasjidProfile().catch(() => null), fetchScheduleForDate(today)])
      .then(([loadedProfile, loadedSchedule]) => {
        if (!active) return;
        if (loadedProfile) setProfile(loadedProfile);
        setSchedule(loadedSchedule);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setScheduleError(err instanceof Error ? err.message : t('adminHome.loadFailed'));
      })
      .finally(() => {
        if (active) setScheduleLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeMasjidId, today, t]);

  const activeOverridePrayers = useMemo(() => {
    const set = new Set<PrayerName>();
    for (const override of overrides) {
      if (isActive(override, today)) {
        set.add(override.prayer);
      }
    }
    return set;
  }, [overrides, today]);

  const links = useMemo(
    () => (profile ? buildMasjidLinks(profile.slug, { masjidName: profile.name }) : null),
    [profile],
  );

  const showSetupCard =
    canEditRules &&
    (profile?.status === 'PENDING_APPROVAL' ||
      (rulesConfig !== null && rulesConfig.latest === null));

  const iqamaTarget = canEditRules ? '/admin/iqama' : '/admin/iqama/overrides';

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          {t('adminHome.title')}
        </h1>
        <p className="text-sm text-gray-600">{t('adminHome.subtitle')}</p>
      </header>

      {showSetupCard && (
        <div className="flex flex-col gap-4 rounded-2xl border border-brand-200 bg-brand-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900">{t('adminHome.setupTitle')}</h2>
            <p className="mt-1 text-sm text-gray-700">{t('adminHome.setupBody')}</p>
          </div>
          <Link
            to="/admin/setup"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition-colors duration-150 hover:bg-brand-600 motion-reduce:transition-none"
          >
            {t('adminHome.resumeSetup')}
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's Live Schedule */}
        <section
          aria-labelledby="today-schedule-heading"
          className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:col-span-2"
        >
          <div className="mb-4">
            <h2 id="today-schedule-heading" className="text-base font-semibold text-gray-900">
              {t('adminHome.todayScheduleTitle')}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">{t('adminHome.todayScheduleSubtitle')}</p>
          </div>

          {scheduleLoading ? (
            <div role="status" className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-12 animate-pulse rounded-xl bg-gray-100" />
              ))}
              <span className="sr-only">{t('common.loading')}</span>
            </div>
          ) : scheduleError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {scheduleError}
            </div>
          ) : schedule ? (
            <div className="divide-y divide-gray-100">
              <div className="grid grid-cols-3 pb-2 text-xs font-medium text-gray-500">
                <span>{t('schedule.prayer')}</span>
                <span className="text-end">{t('adminHome.azanColumn')}</span>
                <span className="text-end">{t('adminHome.iqamaColumn')}</span>
              </div>
              {PRAYERS.map((prayer) => {
                const slot = schedule[prayer];
                const hasOverride = activeOverridePrayers.has(prayer);
                return (
                  <div
                    key={prayer}
                    data-testid={`home-prayer-row-${prayer}`}
                    className="grid min-h-[48px] grid-cols-3 items-center py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-semibold text-gray-900">{t(`prayers.${prayer}`)}</span>
                      {hasOverride && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                          {t('adminHome.overrideActiveBadge')}
                        </span>
                      )}
                    </div>
                    <span className="text-end tabular-nums text-gray-600" dir="ltr">
                      {formatTime12(slot.azan)}
                    </span>
                    <span className="text-end font-semibold tabular-nums text-gray-900" dir="ltr">
                      {formatTime12(slot.iqama)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </section>

        {/* Quick Actions & Share */}
        <div className="space-y-4">
          <section
            aria-labelledby="quick-actions-heading"
            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
          >
            <h2 id="quick-actions-heading" className="mb-3 text-base font-semibold text-gray-900">
              {t('adminHome.quickActionsTitle')}
            </h2>
            <div className="space-y-3">
              {(canEditRules || canEditOverrides) && (
                <Link
                  to={iqamaTarget}
                  className="block min-h-[44px] rounded-xl border border-gray-200 p-3.5 transition-colors duration-150 hover:border-brand-300 hover:bg-gray-50 motion-reduce:transition-none"
                >
                  <span className="block text-sm font-semibold text-gray-900">
                    {t('adminHome.changeIqamaAction')}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">
                    {t('adminHome.changeIqamaHint')}
                  </span>
                </Link>
              )}

              {canEditOverrides && (
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(true)}
                  className="block min-h-[44px] w-full rounded-xl border border-gray-200 p-3.5 text-start transition-colors duration-150 hover:border-brand-300 hover:bg-gray-50 motion-reduce:transition-none"
                >
                  <span className="block text-sm font-semibold text-gray-900">
                    {t('adminHome.addOverrideAction')}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">
                    {t('adminHome.addOverrideHint')}
                  </span>
                </button>
              )}
            </div>
          </section>

          {links && (
            <section
              aria-labelledby="share-links-heading"
              className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
            >
              <h2 id="share-links-heading" className="mb-3 text-base font-semibold text-gray-900">
                {t('adminHome.shareLinksTitle')}
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
                  <span className="truncate text-xs font-medium text-gray-700">
                    {t('adminHome.publicPageShort')}
                  </span>
                  <CopyButton value={links.publicUrl} label={t('masjidLinks.copyPublicAria')} />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
                  <span className="truncate text-xs font-medium text-gray-700">
                    {t('adminHome.tvWidgetShort')}
                  </span>
                  <CopyButton value={links.widgetUrl} label={t('masjidLinks.copyWidgetAria')} />
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {overrideModalOpen && (
        <OverrideFormModal
          onSave={async (payload) => {
            await create(payload);
          }}
          onClose={() => setOverrideModalOpen(false)}
        />
      )}
    </section>
  );
}
