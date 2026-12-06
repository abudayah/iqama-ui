import type { PlatformMasjid } from '../services/platform-service';

export const DEFAULT_ADMIN_MASJID_SLUG = 'masjid-al-hidayah';

/** Resolve the initial workspace without silently choosing the first tenant. */
export function resolveInitialAdminMasjidId(
  masjids: PlatformMasjid[],
  savedMasjidSlug: string | null,
  currentMasjidId: number | null = null,
): number | null {
  const savedMasjid = savedMasjidSlug
    ? masjids.find((masjid) => masjid.slug === savedMasjidSlug)
    : undefined;
  if (savedMasjid) return savedMasjid.id;

  const currentMasjid = masjids.find((masjid) => masjid.id === currentMasjidId);
  if (currentMasjid) return currentMasjid.id;

  const defaultMasjid = masjids.find((masjid) => masjid.slug === DEFAULT_ADMIN_MASJID_SLUG);
  return defaultMasjid?.id ?? masjids[0]?.id ?? null;
}
