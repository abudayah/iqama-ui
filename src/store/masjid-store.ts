import { CONFIG_KEYS } from '../types/index';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidMasjidSlug(value: string | null | undefined): value is string {
  return typeof value === 'string' && SLUG_RE.test(value.trim());
}

export function getSavedMasjidSlug(): string | null {
  try {
    const raw = localStorage.getItem(CONFIG_KEYS.SELECTED_MASJID_SLUG);
    if (!raw) return null;
    const trimmed = raw.trim().toLowerCase();
    return isValidMasjidSlug(trimmed) ? trimmed : null;
  } catch {
    return null;
  }
}

export function setSavedMasjidSlug(slug: string): void {
  const normalized = slug.trim().toLowerCase();
  if (!isValidMasjidSlug(normalized)) return;
  try {
    localStorage.setItem(CONFIG_KEYS.SELECTED_MASJID_SLUG, normalized);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearSavedMasjidSlug(): void {
  try {
    localStorage.removeItem(CONFIG_KEYS.SELECTED_MASJID_SLUG);
  } catch {
    // Ignore storage errors
  }
}
