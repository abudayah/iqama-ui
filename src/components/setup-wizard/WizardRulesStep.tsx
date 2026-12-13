import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RuleFields } from '../iqama-rules/RuleFields';
import { inputCls } from '../iqama-rules/styles';
import { formatTime12 } from '../../i18n/format-time';
import { translateCatalogIdentity } from '../../i18n/rule-catalog';
import { describeRule } from '../../logic/iqama-rules';
import { emptyObject, emptyValue, pruneEmpty } from '../../logic/rule-defaults';
import { modifierAllowedFor, validateRule } from '../../logic/rule-validator';
import { previewIqamaRules, saveIqamaRules } from '../../services/iqama-rules-service';
import type { PrayerName } from '../../types/index';
import type {
  IqamaCatalog,
  IqamaPreviewResponse,
  IqamaRulesConfig,
  PrayerRule,
  RuleSet,
} from '../../types/iqama-rules';

interface WizardRulesStepProps {
  config: IqamaRulesConfig;
  catalog: IqamaCatalog;
  masjidName: string;
  onRefresh: () => void;
  onComplete: () => void;
}

type PresetId = 'standard' | 'plus15' | 'custom';

function offsetPreset(minutes: number): RuleSet {
  const rule = (): PrayerRule => ({ base: { type: 'OFFSET', minutes } });
  return {
    fajr: rule(),
    dhuhr: rule(),
    asr: rule(),
    maghrib: rule(),
    isha: rule(),
  };
}

function standardPreset(): RuleSet {
  return {
    fajr: { base: { type: 'OFFSET', minutes: 20 } },
    dhuhr: { base: { type: 'OFFSET', minutes: 15 } },
    asr: { base: { type: 'OFFSET', minutes: 15 } },
    maghrib: { base: { type: 'OFFSET', minutes: 5 } },
    isha: { base: { type: 'OFFSET', minutes: 15 } },
  };
}

