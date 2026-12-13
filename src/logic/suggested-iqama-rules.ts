import type { IqamaRulesConfig, RuleSet } from '../types/iqama-rules';

export const SUGGESTED_IQAMA_RULES: RuleSet = {
  fajr: {
    base: { type: 'OFFSET', minutes: 75 },
    limits: { minAfterAzan: 10, latestBeforeSunrise: 60 },
    rounding: { mode: 'CEIL', step: 5 },
    weeklyLock: true,
  },
  dhuhr: {
    base: { type: 'FIXED_TIME', time: '13:45' },
    weekdayAdjust: { FRI: -5 },
  },
  asr: {
    base: {
      type: 'SEASONAL',
      segments: [
        { start: { kind: 'FIRST_FRIDAY', month: 1 }, time: '16:00' },
        { start: { kind: 'DATE', month: 3, day: 15 }, time: '18:00' },
        { start: { kind: 'FIRST_FRIDAY', month: 9 }, time: '17:00' },
        { start: { kind: 'FIRST_FRIDAY', month: 10 }, time: '16:30' },
        { start: { kind: 'FIRST_FRIDAY', month: 11 }, time: '15:45' },
      ],
    },
  },
  maghrib: {
    base: { type: 'OFFSET', minutes: 5 },
    rounding: { mode: 'CEIL', step: 5 },
  },
  isha: {
    base: {
      type: 'SCALED_GAP',
      points: [
        { azan: '20:00', gapMinutes: 15 },
        { azan: '22:00', gapMinutes: 5 },
      ],
    },
    limits: { minAfterAzan: 3 },
    rounding: { mode: 'FLOOR', step: 5 },
    weeklyLock: true,
  },
};

export const SETUP_WIZARD_COMPLETED_PREFIX = 'iqama-setup-wizard-completed:';

export function isAutoSeededInitialVersion(config: IqamaRulesConfig): boolean {
  if (config.versions.length !== 1) return false;
  const v = config.versions[0];
  if (!v) return false;
  const reason = (v.reason ?? '').trim();
  if (/wizard/i.test(reason)) return false;
  const createdBySystem = /^(system|seed|migration|platform|onboarding|legacy)(:\S+)?$/i.test(
    v.createdBy.trim(),
  );
  const initialSeedReason =
    /^(initial(\s+(rules|self-service|partner))?|seed|default|legacy)/i.test(reason);
  return createdBySystem || initialSeedReason;
}

export function needsMasjidSetupWizard(config: IqamaRulesConfig | null): boolean {
  if (config === null) return false;
  if (config.latest === null && config.versions.length === 0) return true;
  return isAutoSeededInitialVersion(config);
}

export function isSetupWizardCompleted(masjidId: number | null): boolean {
  if (masjidId === null) return false;
  try {
    return localStorage.getItem(`${SETUP_WIZARD_COMPLETED_PREFIX}${masjidId}`) === '1';
  } catch {
    return false;
  }
}

export function markSetupWizardCompleted(masjidId: number | null): void {
  if (masjidId === null) return;
  try {
    localStorage.setItem(`${SETUP_WIZARD_COMPLETED_PREFIX}${masjidId}`, '1');
  } catch {
    // ignore storage errors
  }
}
