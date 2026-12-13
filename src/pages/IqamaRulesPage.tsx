/**
 * IqamaRulesPage.tsx — /admin/iqama
 *
 * One card per prayer; tap opens a bottom sheet. Edits accumulate in a draft;
 * Review & save scans the next 365 days before anything is written.
 *
 * Every proposal is built from `config.latest` (the NEWEST saved version), never
 * from today's effective rules, so a scheduled change to another prayer is
 * never reverted by accident.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useIqamaRules } from '../hooks/useIqamaRules';
import { overlappingPrayers, useIqamaRulesDraft } from '../hooks/useIqamaRulesDraft';
import { previewIqamaRules, saveIqamaRules } from '../services/iqama-rules-service';
import { fetchScheduleForDate } from '../services/schedule-service';
import { formatTime12 } from '../i18n/format-time';
import { ApiError } from '../api/errors';
import { canonicalJson, changedPrayers } from '../logic/iqama-rules';
import type { DailySchedule, PrayerName } from '../types/index';
import type { IqamaPreviewResponse, PrayerRule, RuleSet } from '../types/iqama-rules';
import { RuleCard } from '../components/iqama-rules/RuleCard';
import { RuleSheet } from '../components/iqama-rules/RuleSheet';
import { GuardrailsNote } from '../components/iqama-rules/GuardrailsNote';
import { VersionsPanel } from '../components/iqama-rules/VersionsPanel';
import { RuleReviewDialog } from '../components/iqama-rules/RuleReviewDialog';

const later = (a: string, b: string) => (a > b ? a : b);

export function IqamaRulesPage() {
  const { t } = useTranslation();
  const { config, catalog, loading, error, refresh } = useIqamaRules();
  // Inside the Iqama tab the draft is owned by IqamaTabLayout so it survives a
  // switch to Overrides; standalone (tests) the page keeps its own.
  const shared = useOutletContext<ReturnType<typeof useIqamaRulesDraft> | null>();
  const own = useIqamaRulesDraft();
  const { draft, hasChanges, setRule, setEffectiveFrom, reset, dropPrayer, rebase } = shared ?? own;
  const effectiveFromInputRef = useRef('');

  const [sheetPrayer, setSheetPrayer] = useState<PrayerName | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  // A preview is stored with the key of the request it answered; it is only
  // used while that key is still the current one.
  const [previewState, setPreviewState] = useState<{
    key: string;
    data: IqamaPreviewResponse;
  } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ path: string; message: string }[]>([]);
  const [staleFlag, setStaleFlag] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scan, setScan] = useState(0);
  const keepSaveError = useRef(false);
  // After "Reload latest rules": waiting for the new config so the edits can be re-applied.
  const [reloading, setReloading] = useState(false);
  const [latestError, setLatestError] = useState<string | null>(null);
  const [notices, setNotices] = useState<{ overlaps: PrayerName[]; dateMoved: string | null }>({
    overlaps: [],
    dateMoved: null,
  });
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [todaySchedule, setTodaySchedule] = useState<DailySchedule | null>(null);

  useEffect(() => {
    if (!config?.today) return;
    let active = true;
    fetchScheduleForDate(config.today)
      .then((s) => {
        if (active) setTodaySchedule(s);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [config?.today]);

  const latest = config?.latest ?? null;
  const baseline: RuleSet | null = latest?.rules ?? null;
  const proposed: RuleSet | null = useMemo(
    () => (baseline ? { ...baseline, ...draft.prayers } : null),
    [baseline, draft.prayers],
  );
  // The engine rejects a date before today or before the newest version.
  const minDate = config ? later(config.today, latest?.effectiveFrom ?? config.today) : '';
  const effectiveFrom =
    draft.effectiveFrom || (config ? later(config.defaultEffectiveFrom, minDate) : '');
  effectiveFromInputRef.current = effectiveFrom;
  const changed = useMemo(() => {
    if (!baseline) return [];
    // Catalog order (Fajr … Isha), not the order the user edited in.
    const order = catalog?.prayers.map((c) => c.name) ?? [];
    return changedPrayers(baseline, draft.prayers).sort(
      (a, b) => order.indexOf(a) - order.indexOf(b),
    );
  }, [baseline, draft.prayers, catalog]);
  const needsFriday = changed.filter(
    (p) => catalog?.prayers.find((c) => c.name === p)?.fridayStartRequired,
  );

  // One key for everything a preview depends on.
  const requestKey =
    proposed && effectiveFrom && config
      ? canonicalJson([proposed, effectiveFrom, config.currentRevision])
      : '';
  const activePreview = previewState?.key === requestKey ? previewState.data : null;
  const revisionMismatch =
    !!activePreview && !!config && activePreview.currentRevision !== config.currentRevision;
  const stale = staleFlag || revisionMismatch;

  // Scan whenever the review is open and the rules, date or revision change.
  // `cancelled` makes a late answer for an older request harmless.
  useEffect(() => {
    if (!reviewOpen || !requestKey) return;
    let cancelled = false;
    const [rules, date] = JSON.parse(requestKey) as [RuleSet, string, number];
    setPreviewState(null);
    setPreviewError(null);
    setFieldErrors([]);
    if (!keepSaveError.current) setSaveError(null);
    keepSaveError.current = false;
    setPreviewLoading(true);
    previewIqamaRules(rules, date)
      .then((data) => {
        if (!cancelled) setPreviewState({ key: requestKey, data });
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setPreviewError(e.message);
        if (e instanceof ApiError && e.errors) setFieldErrors(e.errors);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reviewOpen, requestKey, scan]);

  const closeReview = () => setReviewOpen(false);

  // Reload keeps the user's edits. Closing the review drops the preview and both
  // confirmations; a fresh preview is needed when it is opened again.
  const reloadLatest = () => {
    setStaleFlag(false);
    setReviewOpen(false);
    setPreviewState(null);
    setReloading(true);
    refresh();
  };

  // When the new config has arrived, re-apply the edits on top of the new newest version.
  useEffect(() => {
    if (!reloading || loading) return;
    const rules = config?.latest?.rules;
    if (error || !config || !rules) {
      setLatestError(error ?? t('rules.reloadFailed'));
      setReloading(false);
      return;
    }
    setLatestError(null);
    const overlaps = overlappingPrayers(draft, rules);
    const min = later(config.today, config.latest!.effectiveFrom);
    let dateMoved: string | null = null;
    if (effectiveFromInputRef.current && effectiveFromInputRef.current < min) {
      dateMoved = later(config.defaultEffectiveFrom, min);
      setEffectiveFrom('');
    }
    rebase(rules);
    setNotices({ overlaps, dateMoved });
    setReloading(false);
  }, [reloading, loading, error, config, draft, rebase, setEffectiveFrom, t]);

  const handleConfirm = async (extra: {
    reason: string;
    acknowledgeConflicts: boolean;
    requestHash: string;
  }) => {
    if (!activePreview || !config || !proposed || stale) return;
    setSaving(true);
    setSaveError(null);
    setFieldErrors([]);
    try {
      await saveIqamaRules(
        proposed,
        effectiveFrom,
        activePreview.previewId,
        config.currentRevision,
        extra,
      );
      reset();
      setNotices({ overlaps: [], dateMoved: null });
      setReviewOpen(false);
      setSuccessMsg(t('rules.saved'));
      setTimeout(() => setSuccessMsg(null), 6000);
      refresh();
    } catch (e) {
      const api = e instanceof ApiError ? e : null;
      if (api && (api.status === 409 || api.code === 'IQAMA_REVISION_STALE')) {
        setStaleFlag(true); // someone else saved first
        setSaveError(api.message);
      } else if (api?.status === 422) {
        // The preview token is no longer usable: drop it and scan again.
        keepSaveError.current = true;
        setPreviewState(null);
        setSaveError(api.message);
        setScan((n) => n + 1);
      } else {
        setSaveError(e instanceof Error ? e.message : t('rules.errors.saveFailed'));
        if (api?.errors) setFieldErrors(api.errors);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-4" aria-busy="true" aria-label={t('rules.loadingAria')}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4" role="alert">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={refresh} className="mt-2 text-sm text-red-600 underline min-h-[44px]">
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }
  if (!config || !catalog) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {successMsg && (
        <div
          role="status"
          className="mx-4 mt-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-800"
        >
          ✓ {successMsg}
        </div>
      )}

      {hasChanges && (
        <div
          role="status"
          className="sticky top-0 z-10 mx-4 mt-2 bg-brand-500 text-white rounded-xl px-4 py-2.5 flex items-center justify-between text-sm shadow-lg"
        >
          <span>{t('rules.unsavedChanges')}</span>
          <div className="flex gap-3">
            <button
              onClick={() => {
                reset();
                setNotices({ overlaps: [], dateMoved: null });
              }}
              className="text-white/80 hover:text-white underline min-h-[44px] px-2"
            >
              {t('rules.discard')}
            </button>
            <button
              onClick={() => {
                setStaleFlag(false);
                setReviewOpen(true);
              }}
              className="bg-white text-brand-600 font-medium px-3 py-1.5 rounded-lg hover:bg-brand-50 min-h-[44px]"
            >
              {t('rules.reviewAndSave')}
            </button>
          </div>
        </div>
      )}

      <header className="mb-5 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{t('rules.title')}</h1>
        <p className="text-sm text-gray-600" data-testid="public-schedule-note">
          {t('rules.publicScheduleNote')}
        </p>
      </header>

      <div className="space-y-4">
        {!latest && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800"
          >
            <span>{t('rules.noRules')}</span>
            <a
              href="/admin/setup"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-amber-900 px-3.5 text-xs font-semibold text-white hover:bg-amber-950"
            >
              {t('setupWizard.openWizardLink')}
            </a>
          </div>
        )}
        {latest && !baseline && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700"
          >
            {t('rules.invalid', { version: latest.versionId, error: latest.error })}
          </div>
        )}

        {baseline && proposed && (
          <>
            {(notices.overlaps.length > 0 || notices.dateMoved) && (
              <div
                data-testid="reload-notice"
                role="status"
                className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2 text-sm text-amber-900"
              >
                {notices.overlaps.map((p) => (
                  <div key={p} className="flex items-center justify-between gap-3">
                    <span>{t('rules.notices.overlaps', { prayer: t(`prayers.${p}`) })}</span>
                    <button
                      type="button"
                      onClick={() => {
                        dropPrayer(p);
                        setNotices((n) => ({ ...n, overlaps: n.overlaps.filter((x) => x !== p) }));
                      }}
                      aria-label={t('rules.notices.useSavedAria', { prayer: t(`prayers.${p}`) })}
                      className="shrink-0 text-sm border border-amber-400 rounded-lg px-3 min-h-[44px] bg-white"
                    >
                      {t('rules.notices.useSaved')}
                    </button>
                  </div>
                ))}
                {notices.dateMoved && (
                  <p>{t('rules.notices.dateMoved', { date: notices.dateMoved })}</p>
                )}
                <button
                  type="button"
                  onClick={() => setNotices({ overlaps: [], dateMoved: null })}
                  className="text-sm text-amber-800 underline min-h-[44px]"
                >
                  {t('common.dismiss')}
                </button>
              </div>
            )}
            <div className="space-y-2">
              {catalog.prayers.map(({ name }) => (
                <RuleCard
                  key={name}
                  prayer={name}
                  rule={proposed[name]}
                  edited={name in draft.prayers}
                  todayIqama={
                    todaySchedule?.[name]?.iqama ? formatTime12(todaySchedule[name].iqama) : null
                  }
                  onClick={() => setSheetPrayer(name)}
                />
              ))}
            </div>
            <VersionsPanel config={config} />
          </>
        )}

        <GuardrailsNote catalog={catalog} />
      </div>

      {proposed && (
        <RuleSheet
          prayer={sheetPrayer}
          initialRule={sheetPrayer ? proposed[sheetPrayer] : proposed[catalog.prayers[0]!.name]}
          catalog={catalog}
          effectiveFrom={effectiveFrom}
          buildSettings={(p: PrayerName, rule: PrayerRule) => ({ ...proposed, [p]: rule })}
          onApply={(p, rule) => baseline && setRule(p, rule, baseline[p])}
          onClose={() => setSheetPrayer(null)}
        />
      )}

      {reviewOpen && latest && baseline && proposed && (
        <RuleReviewDialog
          minDate={minDate}
          effectiveFrom={effectiveFrom}
          onEffectiveFromChange={setEffectiveFrom}
          baseNote={t('rules.buildOn', {
            version: latest.versionId,
            date: latest.effectiveFrom,
          })}
          changes={changed.map((p) => ({ prayer: p, before: baseline![p], after: proposed![p] }))}
          needsFriday={needsFriday}
          preview={activePreview}
          loading={previewLoading}
          error={previewError ?? saveError ?? latestError}
          fieldErrors={fieldErrors}
          stale={stale}
          onReload={reloadLatest}
          saving={saving}
          onConfirm={(extra) => void handleConfirm(extra)}
          fajrMinBeforeSunrise={catalog.guardrails.fajrEndsBeforeSunriseMinutes}
          onClose={closeReview}
        />
      )}
    </div>
  );
}
