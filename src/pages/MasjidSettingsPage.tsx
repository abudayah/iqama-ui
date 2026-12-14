import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../components/AdminAuthGate';
import { MasjidLogoUploader } from '../components/MasjidLogoUploader';
import { MasjidLinksCard } from '../components/MasjidLinksCard';
import { MasjidPlaceSearch } from '../components/MasjidPlaceSearch';
import { hasPermission } from '../logic/permissions';
import { useAddressGeocode } from '../hooks/useAddressGeocode';
import { DEFAULT_THEME_COLOR, normalizeThemeColor, THEME_PRESETS } from '../logic/masjid-theme';
import { normalizeWebsiteUrl } from '../logic/website-url';
import type { PlaceDetails } from '../services/places-service';
import {
  fetchMasjidProfile,
  saveMasjidProfile,
  type MasjidProfile,
} from '../services/platform-service';

const INPUT_CLASS =
  'mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 min-h-[44px]';

export function MasjidSettingsPage() {
  const { t } = useTranslation();
  const { activeMasjidId, principal } = useAdminAuth();
  const canEditProfile = hasPermission(principal, 'masjid:profile:write');
  const [profile, setProfile] = useState<MasjidProfile | null>(null);
  const [draft, setDraft] = useState({
    name: '',
    address: '',
    websiteUrl: '',
    latitude: '',
    longitude: '',
    themeColor: DEFAULT_THEME_COLOR,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [addressDirty, setAddressDirty] = useState(false);

  const handleGeocodeResolve = useCallback(
    ({ latitude, longitude }: { latitude: number; longitude: number }) => {
      setDraft((prev) => ({
        ...prev,
        latitude: String(latitude),
        longitude: String(longitude),
      }));
    },
    [],
  );

  const handlePlaceSelect = useCallback((details: PlaceDetails) => {
    setAddressDirty(false);
    setDraft((prev) => ({
      ...prev,
      name: prev.name.trim() ? prev.name : details.name,
      address: details.address,
      latitude: String(details.latitude),
      longitude: String(details.longitude),
      ...(details.websiteUrl ? { websiteUrl: details.websiteUrl } : {}),
    }));
  }, []);

  const {
    lookingUp,
    matchedName,
    lookupError,
    lookupNow,
    reset: resetGeocode,
  } = useAddressGeocode({
    address: draft.address,
    dirty: addressDirty,
    onResolve: handleGeocodeResolve,
  });

  useEffect(() => {
    setLoading(true);
    setError('');
    setSuccess(false);
    setAddressDirty(false);
    resetGeocode();
    fetchMasjidProfile()
      .then((value) => {
        setProfile(value);
        setDraft({
          name: value.name,
          address: value.address ?? '',
          websiteUrl: value.websiteUrl ?? '',
          latitude: String(value.latitude),
          longitude: String(value.longitude),
          themeColor: normalizeThemeColor(value.themeColor),
        });
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : t('masjidSettings.loadFailed')),
      )
      .finally(() => setLoading(false));
  }, [activeMasjidId, resetGeocode]);

  // Clear any unsaved live theme preview when leaving Masjid Settings
  useEffect(
    () => () => {
      window.dispatchEvent(
        new CustomEvent<string | null>('masjid-theme-preview', { detail: null }),
      );
    },
    [],
  );

  function selectThemeColor(hex: string) {
    const normalized = normalizeThemeColor(hex);
    setDraft((prev) => ({ ...prev, themeColor: normalized }));
    window.dispatchEvent(
      new CustomEvent<string | null>('masjid-theme-preview', { detail: normalized }),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    const normalizedWebsite = normalizeWebsiteUrl(draft.websiteUrl);
    if (!normalizedWebsite.valid) {
      setError(t('masjidSettings.websiteInvalid'));
      return;
    }

    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      const updated = await saveMasjidProfile({
        name: draft.name.trim(),
        ...(draft.address.trim() ? { address: draft.address.trim() } : {}),
        websiteUrl: normalizedWebsite.value || null,
        latitude: Number(draft.latitude),
        longitude: Number(draft.longitude),
        timezone: profile.timezone,
        themeColor: normalizeThemeColor(draft.themeColor),
      });
      setProfile(updated);
      window.dispatchEvent(
        new CustomEvent<MasjidProfile>('masjid-profile-updated', { detail: updated }),
      );
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('masjidSettings.saveFailed'));
    } finally {
      setSaving(false);
    }
  }

  const isDirty =
    Boolean(profile) &&
    (draft.name !== profile!.name ||
      draft.address !== (profile!.address ?? '') ||
      draft.websiteUrl !== (profile!.websiteUrl ?? '') ||
      draft.latitude !== String(profile!.latitude) ||
      draft.longitude !== String(profile!.longitude) ||
      normalizeThemeColor(draft.themeColor) !== normalizeThemeColor(profile!.themeColor));

  useEffect(() => {
    if (!isDirty) return;
    const warnBeforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeave);
    return () => window.removeEventListener('beforeunload', warnBeforeLeave);
  }, [isDirty]);

  function discardChanges() {
    if (!profile) return;
    setDraft({
      name: profile.name,
      address: profile.address ?? '',
      websiteUrl: profile.websiteUrl ?? '',
      latitude: String(profile.latitude),
      longitude: String(profile.longitude),
      themeColor: normalizeThemeColor(profile.themeColor),
    });
    setAddressDirty(false);
    resetGeocode();
    window.dispatchEvent(new CustomEvent<string | null>('masjid-theme-preview', { detail: null }));
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4" role="status">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />
        <div className="h-80 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        <span className="sr-only">{t('masjidSettings.loadingAria')}</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        className="max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700"
        role="alert"
      >
        {error || t('masjidSettings.unavailable')}
      </div>
    );
  }

  return (
    <section className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          {t('masjidSettings.title')}
        </h1>
        <p className="mt-1 text-sm text-gray-500">{t('masjidSettings.subtitle')}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {t('masjidSettings.savedNotice')}
        </div>
      )}

      {canEditProfile && (
        <MasjidLogoUploader
          logoUrl={profile.logoUrl}
          masjidName={profile.name}
          status={profile.status}
          onChange={(logoUrl, logoUpdatedAt) => {
            const updated: MasjidProfile = {
              ...profile,
              logoUrl,
              ...(logoUpdatedAt !== undefined ? { logoUpdatedAt } : {}),
            };
            setProfile(updated);
            window.dispatchEvent(
              new CustomEvent<MasjidProfile>('masjid-profile-updated', { detail: updated }),
            );
          }}
        />
      )}

      <MasjidLinksCard slug={profile.slug} masjidName={profile.name} status={profile.status} />

      <form onSubmit={submit} className="rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-gray-900">
            {t('masjidSettings.profileHeading')}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">{t('masjidSettings.profileSubtitle')}</p>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {canEditProfile && (
            <div className="border-b border-gray-100 pb-4">
              <MasjidPlaceSearch id="masjid-settings-place-search" onSelect={handlePlaceSelect} />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('masjidSettings.nameLabel')}
              <input
                required
                minLength={2}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className={INPUT_CLASS}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              {t('masjidSettings.slugLabel')}
              <input
                readOnly
                value={profile.slug}
                className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 font-mono text-sm text-gray-500"
              />
            </label>
          </div>

          <div>
            <label htmlFor="masjid-address" className="block text-sm font-medium text-gray-700">
              {t('masjidSettings.addressLabel')}
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                id="masjid-address"
                value={draft.address}
                onChange={(e) => {
                  setAddressDirty(true);
                  setDraft({ ...draft, address: e.target.value });
                }}
                placeholder={t('masjidSettings.addressPlaceholder')}
                className="block min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
              />
              <button
                type="button"
                onClick={lookupNow}
                disabled={lookingUp || draft.address.trim().length < 5}
                className="min-h-[44px] shrink-0 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 disabled:opacity-50"
              >
                {lookingUp ? t('masjidSettings.lookingUp') : t('masjidSettings.findCoordinates')}
              </button>
            </div>
            {lookingUp && (
              <p className="mt-1.5 text-xs text-gray-500" role="status">
                {t('masjidSettings.lookingUpStatus')}
              </p>
            )}
            {matchedName && !lookingUp && (
              <p className="mt-1.5 text-xs text-emerald-700" role="status">
                {t('masjidSettings.coordinatesMatched', { name: matchedName })}
              </p>
            )}
            {lookupError && !lookingUp && (
              <p className="mt-1.5 text-xs text-amber-700" role="status">
                {lookupError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('masjidSettings.latitudeLabel')}
              <input
                required
                type="number"
                min="-90"
                max="90"
                step="any"
                value={draft.latitude}
                onChange={(e) => setDraft({ ...draft, latitude: e.target.value })}
                className={INPUT_CLASS}
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              {t('masjidSettings.longitudeLabel')}
              <input
                required
                type="number"
                min="-180"
                max="180"
                step="any"
                value={draft.longitude}
                onChange={(e) => setDraft({ ...draft, longitude: e.target.value })}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <label htmlFor="masjid-website" className="block text-sm font-medium text-gray-700">
            {t('masjidSettings.websiteLabel')}
            <input
              id="masjid-website"
              type="url"
              value={draft.websiteUrl}
              onChange={(e) => setDraft({ ...draft, websiteUrl: e.target.value })}
              placeholder={t('masjidSettings.websitePlaceholder')}
              className={INPUT_CLASS}
            />
          </label>

          {/* Theme Color Picker */}
          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="block text-sm font-medium text-gray-700">
                {t('masjidSettings.themeColorLabel')}
              </span>
              <span className="font-mono text-xs text-gray-500">{draft.themeColor}</span>
            </div>
            <p className="mt-0.5 text-xs text-gray-500">{t('masjidSettings.themeColorHint')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {THEME_PRESETS.map((preset) => {
                const selected = draft.themeColor === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => selectThemeColor(preset.hex)}
                    aria-label={`${preset.name} (${preset.hex})`}
                    aria-pressed={selected}
                    title={preset.name}
                    style={{ backgroundColor: preset.hex }}
                    className={[
                      'flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-theme-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
                      selected ? 'ring-2 ring-gray-900 ring-offset-2' : 'hover:scale-105',
                    ].join(' ')}
                  >
                    {selected && (
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                );
              })}

              <label
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50"
                title="Pick custom color"
              >
                <input
                  type="color"
                  aria-label="Custom theme color"
                  value={draft.themeColor}
                  onChange={(e) => selectThemeColor(e.target.value)}
                  className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span>{t('masjidSettings.customColor')}</span>
              </label>
            </div>
          </div>
        </div>

        {canEditProfile && (
          <div className="sticky bottom-0 z-10 flex justify-end border-t border-gray-200 bg-white/95 px-5 py-4 shadow-[0_-8px_20px_-18px_rgba(15,23,42,0.5)] backdrop-blur sm:px-6">
            <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={discardChanges}
                disabled={saving || !isDirty}
                className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                {t('masjidSettings.discard')}
              </button>
              <button
                disabled={saving || !isDirty}
                className="min-h-[44px] rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-50"
              >
                {saving ? t('masjidSettings.saving') : t('masjidSettings.saveChanges')}
              </button>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
