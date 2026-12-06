import type { CSSProperties } from 'react';

export const DEFAULT_THEME_COLOR = '#465fff';

export interface ThemePreset {
  name: string;
  hex: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  { name: 'Indigo', hex: '#465fff' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Ocean', hex: '#0284c7' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Rose', hex: '#e11d48' },
  { name: 'Slate', hex: '#334155' },
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function isValidHexColor(value: string | null | undefined): value is string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim());
}

export function normalizeThemeColor(value: string | null | undefined): string {
  return isValidHexColor(value) ? value.trim().toLowerCase() : DEFAULT_THEME_COLOR;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)].map((channel) => channel.toString(16).padStart(2, '0')).join('')
  );
}

/** Mixes `color` toward `target` by `weight` (0 = original, 1 = target). */
function mix(
  color: [number, number, number],
  target: [number, number, number],
  weight: number,
): string {
  return rgbToHex(
    color[0] + (target[0] - color[0]) * weight,
    color[1] + (target[1] - color[1]) * weight,
    color[2] + (target[2] - color[2]) * weight,
  );
}

/**
 * Generates CSS custom properties (`--color-brand-25` through `--color-brand-950`)
 * from a masjid's hex theme color so Tailwind v4 `brand-*` utilities adapt live.
 */
export function buildBrandThemeVars(themeColor: string | null | undefined): CSSProperties {
  const hex = normalizeThemeColor(themeColor);
  const base = hexToRgb(hex);
  const white: [number, number, number] = [255, 255, 255];
  const black: [number, number, number] = [0, 0, 0];

  return {
    '--color-brand-25': mix(base, white, 0.95),
    '--color-brand-50': mix(base, white, 0.9),
    '--color-brand-100': mix(base, white, 0.8),
    '--color-brand-200': mix(base, white, 0.65),
    '--color-brand-300': mix(base, white, 0.45),
    '--color-brand-400': mix(base, white, 0.22),
    '--color-brand-500': hex,
    '--color-brand-600': mix(base, black, 0.14),
    '--color-brand-700': mix(base, black, 0.28),
    '--color-brand-800': mix(base, black, 0.42),
    '--color-brand-900': mix(base, black, 0.56),
    '--color-brand-950': mix(base, black, 0.72),
  } as CSSProperties;
}
