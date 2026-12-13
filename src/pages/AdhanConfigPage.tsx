/**
 * AdhanConfigPage.tsx
 *
 * Adhan Configuration admin tab.
 *
 * Sections:
 *   - Overview: prayer cards + general settings summary
 *   - Periods: seasonal profiles
 *
 * Changes accumulate in a local draft. A sticky bar appears when there are
 * unsaved changes. The Review & Save flow runs preview → confirm → apply.
 */

import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getIntlLocale } from '../i18n/locale';
import type {
  PrayerKey,
  AdhanSettings,
  GeneralSettings,
  AdhanConfigPeriod,
  PartialAdhanSettings,
} from '../types';
import { useAdhanConfig } from '../hooks/useAdhanConfig';
import { useAdhanDraft } from '../hooks/useAdhanDraft';
import {
  previewVersion,
  applyBaseVersion,
  fetchTodaySchedule,
} from '../services/adhan-config-service';
import type { PreviewResponse, DailySchedule } from '../types';

import { PrayerCard } from '../components/adhan-config/PrayerCard';
import { GeneralSettingsDrawer } from '../components/adhan-config/GeneralSettingsDrawer';
import { PrayerOffsetDrawer } from '../components/adhan-config/PrayerOffsetDrawer';
import { ReviewDialog } from '../components/adhan-config/ReviewDialog';
import { PeriodsSection } from '../components/adhan-config/PeriodsSection';
import { joinList } from '../i18n/list';
import { useAdminAuth } from '../components/AdminAuthGate';
import { hasPermission } from '../logic/permissions';

const ALL_PRAYERS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

// ─── Derive the "base" AdhanSettings from the stored base version ──────────────
// IMPORTANT: must NOT use config.effective (which already has periods merged in).
// Using the resolved result would bake seasonal offsets into the permanent base.

function configToSettings(
  config: ReturnType<typeof useAdhanConfig>['config'],
): AdhanSettings | null {
  if (!config?.effective) return null;
  const baseVersion = config.versions.find((v) => v.id === config.effective!.baseVersionId);
  if (!baseVersion) return null;
  try {
    return JSON.parse(baseVersion.settings) as AdhanSettings;
  } catch {
    return null;
  }
}

// ─── Which periods are active today ───────────────────────────────────────────

function activePeriodsToday(periods: AdhanConfigPeriod[], today: string): AdhanConfigPeriod[] {
  return periods.filter((p) => p.startDate <= today && p.endDate >= today && !p.deletedAt);
}

function periodLabelsForPrayer(activePeriods: AdhanConfigPeriod[], prayer: PrayerKey): string[] {
  return activePeriods
    .filter((p) => {
      try {
        const s = JSON.parse(p.settings) as PartialAdhanSettings;
        return s.prayers?.[prayer] !== undefined;
      } catch {
        return false;
      }
    })
    .map((p) => p.label);
}

// ─── Page component ────────────────────────────────────────────────────────────

type ActiveTab = 'overview' | 'periods';

