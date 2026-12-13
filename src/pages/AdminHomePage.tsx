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
import { isSetupWizardCompleted, needsMasjidSetupWizard } from '../logic/suggested-iqama-rules';
import { fetchMasjidProfile, type MasjidProfile } from '../services/platform-service';
import { fetchScheduleForDate } from '../services/schedule-service';
import type { DailySchedule, PrayerName } from '../types/index';

const PRAYERS: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const stripProtocol = (url: string) => url.replace(/^https?:\/\//, '');

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AdminHomePage() {
  const { t, i18n } = useTranslation();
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
    !isSetupWizardCompleted(activeMasjidId) &&
    (profile?.status === 'PENDING_APPROVAL' || needsMasjidSetupWizard(rulesConfig));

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
            <h2 id="quick-actions-heading" className="mb-2 text-base font-semibold text-gray-900">
              {t('adminHome.quickActionsTitle')}
            </h2>
            <div className="-mx-2 divide-y divide-gray-100">
              {(canEditRules || canEditOverrides) && (
                <Link
                  to={iqamaTarget}
                  className="flex min-h-[44px] items-center gap-3 rounded-xl px-2 py-3 transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-900">
                      {t('adminHome.changeIqamaAction')}
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">
                      {t('adminHome.changeIqamaHint')}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-gray-400 ${i18n.dir(i18n.language) === 'rtl' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  >
                    ›
                  </span>
                </Link>
              )}

              {canEditOverrides && (
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(true)}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-2 py-3 text-start transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="17" rx="2.5" />
                      <path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-900">
                      {t('adminHome.addOverrideAction')}
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">
                      {t('adminHome.addOverrideHint')}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-gray-400 ${i18n.dir(i18n.language) === 'rtl' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  >
                    ›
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
              <h2 id="share-links-heading" className="mb-2 text-base font-semibold text-gray-900">
                {t('adminHome.shareLinksTitle')}
              </h2>
              <div className="divide-y divide-gray-100">
                <div className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {t('adminHome.publicPageShort')}
                      </p>
                      <code dir="ltr" className="block truncate font-mono text-xs text-gray-500">
                        {stripProtocol(links.publicUrl)}
                      </code>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <a
                      href={links.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('masjidLinks.openLink')}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M14 5h5v5M19 5l-9 9" />
                        <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
                      </svg>
                    </a>
                    <CopyButton value={links.publicUrl} label={t('masjidLinks.copyPublicAria')} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <path d="M8 21h8M12 17v4" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {t('adminHome.tvWidgetShort')}
                      </p>
                      <code dir="ltr" className="block truncate font-mono text-xs text-gray-500">
                        {stripProtocol(links.widgetUrl)}
                      </code>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <a
                      href={links.widgetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('masjidLinks.openLink')}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M14 5h5v5M19 5l-9 9" />
                        <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
                      </svg>
                    </a>
                    <CopyButton value={links.widgetUrl} label={t('masjidLinks.copyWidgetAria')} />
                  </div>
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
