import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAdminAuth } from '../components/AdminAuthGate';
import {
  fetchMasjidProfile,
  saveMasjidProfile,
  type MasjidProfile,
} from '../services/platform-service';

export function MasjidSettingsPage() {
  const { activeMasjidId } = useAdminAuth();
  const [profile, setProfile] = useState<MasjidProfile | null>(null);
  const [draft, setDraft] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    timezone: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    setSuccess(false);
    fetchMasjidProfile()
      .then((value) => {
        setProfile(value);
        setDraft({
          name: value.name,
          address: value.address ?? '',
          latitude: String(value.latitude),
          longitude: String(value.longitude),
          timezone: value.timezone,
        });
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load masjid settings.'),
      )
      .finally(() => setLoading(false));
  }, [activeMasjidId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);
    try {
      const updated = await saveMasjidProfile({
        name: draft.name.trim(),
        ...(draft.address.trim() ? { address: draft.address.trim() } : {}),
        latitude: Number(draft.latitude),
        longitude: Number(draft.longitude),
        timezone: draft.timezone.trim(),
      });
      setProfile(updated);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <p className="p-6 text-gray-500" role="status">
        Loading masjid settings…
      </p>
    );
  if (!profile)
    return (
      <p className="p-6 text-red-700" role="alert">
        {error || 'Masjid settings are unavailable.'}
      </p>
    );
  return (
    <section className="max-w-2xl p-4 sm:p-6">
      <h1 className="text-xl font-bold text-gray-900 mb-1">Masjid settings</h1>
      <p className="text-sm text-gray-500 mb-6">
        Manage your masjid profile, location and timezone.
      </p>
      {error && (
        <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mb-4 rounded bg-green-50 p-3 text-sm text-green-700">
          Masjid settings saved. The schedule cache was refreshed automatically.
        </p>
      )}
      <form onSubmit={submit} className="space-y-4 rounded-lg border bg-white p-4">
        <label className="block text-sm font-medium">
          Name
          <input
            required
            minLength={2}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="mt-1 block w-full rounded border p-3 min-h-[44px]"
          />
        </label>
        <label className="block text-sm font-medium">
          Slug
          <input
            readOnly
            value={profile.slug}
            className="mt-1 block w-full rounded border bg-gray-50 p-3 min-h-[44px]"
          />
        </label>
        <label className="block text-sm font-medium">
          Address
          <input
            value={draft.address}
            onChange={(e) => setDraft({ ...draft, address: e.target.value })}
            className="mt-1 block w-full rounded border p-3 min-h-[44px]"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            Latitude
            <input
              required
              type="number"
              min="-90"
              max="90"
              step="any"
              value={draft.latitude}
              onChange={(e) => setDraft({ ...draft, latitude: e.target.value })}
              className="mt-1 block w-full rounded border p-3 min-h-[44px]"
            />
          </label>
          <label className="block text-sm font-medium">
            Longitude
            <input
              required
              type="number"
              min="-180"
              max="180"
              step="any"
              value={draft.longitude}
              onChange={(e) => setDraft({ ...draft, longitude: e.target.value })}
              className="mt-1 block w-full rounded border p-3 min-h-[44px]"
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Timezone
          <input
            required
            value={draft.timezone}
            onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
            placeholder="America/Vancouver"
            className="mt-1 block w-full rounded border p-3 min-h-[44px]"
          />
        </label>
        <button
          disabled={saving}
          className="rounded bg-blue-600 px-5 py-3 text-white min-h-[44px] disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </section>
  );
}
