import { describe, expect, it } from 'vitest';
import type { PlatformMasjid } from '../services/platform-service';
import { resolveInitialAdminMasjidId } from './admin-masjid-selection';

const masjids: PlatformMasjid[] = [
  {
    id: 2,
    name: 'Masjid Al-Noor',
    slug: 'masjid-al-noor',
    latitude: 0,
    longitude: 0,
    timezone: 'UTC',
    isActive: true,
  },
  {
    id: 1,
    name: 'Masjid Al-Hidayah',
    slug: 'masjid-al-hidayah',
    latitude: 0,
    longitude: 0,
    timezone: 'UTC',
    isActive: true,
  },
];

describe('resolveInitialAdminMasjidId', () => {
  it('prefers a saved masjid when it is still available', () => {
    expect(resolveInitialAdminMasjidId(masjids, 'masjid-al-noor')).toBe(2);
  });

  it('defaults to Masjid Al-Hidayah when no selection is saved', () => {
    expect(resolveInitialAdminMasjidId(masjids, null)).toBe(1);
  });

  it('defaults to Masjid Al-Hidayah when the saved masjid is no longer available', () => {
    expect(resolveInitialAdminMasjidId(masjids, 'removed-masjid')).toBe(1);
  });

  it('uses the only available masjid if the default is not provisioned', () => {
    expect(resolveInitialAdminMasjidId([masjids[0]!], null)).toBe(2);
  });

  it('returns null when no masjids are available', () => {
    expect(resolveInitialAdminMasjidId([], null)).toBeNull();
  });
});
