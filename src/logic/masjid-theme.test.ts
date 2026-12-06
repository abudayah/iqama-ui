import { describe, expect, it } from 'vitest';
import {
  buildBrandThemeVars,
  DEFAULT_THEME_COLOR,
  isValidHexColor,
  normalizeThemeColor,
} from './masjid-theme';

describe('masjid-theme', () => {
  it('validates 6-digit hex colors', () => {
    expect(isValidHexColor('#059669')).toBe(true);
    expect(isValidHexColor('#ABCDEF')).toBe(true);
    expect(isValidHexColor('#fff')).toBe(false);
    expect(isValidHexColor('059669')).toBe(false);
    expect(isValidHexColor(null)).toBe(false);
    expect(isValidHexColor(undefined)).toBe(false);
  });

  it('normalizes valid hex colors and falls back to default', () => {
    expect(normalizeThemeColor(' #059669 ')).toBe('#059669');
    expect(normalizeThemeColor('#ABCDEF')).toBe('#abcdef');
    expect(normalizeThemeColor(null)).toBe(DEFAULT_THEME_COLOR);
    expect(normalizeThemeColor('not-a-color')).toBe(DEFAULT_THEME_COLOR);
  });

  it('builds a full Tailwind v4 brand CSS variable scale', () => {
    const vars = buildBrandThemeVars('#059669') as Record<string, string>;
    expect(vars['--color-brand-500']).toBe('#059669');
    expect(vars['--color-brand-50']).toMatch(/^#[0-9a-f]{6}$/);
    expect(vars['--color-brand-600']).toMatch(/^#[0-9a-f]{6}$/);
    expect(vars['--color-brand-950']).toMatch(/^#[0-9a-f]{6}$/);
    expect(vars['--color-brand-50']).not.toBe(vars['--color-brand-500']);
    expect(vars['--color-brand-600']).not.toBe(vars['--color-brand-500']);
  });
});
