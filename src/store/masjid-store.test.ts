import { describe, it, expect, beforeEach } from 'vitest';
import { CONFIG_KEYS } from '../types/index';
import { clearSavedMasjidSlug, getSavedMasjidSlug, setSavedMasjidSlug } from './masjid-store';

describe('masjid-store', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when nothing is saved', () => {
    expect(getSavedMasjidSlug()).toBeNull();
  });

  it('saves and reads a normalized slug', () => {
    setSavedMasjidSlug('  Masjid-Al-Noor  ');
    expect(getSavedMasjidSlug()).toBe('masjid-al-noor');
    expect(localStorage.getItem(CONFIG_KEYS.SELECTED_MASJID_SLUG)).toBe('masjid-al-noor');
  });

  it('ignores invalid slugs', () => {
    setSavedMasjidSlug('../admin');
    expect(getSavedMasjidSlug()).toBeNull();
  });

  it('clears saved slug', () => {
    setSavedMasjidSlug('al-salaam');
    clearSavedMasjidSlug();
    expect(getSavedMasjidSlug()).toBeNull();
  });
});
