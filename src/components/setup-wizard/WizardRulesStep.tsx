import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CopyButton } from '../CopyButton';
import { RuleFields } from '../iqama-rules/RuleFields';
import { inputCls } from '../iqama-rules/styles';
import { formatTime12 } from '../../i18n/format-time';
import { translateCatalogIdentity } from '../../i18n/rule-catalog';
import { describeRule } from '../../logic/iqama-rules';
import { emptyObject, emptyValue, pruneEmpty } from '../../logic/rule-defaults';
import { modifierAllowedFor, validateRule } from '../../logic/rule-validator';
import { SUGGESTED_IQAMA_RULES } from '../../logic/suggested-iqama-rules';
import { previewIqamaRules, saveIqamaRules } from '../../services/iqama-rules-service';
import { fetchPartnerMcpSetup, type PartnerMcpSetupInfo } from '../../services/mcp-service';
import { getConfig } from '../../store/config-store';
import type { PrayerName } from '../../types/index';
import type {
  IqamaCatalog,
  IqamaPreviewResponse,
  IqamaRulesConfig,
  PrayerRule,
  RuleSet,
} from '../../types/iqama-rules';

type SetupMode = 'visual' | 'mcp';

interface WizardRulesStepProps {
  config: IqamaRulesConfig;
  catalog: IqamaCatalog;
  masjidName: string;
  onRefresh: () => void;
  onComplete: () => void;
}

const MCP_RULE_EXAMPLES = [
  {
    titleKey: 'setupWizard.mcpExampleFajrTitle',
    prompt:
      'Set Fajr iqama to 60 minutes after Azan, rounded up to the nearest 5 minutes, with a minimum 15-minute gap and weekly lock.',
  },
  {
    titleKey: 'setupWizard.mcpExampleDhuhrTitle',
    prompt: 'Set Dhuhr iqama to 1:30 PM fixed time, and 5 minutes earlier on Fridays.',
  },
  {
    titleKey: 'setupWizard.mcpExampleAsrTitle',
    prompt:
      'Set Asr iqama to 4:00 PM starting the first Friday of January, 6:00 PM on March 15, and 5:00 PM starting the first Friday of September.',
  },
  {
    titleKey: 'setupWizard.mcpExampleOverrideTitle',
    prompt: 'Override Maghrib iqama to 10 minutes after Azan for this Friday only.',
  },
] as const;

export function WizardRulesStep({
  config,
  catalog,
  masjidName,
  onRefresh,
  onComplete,
}: WizardRulesStepProps) {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState<SetupMode>('visual');
  const [rules, setRules] = useState<RuleSet>(() => config.latest?.rules ?? SUGGESTED_IQAMA_RULES);
  const [expandedPrayer, setExpandedPrayer] = useState<PrayerName | null>('fajr');
  const [preview, setPreview] = useState<IqamaPreviewResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // MCP mode state
  const [mcpInfo, setMcpInfo] = useState<PartnerMcpSetupInfo | null>(null);
  const [mcpLoading, setMcpLoading] = useState(false);
  const [checkingRules, setCheckingRules] = useState(false);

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
    if (mode !== 'visual' || !allValid) return;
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
  }, [mode, rules, effectiveFrom, allValid]);

  useEffect(() => {
    if (mode !== 'mcp' || mcpInfo) return;
    setMcpLoading(true);
    fetchPartnerMcpSetup()
      .then(setMcpInfo)
      .catch(() => undefined)
      .finally(() => setMcpLoading(false));
  }, [mode, mcpInfo]);

  const apiOrigin = useMemo(() => {
    const raw = getConfig().baseUrl || window.location.origin;
    return raw.replace(/\/+$/, '');
  }, []);

  const connectorUrl = mcpInfo
    ? mcpInfo.setupGuides.connectorUrl.split('<API_BASE_URL>').join(apiOrigin)
    : '';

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

  function handleCheckMcpRules() {
    setCheckingRules(true);
    onRefresh();
    window.setTimeout(() => setCheckingRules(false), 600);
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

      {/* Connected segmented toggle: Visual setup vs Claude MCP */}
      <div
        role="tablist"
        aria-label={t('setupWizard.rulesModeAria')}
        className="grid grid-cols-2 rounded-xl border border-gray-200 bg-gray-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'visual'}
          onClick={() => setMode('visual')}
          className={[
            'min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors',
            mode === 'visual'
              ? 'bg-white text-gray-900 shadow-theme-xs'
              : 'text-gray-600 hover:text-gray-900',
          ].join(' ')}
        >
          {t('setupWizard.visualModeTab')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'mcp'}
          onClick={() => setMode('mcp')}
          className={[
            'min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors',
            mode === 'mcp'
              ? 'bg-white text-gray-900 shadow-theme-xs'
              : 'text-gray-600 hover:text-gray-900',
          ].join(' ')}
        >
          {t('setupWizard.mcpModeTab')}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {mode === 'visual' ? (
        <div className="space-y-6">
          <div className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white">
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
                          onChange={(v) =>
                            setRules((prev) => ({
                              ...prev,
                              [name]: {
                                ...prev[name],
                                base: { type: baseType.type, ...v },
                              } as PrayerRule,
                            }))
                          }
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
      ) : (
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {t('setupWizard.mcpRulesHeading')}
            </h3>
            <p className="mt-1 text-sm text-gray-600">{t('setupWizard.mcpRulesBody')}</p>
          </div>

          {mcpLoading ? (
            <p className="text-sm text-gray-500">{t('common.loading')}</p>
          ) : connectorUrl ? (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gray-700">{t('partnerMcp.connectorTitle')}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5">
                <code dir="ltr" className="break-all font-mono text-xs font-medium text-gray-900">
                  {connectorUrl}
                </code>
                <CopyButton value={connectorUrl} label={t('partnerMcp.copyConnectorAria')} />
              </div>
            </div>
          ) : null}

          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-900">{t('setupWizard.mcpExamplesTitle')}</p>
            <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              {MCP_RULE_EXAMPLES.map((ex) => (
                <li key={ex.titleKey} className="flex items-start justify-between gap-3 p-3.5">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-700">{t(ex.titleKey)}</p>
                    <p className="mt-1 text-sm text-gray-800">&ldquo;{ex.prompt}&rdquo;</p>
                  </div>
                  <CopyButton value={ex.prompt} label={t('setupWizard.copyPromptAria')} />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setMode('visual')}
              className="min-h-[44px] rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              {t('setupWizard.switchToVisual')}
            </button>
            <button
              type="button"
              onClick={handleCheckMcpRules}
              disabled={checkingRules}
              className="min-h-[44px] rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
            >
              {checkingRules ? t('common.loading') : t('setupWizard.checkSavedRules')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