export function AdhanConfigPage() {
  const { t, i18n } = useTranslation();
  const { principal } = useAdminAuth();
  const readOnly = !hasPermission(principal, 'platform:governance:write');
  const { config, catalog, loading, error, refresh } = useAdhanConfig();
  const draft = useAdhanDraft(config?.today);

  const [todaySchedule, setTodaySchedule] = useState<DailySchedule | null>(null);
  const scheduleToday = config?.today;
  useEffect(() => {
    if (!scheduleToday) return;
    fetchTodaySchedule(scheduleToday)
      .then(setTodaySchedule)
      .catch(() => {
        /* non-critical */
      });
  }, [scheduleToday]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [generalDrawerOpen, setGeneralDrawerOpen] = useState(false);
  const [prayerDrawerPrayer, setPrayerDrawerPrayer] = useState<PrayerKey | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const baseSettings = useMemo(() => configToSettings(config), [config]);
  const todayActivePeriods = useMemo(
    () =>
      activePeriodsToday(
        config?.periods ?? [],
        config?.today ?? new Date().toISOString().split('T')[0]!,
      ),
    [config?.periods, config?.today],
  );

  // Compute proposed full settings (base merged with draft)
  const proposedSettings: AdhanSettings | null = useMemo(() => {
    if (!baseSettings) return null;
    return draft.buildFullSettings(baseSettings);
  }, [baseSettings, draft]);

  const openReview = async () => {
    if (!proposedSettings) return;
    setReviewOpen(true);
    setPreviewLoading(true);
    setPreviewError(null);
    setPreview(null);
    try {
      const result = await previewVersion(proposedSettings, draft.draft.effectiveFrom);
      setPreview(result);
    } catch (e: unknown) {
      setPreviewError(e instanceof Error ? e.message : t('adhanConfig.previewFailed'));
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!proposedSettings || !preview) return;
    setSaving(true);
    try {
      await applyBaseVersion(
        proposedSettings,
        draft.draft.effectiveFrom,
        preview.previewId,
        config?.currentRevision ?? 0,
      );
      draft.reset();
      setReviewOpen(false);
      setSuccessMsg(t('adhanConfig.savedToast'));
      setTimeout(() => setSuccessMsg(null), 4000);
      refresh();
    } catch (e: unknown) {
      setPreviewError(e instanceof Error ? e.message : t('adhanConfig.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  // ── Loading / error states ─────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="p-4 space-y-4" aria-busy="true" aria-label={t('adhanConfig.loadingAria')}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={refresh} className="mt-2 text-sm text-red-600 underline">
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  if (!config || !catalog) return null;

  const effective = config.effective;
  const currentGeneral = effective?.general ?? {
    method: 'NorthAmerica' as const,
    madhab: 'shafi' as const,
    highLatitudeRule: 'TwilightAngle' as const,
    polarCircleResolution: 'Unresolved' as const,
    rounding: 'Nearest' as const,
  };

  const prayerDrawerCurrentOffset =
    prayerDrawerPrayer != null
      ? (draft.draft.prayers[prayerDrawerPrayer]?.offsetMinutes ??
        baseSettings?.prayers[prayerDrawerPrayer]?.offsetMinutes ??
        effective?.perPrayer[prayerDrawerPrayer]?.offsetMinutes ??
        0)
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="mb-5 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          {t('adhanConfig.title')}
        </h1>
        <p className="text-sm text-gray-600">{t('adhanConfig.subtitle')}</p>
      </header>

      {/* Sub-tabs */}
      <nav className="mb-5 flex border-b border-gray-200 bg-white sticky top-0 z-10">
        {(['overview', 'periods'] as ActiveTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-sm font-medium text-center min-h-[44px] capitalize transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-brand-500 text-brand-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t(`adhanConfig.${tab}`)}
          </button>
        ))}
      </nav>

      {/* Success toast */}
      {successMsg && (
        <div
          role="status"
          aria-live="polite"
          className="mx-4 mt-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-800"
        >
          ✓ {successMsg}
        </div>
      )}

      {/* Unsaved-changes sticky bar */}
      {draft.hasChanges && (
        <div
          role="status"
          className="sticky top-[49px] z-10 mx-4 mt-2 bg-brand-500 text-white rounded-xl px-4 py-2.5 flex items-center justify-between text-sm shadow-lg"
        >
          <span>{t('adhanConfig.unsavedChanges')}</span>
          <div className="flex gap-3">
            <button
              onClick={draft.reset}
              className="text-white/80 hover:text-white underline min-h-[44px] px-2"
            >
              {t('adhanConfig.discard')}
            </button>
            <button
              onClick={openReview}
              className="bg-white text-brand-600 font-medium px-3 py-1.5 rounded-lg hover:bg-brand-50 min-h-[44px]"
            >
              {t('adhanConfig.reviewAndSave')}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {readOnly && (
          <div
            role="note"
            className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800"
          >
            Adhan calculation settings are centrally governed. To update your masjid&apos;s
            coordinates or timezone, go to Masjid Settings.
          </div>
        )}
        {/* ── Overview tab ─────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <>
            {/* Config version banner */}
            {config.currentRevision > 0 &&
              (() => {
                const currentVersion = config.versions.find(
                  (v) => v.id === config.effective?.baseVersionId,
                );
                return (
                  <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-800">
                    <span className="mt-0.5 text-blue-400 shrink-0" aria-hidden="true">
                      ℹ️
                    </span>
                    <div className="min-w-0">
                      <span className="font-medium">
                        {t('adhanConfig.configVersion', { version: config.currentRevision })}
                      </span>
                      {currentVersion?.createdAt && (
                        <span className="text-blue-600">
                          {' · '}
                          <bdi dir="auto">
                            {t('adhanConfig.lastUpdated', {
                              date: new Date(currentVersion.createdAt).toLocaleString(
                                getIntlLocale(i18n.language),
                                {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                },
                              ),
                            })}
                          </bdi>
                        </span>
                      )}
                      {todayActivePeriods.length > 0 && (
                        <span className="ms-2 text-purple-600">
                          + {joinList(todayActivePeriods.map((p) => p.label))}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}

            {/* Prayer cards */}
            {effective ? (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  {t('adhanConfig.prayerOffsets')}
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {ALL_PRAYERS.map((prayer) => (
                    <PrayerCard
                      key={prayer}
                      prayer={prayer}
                      effective={effective}
                      baseSettings={baseSettings}
                      activePeriodLabels={periodLabelsForPrayer(todayActivePeriods, prayer)}
                      draftOffset={draft.draft.prayers[prayer]?.offsetMinutes}
                      azanTime={
                        prayer === 'sunrise'
                          ? (todaySchedule?.sunrise ?? null)
                          : (todaySchedule?.[prayer]?.azan ?? null)
                      }
                      onClick={() => setPrayerDrawerPrayer(prayer)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                {t('adhanConfig.noConfiguration')}
              </div>
            )}

            {/* General settings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-800">
                  {t('adhanConfig.generalSettings')}
                </h3>
                {!readOnly && (
                  <button
                    onClick={() => setGeneralDrawerOpen(true)}
                    className="text-sm text-brand-600 hover:text-brand-700 px-2 py-1.5 min-h-[44px]"
                  >
                    {t('adhanConfig.edit')}
                  </button>
                )}
              </div>
              <dl className="text-sm text-gray-600 space-y-1">
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-28 shrink-0">{t('adhanConfig.timezone')}</dt>
                  <dd className="font-medium">
                    <bdi dir="ltr">{config.timezone ?? 'America/Vancouver'}</bdi>{' '}
                    <span className="text-gray-400 font-normal">{t('adhanConfig.readOnly')}</span>
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-28 shrink-0">{t('adhanConfig.location')}</dt>
                  <dd className="font-medium font-mono">
                    <bdi dir="ltr">
                      {config.latitude?.toFixed(7)}, {config.longitude?.toFixed(7)}
                    </bdi>{' '}
                    <span className="text-gray-400 font-normal font-sans">
                      {t('adhanConfig.readOnly')}
                    </span>
                  </dd>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-100 flex gap-2">
                  <dt className="text-gray-400 w-28 shrink-0">{t('adhanConfig.method')}</dt>
                  <dd className="font-medium">{t(`methods.${currentGeneral.method}`)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-28 shrink-0">{t('adhanConfig.madhab')}</dt>
                  <dd>{t(`madhabLabels.${currentGeneral.madhab}`)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-gray-400 w-28 shrink-0">{t('adhanConfig.highLatitude')}</dt>
                  <dd>
                    {t(`highLat.${currentGeneral.highLatitudeRule}`)}
                    {currentGeneral.highLatitudeRule === config.recommendedHighLatitudeRule && (
                      <span className="ms-1 text-xs text-green-600">
                        {t('adhanConfig.recommended')}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </>
        )}

        {/* ── Periods tab ──────────────────────────────────────────────── */}
        {activeTab === 'periods' && (
          <PeriodsSection periods={config.periods} onRefresh={refresh} readOnly={readOnly} />
        )}
      </div>

      {/* Drawers */}
      {!readOnly && (
        <GeneralSettingsDrawer
          isOpen={generalDrawerOpen}
          onClose={() => setGeneralDrawerOpen(false)}
          current={currentGeneral as GeneralSettings}
          currentAngles={{
            fajrAngle:
              draft.draft.prayers['fajr']?.fajrAngle ?? baseSettings?.prayers['fajr']?.fajrAngle,
            ishaAngle:
              draft.draft.prayers['isha']?.ishaAngle ?? baseSettings?.prayers['isha']?.ishaAngle,
          }}
          catalog={catalog}
          onApply={(patch, customAngles) => {
            draft.setGeneral(patch);
            if (customAngles) {
              draft.setPrayer('fajr', {
                ...draft.draft.prayers['fajr'],
                fajrAngle: customAngles.fajrAngle,
              });
              draft.setPrayer('isha', {
                ...draft.draft.prayers['isha'],
                ishaAngle: customAngles.ishaAngle,
              });
            }
            setGeneralDrawerOpen(false);
          }}
        />
      )}

      {!readOnly && (
        <PrayerOffsetDrawer
          isOpen={prayerDrawerPrayer !== null}
          onClose={() => setPrayerDrawerPrayer(null)}
          prayer={prayerDrawerPrayer}
          currentOffset={prayerDrawerCurrentOffset}
          onApply={(prayer, patch) => {
            draft.setPrayer(prayer, patch);
            setPrayerDrawerPrayer(null);
          }}
        />
      )}

      {/* Review dialog */}
      {!readOnly && proposedSettings && (
        <ReviewDialog
          isOpen={reviewOpen}
          onClose={() => {
            if (!saving) setReviewOpen(false);
          }}
          onConfirm={handleConfirm}
          currentSettings={baseSettings}
          proposedSettings={proposedSettings}
          preview={preview}
          previewLoading={previewLoading}
          previewError={previewError}
        />
      )}
    </div>
  );
}
