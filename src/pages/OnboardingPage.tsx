import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useAddressGeocode } from '../hooks/useAddressGeocode';
import { DEFAULT_THEME_COLOR, normalizeThemeColor, THEME_PRESETS } from '../logic/masjid-theme';
import { completeMasjidOnboarding, fetchMe, logout } from '../services/auth-service';
import { setSessionState } from '../store/session-store';

const INPUT_CLASS =
  'mt-1.5 block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10';

function slugify(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function OnboardingPage() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [timezone, setTimezone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [themeColor, setThemeColor] = useState(DEFAULT_THEME_COLOR);
  const [addressDirty, setAddressDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const onResolve = useCallback(({ latitude: lat, longitude: lng }: { latitude: number; longitude: number }) => {
    setLatitude(String(lat));
    setLongitude(String(lng));
  }, []);
  const { lookingUp, matchedName, lookupError, lookupNow } = useAddressGeocode({
    address,
    dirty: addressDirty,
    onResolve,
  });

  function updateName(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  async function signOut() {
    try {
      await logout();
    } finally {
      setSessionState(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await completeMasjidOnboarding({
        name: name.trim(),
        slug: slug.trim(),
        ...(address.trim() ? { address: address.trim() } : {}),
        latitude: Number(latitude),
        longitude: Number(longitude),
        timezone: timezone.trim(),
        themeColor: normalizeThemeColor(themeColor),
      });
      const principal = await fetchMe();
      setSessionState(principal, principal.masjidId);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('onboarding.submitFailed'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <section className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-sm sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{t('onboarding.eyebrow')}</p>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900">{t('onboarding.title')}</h1>
          <p className="mt-2 text-sm leading-6 text-gray-600">{t('onboarding.description')}</p>
          </div>
          <button type="button" onClick={() => void signOut()} className="min-h-[44px] shrink-0 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50">{t('onboarding.signOut')}</button>
        </div>
        {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('onboarding.name')}
              <input required minLength={2} value={name} onChange={(e) => updateName(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              {t('onboarding.slug')}
              <input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={(e) => { setSlugEdited(true); setSlug(e.target.value.toLowerCase()); }} className={INPUT_CLASS} />
              <span className="mt-1 block text-xs font-normal text-gray-500">{t('onboarding.slugHint')}</span>
            </label>
          </div>
          <div>
            <label htmlFor="onboarding-address" className="block text-sm font-medium text-gray-700">{t('onboarding.address')}</label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input id="onboarding-address" value={address} onChange={(e) => { setAddressDirty(true); setAddress(e.target.value); }} className={INPUT_CLASS + ' mt-0 flex-1'} />
              <button type="button" onClick={lookupNow} disabled={lookingUp || address.trim().length < 5} className="min-h-[44px] rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">{lookingUp ? t('onboarding.lookingUp') : t('onboarding.findCoordinates')}</button>
            </div>
            {(matchedName || lookupError) && <p role="status" className="mt-1.5 text-xs text-gray-500">{matchedName || lookupError}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">{t('onboarding.latitude')}<input required type="number" min="-90" max="90" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} className={INPUT_CLASS} /></label>
            <label className="block text-sm font-medium text-gray-700">{t('onboarding.longitude')}<input required type="number" min="-180" max="180" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} className={INPUT_CLASS} /></label>
          </div>
          <label className="block text-sm font-medium text-gray-700">{t('onboarding.timezone')}<input required value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="America/Vancouver" className={INPUT_CLASS} /></label>
          <fieldset>
            <legend className="text-sm font-medium text-gray-700">{t('onboarding.themeColor')}</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {THEME_PRESETS.map((preset) => (
                <button key={preset.hex} type="button" onClick={() => setThemeColor(preset.hex)} aria-label={preset.name} aria-pressed={themeColor === preset.hex} style={{ backgroundColor: preset.hex }} className={['h-11 w-11 rounded-xl ring-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900', themeColor === preset.hex ? 'ring-2 ring-gray-900' : ''].join(' ')} />
              ))}
            </div>
          </fieldset>
          <button type="submit" disabled={saving || !name.trim() || !slug.trim() || latitude === '' || longitude === '' || !timezone.trim()} className="min-h-[46px] w-full rounded-lg bg-brand-500 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50">{saving ? t('onboarding.submitting') : t('onboarding.submit')}</button>
        </form>
      </section>
    </main>
  );
}
