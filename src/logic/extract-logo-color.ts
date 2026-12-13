import { DEFAULT_THEME_COLOR } from './masjid-theme';

function toHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Extracts a single primary brand hex color from RGBA pixel data.
 * Ignores transparent, near-white, and near-black pixels, and weights
 * quantized buckets by saturation so brand colors win over neutral backgrounds.
 */
export function extractDominantHexFromPixels(data: Uint8ClampedArray): string {
  const buckets = new Map<string, { rSum: number; gSum: number; bSum: number; weight: number }>();

  for (let i = 0; i + 3 < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const a = data[i + 3] ?? 0;

    if (a < 128) continue;
    if (r > 235 && g > 235 && b > 235) continue;
    if (r < 25 && g < 25 && b < 25) continue;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const weight = 1 + sat * 4;

    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r * weight;
      existing.gSum += g * weight;
      existing.bSum += b * weight;
      existing.weight += weight;
    } else {
      buckets.set(key, { rSum: r * weight, gSum: g * weight, bSum: b * weight, weight });
    }
  }

  let best: { rSum: number; gSum: number; bSum: number; weight: number } | null = null;
  for (const bucket of buckets.values()) {
    if (!best || bucket.weight > best.weight) {
      best = bucket;
    }
  }

  if (!best || best.weight === 0) {
    return DEFAULT_THEME_COLOR;
  }

  let r = best.rSum / best.weight;
  let g = best.gSum / best.weight;
  let b = best.bSum / best.weight;

  // Clamp extreme lightness so white text on primary buttons remains legible.
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (luminance > 0.72) {
    const factor = 0.72 / luminance;
    r *= factor;
    g *= factor;
    b *= factor;
  } else if (luminance < 0.18 && luminance > 0) {
    const factor = 0.18 / luminance;
    r = Math.min(255, r * factor);
    g = Math.min(255, g * factor);
    b = Math.min(255, b * factor);
  }

  return rgbToHex(r, g, b).toLowerCase();
}

export async function extractPrimaryColorFromFile(file: File): Promise<string> {
  if (typeof document === 'undefined') return DEFAULT_THEME_COLOR;

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return DEFAULT_THEME_COLOR;

  try {
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      try {
        ctx.drawImage(bitmap, 0, 0, size, size);
      } finally {
        bitmap.close();
      }
    } else {
      const url = URL.createObjectURL(file);
      try {
        await new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, size, size);
            resolve();
          };
          img.onerror = () => reject(new Error('Image load failed'));
          img.src = url;
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    const imageData = ctx.getImageData(0, 0, size, size);
    return extractDominantHexFromPixels(imageData.data);
  } catch {
    return DEFAULT_THEME_COLOR;
  }
}
