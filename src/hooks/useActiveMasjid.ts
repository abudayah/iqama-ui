import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PublicMasjid } from '../types/index';
import {
  clearSavedMasjidSlug,
  getSavedMasjidSlug,
  setSavedMasjidSlug,
} from '../store/masjid-store';
import { useMasjids } from './useMasjids';

const ENV_DEFAULT_SLUG = (import.meta.env['VITE_DEFAULT_MASJID_SLUG'] as string | undefined)
  ?.trim()
  .toLowerCase();

export interface UseActiveMasjidOptions {
  /** When true (public viewer), `/` falls back to the user's saved default in localStorage.
   *  When false (widget), `/` always displays the platform default masjid. */
  useSavedDefault?: boolean;
}

export interface ActiveMasjidState {
  masjids: PublicMasjid[];
  masjidsLoading: boolean;
  masjidsError: Error | null;
  refetchMasjids: () => Promise<void>;
  defaultMasjid: PublicMasjid | null;
  activeMasjid: PublicMasjid | null;
  /** Slug to pass to `/api/v1/schedule?masjid=...` (undefined means engine default). */
  effectiveSlug: string | undefined;
  /** True when an explicit route slug was provided and does not match any active masjid. */
  notFound: boolean;
  /** Saves masjid as default in localStorage and navigates to its URL. */
  selectMasjid: (masjid: PublicMasjid) => void;
  /** Navigates back to the default masjid without overwriting unrelated state. */
  goToDefault: () => void;
}

function findDefaultMasjid(masjids: PublicMasjid[]): PublicMasjid | null {
  if (masjids.length === 0) return null;
  const marked = masjids.find((m) => m.isDefault);
  if (marked) return marked;
  if (ENV_DEFAULT_SLUG) {
    const byEnv = masjids.find((m) => m.slug.toLowerCase() === ENV_DEFAULT_SLUG);
    if (byEnv) return byEnv;
  }
  return masjids[0] ?? null;
}

export function useActiveMasjid(
  routeSlug?: string,
  options: UseActiveMasjidOptions = {},
): ActiveMasjidState {
  const { useSavedDefault = true } = options;
  const navigate = useNavigate();
  const {
    masjids,
    loading: masjidsLoading,
    error: masjidsError,
    refetch: refetchMasjids,
  } = useMasjids();

  const normalizedRouteSlug = routeSlug?.trim().toLowerCase() || undefined;
  const [savedSlug, setSavedSlug] = useState<string | null>(() =>
    useSavedDefault ? getSavedMasjidSlug() : null,
  );

  // Keep savedSlug in sync if another tab updates localStorage
  useEffect(() => {
    if (!useSavedDefault) return;
    const onStorage = () => setSavedSlug(getSavedMasjidSlug());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [useSavedDefault]);

  const defaultMasjid = useMemo(() => findDefaultMasjid(masjids), [masjids]);

  // If the saved default slug is no longer in the active directory, clear it and fall back.
  useEffect(() => {
    if (!useSavedDefault || masjidsLoading || masjids.length === 0 || !savedSlug) return;
    const exists = masjids.some((m) => m.slug.toLowerCase() === savedSlug);
    if (!exists) {
      clearSavedMasjidSlug();
      setSavedSlug(null);
    }
  }, [useSavedDefault, masjidsLoading, masjids, savedSlug]);

  const targetSlug =
    normalizedRouteSlug ?? (useSavedDefault ? (savedSlug ?? undefined) : undefined);

  const activeMasjid = useMemo<PublicMasjid | null>(() => {
    if (masjids.length === 0) return null;
    if (targetSlug) {
      const matched = masjids.find((m) => m.slug.toLowerCase() === targetSlug);
      if (matched) return matched;
      // Explicit route slug not found -> return null so notFound state triggers
      if (normalizedRouteSlug) return null;
    }
    return defaultMasjid;
  }, [masjids, targetSlug, normalizedRouteSlug, defaultMasjid]);

  const notFound = Boolean(
    normalizedRouteSlug && !masjidsLoading && masjids.length > 0 && activeMasjid === null,
  );

  const effectiveSlug = useMemo<string | undefined>(() => {
    if (normalizedRouteSlug) {
      if (defaultMasjid && defaultMasjid.slug.toLowerCase() === normalizedRouteSlug) {
        return undefined;
      }
      return normalizedRouteSlug;
    }
    if (useSavedDefault && savedSlug) {
      if (defaultMasjid && defaultMasjid.slug.toLowerCase() === savedSlug) {
        return undefined;
      }
      return savedSlug;
    }
    return undefined;
  }, [normalizedRouteSlug, useSavedDefault, savedSlug, defaultMasjid]);

  const selectMasjid = useCallback(
    (masjid: PublicMasjid) => {
      const slug = masjid.slug.trim().toLowerCase();
      setSavedMasjidSlug(slug);
      setSavedSlug(slug);
      const isDefault =
        Boolean(masjid.isDefault) ||
        (defaultMasjid !== null && defaultMasjid.slug.toLowerCase() === slug);
      navigate(isDefault ? '/' : `/${slug}`);
    },
    [defaultMasjid, navigate],
  );

  const goToDefault = useCallback(() => {
    if (defaultMasjid) {
      const slug = defaultMasjid.slug.trim().toLowerCase();
      setSavedMasjidSlug(slug);
      setSavedSlug(slug);
    } else {
      clearSavedMasjidSlug();
      setSavedSlug(null);
    }
    navigate('/');
  }, [defaultMasjid, navigate]);

  return {
    masjids,
    masjidsLoading,
    masjidsError,
    refetchMasjids,
    defaultMasjid,
    activeMasjid,
    effectiveSlug,
    notFound,
    selectMasjid,
    goToDefault,
  };
}
