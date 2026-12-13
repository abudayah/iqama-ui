import { describe, it, expect } from 'vitest';
import { extractDominantHexFromPixels } from './extract-logo-color';
import { DEFAULT_THEME_COLOR } from './masjid-theme';

function makePixels(colors: Array<[number, number, number, number]>): Uint8ClampedArray {
  const arr = new Uint8ClampedArray(colors.length * 4);
  colors.forEach(([r, g, b, a], idx) => {
    arr[idx * 4] = r;
    arr[idx * 4 + 1] = g;
    arr[idx * 4 + 2] = b;
    arr[idx * 4 + 3] = a;
  });
  return arr;
}

describe('extractDominantHexFromPixels', () => {
  it('returns the dominant brand color ignoring transparent and white background pixels', () => {
    const pixels = makePixels([
      [255, 255, 255, 255],
      [255, 255, 255, 255],
      [0, 0, 0, 0],
      [5, 150, 105, 255],
      [5, 150, 105, 255],
    ]);
    expect(extractDominantHexFromPixels(pixels)).toBe('#059669');
  });

  it('prefers saturated brand colors over neutral gray', () => {
    const pixels = makePixels([
      [120, 120, 120, 255],
      [120, 120, 120, 255],
      [13, 148, 136, 255],
    ]);
    expect(extractDominantHexFromPixels(pixels)).toBe('#0d9488');
  });

  it('falls back to DEFAULT_THEME_COLOR when all pixels are transparent or white', () => {
    const pixels = makePixels([
      [255, 255, 255, 255],
      [250, 250, 250, 255],
      [0, 0, 0, 0],
    ]);
    expect(extractDominantHexFromPixels(pixels)).toBe(DEFAULT_THEME_COLOR);
  });
});
