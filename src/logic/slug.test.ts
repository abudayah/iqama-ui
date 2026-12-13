import { describe, it, expect } from 'vitest';
import { slugifyMasjidName } from './slug';

describe('slugifyMasjidName', () => {
  it('converts masjid names into lowercase URL slugs', () => {
    expect(slugifyMasjidName('Masjid al-Hidayah')).toBe('masjid-al-hidayah');
    expect(slugifyMasjidName('Masjid Al-Noor & Community Centre')).toBe(
      'masjid-al-noor-community-centre',
    );
  });

  it('strips diacritics and trims leading/trailing hyphens', () => {
    expect(slugifyMasjidName('  ---Masjid Élan---  ')).toBe('masjid-elan');
  });
});