export function WizardRulesStep({
  config,
  catalog,
  masjidName,
  onRefresh,
  onComplete,
}: WizardRulesStepProps) {
  const { t, i18n } = useTranslation();
  const [selectedPreset, setSelectedPreset] = useState<PresetId>(
    config.latest?.rules ? 'custom' : 'standard',
  );
  const [rules, setRules] = useState<RuleSet>(() => config.latest?.rules ?? standardPreset());
  const [expandedPrayer, setExpandedPrayer] = useState<PrayerName | null>('fajr');
  const [preview, setPreview] = useState<IqamaPreviewResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const effectiveFrom = config.defaultEffectiveFrom || config.today;

  const allValid = useMemo(
    () =>
      catalog.prayers.every(
        ({ name }) =>
          Object.keys(
            validateRule(rules[name] as unknown as Record<string, unknown>, name, catalog),
          ).length === 0,
      ),
    [rules, catalog],
  );

  // Debounced live preview for today's Azan -> Iqama times
  useEffect(() => {
    if (!allValid) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      previewIqamaRules(rules, effectiveFrom)
        .then((res) => {
          if (!cancelled) setPreview(res);
        })
        .catch(() => {
          // Non-blocking: preview will still run on save
        });
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [rules, effectiveFrom, allValid]);

  async function handleSaveAndContinue() {
    if (!allValid) return;
    setSaving(true);
    setError('');
    try {
      const cleanedRules: RuleSet = {
        fajr: pruneEmpty(rules.fajr),
        dhuhr: pruneEmpty(rules.dhuhr),
        asr: pruneEmpty(rules.asr),
        maghrib: pruneEmpty(rules.maghrib),
        isha: pruneEmpty(rules.isha),
      };
      const previewRes = await previewIqamaRules(cleanedRules, effectiveFrom);
      await saveIqamaRules(
        cleanedRules,
        effectiveFrom,
        previewRes.previewId,
        config.currentRevision,
        { reason: 'Initial setup wizard' },
      );
      onRefresh();
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('rules.errors.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  const todayPreview = preview?.days[0]?.prayers;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t('setupWizard.rulesTitle')}</h2>
        <p className="mt-1 text-sm text-gray-600">
          {t('setupWizard.rulesSubtitle', { masjid: masjidName })}
        </p>
      </div>

      <section className="space-y-3" aria-labelledby="wizard-presets-title">
        <h3 id="wizard-presets-title" className="text-sm font-semibold text-gray-900">
          {t('setupWizard.presetsTitle')}
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              {
                id: 'standard',
                title: t('setupWizard.presetStandardTitle'),
                body: t('setupWizard.presetStandardBody'),
              },
              {
                id: 'plus15',
                title: t('setupWizard.presetPlus15Title'),
                body: t('setupWizard.presetPlus15Body'),
              },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={selectedPreset === preset.id}
              onClick={() => {
                setSelectedPreset(preset.id);
                setRules(preset.id === 'standard' ? standardPreset() : offsetPreset(15));
                setPreview(null);
              }}
              className={[
                'min-h-[88px] rounded-xl border p-4 text-start transition-colors duration-150 motion-reduce:transition-none',
                selectedPreset === preset.id
                  ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50',
              ].join(' ')}
            >
              <span className="block text-sm font-semibold text-gray-900">{preset.title}</span>
              <span className="mt-1 block text-xs leading-5 text-gray-600">{preset.body}</span>
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="space-y-6">
        {todayPreview && (
          <div className="grid grid-cols-5 gap-2 rounded-xl border border-gray-200 bg-white p-3 text-center">
            {catalog.prayers.map(({ name }) => {
              const dayTimes = todayPreview[name];
              return (
                <div key={name} className="min-w-0">
                  <p className="truncate text-xs font-medium text-gray-500">
                    {t(`prayers.${name}`)}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900" dir="ltr">
                    {dayTimes ? formatTime12(dayTimes.proposed.iqama) : '—'}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <details className="rounded-2xl border border-gray-200 bg-white">
          <summary className="min-h-[52px] cursor-pointer px-5 py-4 text-sm font-semibold text-gray-900">
            {t('setupWizard.advancedOptions')}
          </summary>
          <div className="mt-3 divide-y divide-gray-200 border-t border-gray-100">
            {catalog.prayers.map(({ name }) => {
              const rule = rules[name];
              const ruleObj = rule as unknown as Record<string, unknown>;
              const isExpanded = expandedPrayer === name;
              const errors = validateRule(ruleObj, name, catalog);
              const baseType = catalog.baseTypes.find((b) => b.type === rule.base.type);
              const baseValues: Record<string, unknown> = {
                ...(rule.base as unknown as Record<string, unknown>),
              };
              delete baseValues['type'];
              const modifiers = catalog.modifiers.filter((m) => modifierAllowedFor(m, name));
              const dayTimes = todayPreview?.[name];

              return (
                <div key={name} className="p-4 sm:p-5">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedPrayer(isExpanded ? null : name)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-4 text-start"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{t(`prayers.${name}`)}</p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {Object.keys(errors).length === 0
                          ? describeRule(pruneEmpty(rule))
                          : t('ruleEditor.fillRed')}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {dayTimes && (
                        <span
                          className="text-sm font-semibold tabular-nums text-gray-900"
                          dir="ltr"
                        >
                          {formatTime12(dayTimes.proposed.iqama)}
                        </span>
                      )}
                      <span className="text-xs font-medium text-brand-600">
                        {isExpanded ? t('setupWizard.hide') : t('setupWizard.edit')}
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                      <div>
                        <label
                          htmlFor={`wizard-rule-type-${name}`}
                          className="block text-sm font-medium text-gray-700"
                        >
                          {t('ruleEditor.ruleType')}
                        </label>
                        <select
                          id={`wizard-rule-type-${name}`}
                          value={baseType?.type ?? ''}
                          onChange={(e) => {
                            const bt = catalog.baseTypes.find((b) => b.type === e.target.value);
                            if (!bt) return;
                            setSelectedPreset('custom');
                            setRules((prev) => ({
                              ...prev,
                              [name]: {
                                ...prev[name],
                                base: { type: bt.type, ...emptyObject(bt.fields) },
                              } as PrayerRule,
                            }));
                          }}
                          className={`${inputCls} mt-1 bg-white`}
                        >
                          {catalog.baseTypes.map((b) => (
                            <option key={b.type} value={b.type}>
                              {translateCatalogIdentity(b.type, b.label, i18n.language)}
                            </option>
                          ))}
                        </select>
                      </div>

                      {baseType && (
                        <RuleFields
                          idPrefix={`wizard-${name}`}
                          path="base"
                          prayer={name}
                          errors={errors}
                          fields={baseType.fields}
                          value={baseValues}
                          onChange={(v) => {
                            setSelectedPreset('custom');
                            setRules((prev) => ({
                              ...prev,
                              [name]: {
                                ...prev[name],
                                base: { type: baseType.type, ...v },
                              } as PrayerRule,
                            }));
                          }}
                        />
                      )}

                      {modifiers.length > 0 && (
                        <details className="rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3">
                          <summary className="cursor-pointer select-none text-xs font-semibold text-gray-700">
                            {t('setupWizard.moreOptions')}
                          </summary>
                          <div className="mt-3 space-y-3">
                            {modifiers.map((m) => {
                              const on =
                                m.kind === 'bool'
                                  ? ruleObj[m.name] === true
                                  : ruleObj[m.name] !== undefined;
                              return (
                                <div key={m.name}>
                                  <label className="flex min-h-[44px] items-center gap-3 text-sm font-medium text-gray-800">
                                    <input
                                      type="checkbox"
                                      checked={on}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setSelectedPreset('custom');
                                        setRules((prev) => {
                                          const nextRule = { ...prev[name] } as Record<
                                            string,
                                            unknown
                                          >;
                                          if (!checked) delete nextRule[m.name];
                                          else
                                            nextRule[m.name] =
                                              m.kind === 'bool' ? true : emptyValue(m);
                                          return {
                                            ...prev,
                                            [name]: nextRule as unknown as PrayerRule,
                                          };
                                        });
                                      }}
                                      className="h-5 w-5 rounded border-gray-300 text-brand-600"
                                    />
                                    {translateCatalogIdentity(m.name, m.label, i18n.language)}
                                  </label>
                                  {on && m.kind === 'object' && (
                                    <div className="ps-8">
                                      <RuleFields
                                        idPrefix={`wizard-${name}`}
                                        path={m.name}
                                        prayer={name}
                                        errors={errors}
                                        fields={m.fields ?? []}
                                        value={ruleObj[m.name] as Record<string, unknown>}
                                        onChange={(v) =>
                                          setRules((prev) => ({
                                            ...prev,
                                            [name]: { ...prev[name], [m.name]: v },
                                          }))
                                        }
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </details>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </details>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={saving || !allValid}
            onClick={() => void handleSaveAndContinue()}
            className="min-h-[44px] w-full rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600 disabled:opacity-50 sm:w-auto"
          >
            {saving ? t('common.saving') : t('setupWizard.saveAndPreview')}
          </button>
        </div>
      </div>
    </div>
  );
}
