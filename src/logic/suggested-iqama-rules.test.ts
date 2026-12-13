import { describe, it, expect } from 'vitest';
import { needsMasjidSetupWizard, SUGGESTED_IQAMA_RULES } from './suggested-iqama-rules';
import type { IqamaRulesConfig } from '../types/iqama-rules';

describe('suggested-iqama-rules', () => {
  it('provides suggested rules for all 5 daily prayers', () => {
    expect(Object.keys(SUGGESTED_IQAMA_RULES)).toEqual(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
    expect(SUGGESTED_IQAMA_RULES.fajr.base.type).toBe('OFFSET');
    expect(SUGGESTED_IQAMA_RULES.dhuhr.base.type).toBe('FIXED_TIME');
  });

  it('detects when a masjid needs the setup wizard', () => {
    const emptyConfig: IqamaRulesConfig = {
      currentRevision: 0,
      today: '2026-01-01',
      timezone: 'America/Vancouver',
      defaultEffectiveFrom: '2026-01-01',
      effective: null,
      latest: null,
      upcoming: [],
      versions: [],
    };
    expect(needsMasjidSetupWizard(null)).toBe(false);
    expect(needsMasjidSetupWizard(emptyConfig)).toBe(true);
    expect(
      needsMasjidSetupWizard({
        ...emptyConfig,
        versions: [
          {
            id: 1,
            effectiveFrom: '2026-01-01',
            settings: '{}',
            createdBy: 'admin',
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      }),
    ).toBe(false);
    expect(
      needsMasjidSetupWizard({
        ...emptyConfig,
        versions: [
          {
            id: 1,
            effectiveFrom: '2026-01-01',
            settings: '{}',
            createdBy: 'system',
            reason: 'Initial rules (same as the legacy rules)',
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      }),
    ).toBe(true);
    expect(
      needsMasjidSetupWizard({
        ...emptyConfig,
        versions: [
          {
            id: 1,
            effectiveFrom: '2026-01-01',
            settings: '{}',
            createdBy: 'imam@masjid.ca',
            reason: 'Initial setup wizard',
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      }),
    ).toBe(false);
    expect(
      needsMasjidSetupWizard({
        ...emptyConfig,
        versions: [
          {
            id: 1,
            effectiveFrom: '2026-11-13',
            settings: '{}',
            createdBy: 'onboarding:42',
            reason: 'Initial self-service masjid defaults',
            createdAt: '2026-12-13T00:00:00Z',
          },
        ],
      }),
    ).toBe(true);
    expect(
      needsMasjidSetupWizard({
        ...emptyConfig,
        versions: [
          {
            id: 1,
            effectiveFrom: '2026-11-13',
            settings: '{}',
            createdBy: 'platform:1',
            reason: 'Initial partner masjid defaults',
            createdAt: '2026-12-13T00:00:00Z',
          },
        ],
      }),
    ).toBe(true);
  });
});
