import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../components/AdminAuthGate';
import {
  listMasjids,
  provisionMasjid,
  updateMasjid,
  listMasjidAdmins,
  listApiCredentials,
  createMasjidAdmin,
  updateMasjidAdmin,
  issueApiCredential,
  revokeApiCredential,
  type PlatformMasjid,
  type PlatformAdminRecord,
  type ApiCredentialRecord,
} from '../services/platform-service';

export function PlatformPage() {
  const navigate = useNavigate();
  const { principal, setActiveMasjidId } = useAdminAuth();
  const [masjids, setMasjids] = useState<PlatformMasjid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [showProvision, setShowProvision] = useState(false);
  const [oneTimeKey, setOneTimeKey] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [admins, setAdmins] = useState<PlatformAdminRecord[]>([]);
  const [credentials, setCredentials] = useState<ApiCredentialRecord[]>([]);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [resetAdminId, setResetAdminId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [credentialName, setCredentialName] = useState('Public display');
  const [form, setForm] = useState({
    name: '',
    slug: '',
    address: '',
    latitude: '',
    longitude: '',
    timezone: 'America/Vancouver',
    adminUsername: '',
    adminPassword: '',
    apiKeyName: 'Public display',
  });

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      setMasjids(await listMasjids());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load masjids.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (principal.role === 'PLATFORM_ADMIN') void refresh();
  }, [principal.role]);

  async function provision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setStatusMessage('');
    try {
      const result = await provisionMasjid({
        name: form.name,
        slug: form.slug,
        ...(form.address ? { address: form.address } : {}),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        timezone: form.timezone,
        adminUsername: form.adminUsername,
        adminPassword: form.adminPassword,
        apiKeyName: form.apiKeyName,
      });
      setOneTimeKey(result.apiCredential?.key ?? '');
      setShowProvision(false);
      setForm({
        name: '',
        slug: '',
        address: '',
        latitude: '',
        longitude: '',
        timezone: 'America/Vancouver',
        adminUsername: '',
        adminPassword: '',
        apiKeyName: 'Public display',
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to provision masjid.');
    }
  }
  async function manage(id: number) {
    setSelected(id);
    setResetAdminId(null);
    setResetPassword('');
    try {
      const [a, c] = await Promise.all([listMasjidAdmins(id), listApiCredentials(id)]);
      setAdmins(a);
      setCredentials(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load masjid details.');
    }
  }

  async function handleToggleAdminStatus(masjidId: number, admin: PlatformAdminRecord) {
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidAdmin(masjidId, admin.id, { isActive: !admin.isActive });
      setStatusMessage(`${admin.username} ${admin.isActive ? 'deactivated' : 'activated'}.`);
      await manage(masjidId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update administrator.');
    }
  }

  async function handleResetAdminPassword(
    event: FormEvent<HTMLFormElement>,
    masjidId: number,
    admin: PlatformAdminRecord,
  ) {
    event.preventDefault();
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidAdmin(masjidId, admin.id, { password: resetPassword });
      setStatusMessage(`Password reset for ${admin.username}. Existing sessions revoked.`);
      setResetAdminId(null);
      setResetPassword('');
      await manage(masjidId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to reset password.');
    }
  }

  if (principal.role !== 'PLATFORM_ADMIN') {
    return (
      <p className="p-6 text-red-700" role="alert">
        Platform administrator access is required.
      </p>
    );
  }

  return (
    <section className="p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Platform administration</h1>
          <p className="text-sm text-gray-500">
            Provision and manage partner masjids, administrators and display credentials.
          </p>
        </div>
        <button
          onClick={() => setShowProvision(true)}
          className="rounded bg-blue-600 px-4 py-3 text-white min-h-[44px]"
        >
          + Provision masjid
        </button>
      </div>
      {error && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {statusMessage && (
        <p role="status" className="rounded bg-green-50 p-3 text-sm text-green-700">
          {statusMessage}
        </p>
      )}
      {loading ? (
        <p role="status" className="text-gray-500">
          Loading masjids…
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                {['Masjid', 'Slug', 'Timezone', 'Status', 'Admins', 'API keys', 'Actions'].map(
                  (x) => (
                    <th key={x} className="p-3">
                      {x}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {masjids.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="p-3 font-medium">{m.name}</td>
                  <td className="p-3">{m.slug}</td>
                  <td className="p-3">{m.timezone}</td>
                  <td className="p-3">{m.isActive ? 'Active' : 'Inactive'}</td>
                  <td className="p-3">{m._count?.admins ?? '—'}</td>
                  <td className="p-3">{m._count?.apiCredentials ?? '—'}</td>
                  <td className="p-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setActiveMasjidId(m.id);
                        navigate('/admin');
                      }}
                      className="text-blue-700 underline"
                    >
                      Manage
                    </button>
                    <button onClick={() => void manage(m.id)} className="text-blue-700 underline">
                      Details
                    </button>
                    <button
                      onClick={async () => {
                        setError('');
                        try {
                          await updateMasjid(m.id, { isActive: !m.isActive });
                          await refresh();
                        } catch (e) {
                          setError(e instanceof Error ? e.message : 'Unable to update masjid.');
                        }
                      }}
                      className="text-gray-700 underline"
                    >
                      {m.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected !== null && (
        <div className="rounded-lg border bg-white p-4 space-y-4">
          <div className="flex justify-between">
            <h2 className="font-semibold">Masjid details</h2>
            <button onClick={() => setSelected(null)} aria-label="Close details">
              ✕
            </button>
          </div>
          <div>
            <h3 className="font-medium mb-2">Administrators</h3>
            <div className="space-y-2">
              {admins.map((a) => (
                <div key={a.id} className="border-b pb-2 last:border-b-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span>
                      {a.username} · {a.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setResetAdminId(resetAdminId === a.id ? null : a.id);
                          setResetPassword('');
                        }}
                        className="text-blue-700 underline"
                      >
                        Reset password
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleAdminStatus(selected, a)}
                        className="text-gray-700 underline"
                      >
                        {a.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                  {resetAdminId === a.id && (
                    <form
                      className="mt-2 flex flex-wrap gap-2"
                      onSubmit={(e) => void handleResetAdminPassword(e, selected, a)}
                    >
                      <input
                        required
                        minLength={12}
                        type="password"
                        placeholder="New password (12+ chars)"
                        aria-label={`New password for ${a.username}`}
                        value={resetPassword}
                        onChange={(e) => setResetPassword(e.target.value)}
                        className="rounded border p-2 min-h-[44px]"
                      />
                      <button className="rounded bg-blue-600 px-3 text-white min-h-[44px]">
                        Save password
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResetAdminId(null);
                          setResetPassword('');
                        }}
                        className="rounded border px-3 min-h-[44px]"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
            <form
              className="mt-3 flex flex-wrap gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                try {
                  await createMasjidAdmin(selected, adminUsername, adminPassword);
                  setAdminUsername('');
                  setAdminPassword('');
                  await manage(selected);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Unable to create administrator.');
                }
              }}
            >
              <input
                required
                minLength={3}
                placeholder="Username"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="rounded border p-2 min-h-[44px]"
              />
              <input
                required
                minLength={12}
                type="password"
                placeholder="Temporary password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="rounded border p-2 min-h-[44px]"
              />
              <button className="rounded bg-gray-800 px-3 text-white min-h-[44px]">
                Add admin
              </button>
            </form>
          </div>
          <div>
            <h3 className="font-medium mb-2">API credentials</h3>
            {credentials.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3 py-1 text-sm">
                <span>
                  {c.name} · {c.keyPrefix} · {c.revokedAt ? 'Revoked' : 'Active'}
                </span>
                {!c.revokedAt && (
                  <button
                    className="text-red-700 underline"
                    onClick={async () => {
                      setError('');
                      try {
                        await revokeApiCredential(selected, c.id);
                        await manage(selected);
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : 'Unable to revoke credential.',
                        );
                      }
                    }}
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
            <form
              className="mt-3 flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                try {
                  const result = await issueApiCredential(selected, credentialName);
                  setOneTimeKey(result.key);
                  await manage(selected);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Unable to issue API key.');
                }
              }}
            >
              <input
                value={credentialName}
                onChange={(e) => setCredentialName(e.target.value)}
                required
                className="rounded border p-2 min-h-[44px]"
              />
              <button className="rounded bg-gray-800 px-3 text-white min-h-[44px]">
                Issue key
              </button>
            </form>
          </div>
        </div>
      )}
      {showProvision && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="provision-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
        >
          <form
            onSubmit={provision}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg bg-white p-5 space-y-3"
          >
            <h2 id="provision-title" className="text-lg font-bold">
              Provision masjid
            </h2>
            {(
              [
                ['name', 'Masjid name'],
                ['slug', 'Slug'],
                ['address', 'Address'],
                ['latitude', 'Latitude'],
                ['longitude', 'Longitude'],
                ['timezone', 'IANA timezone'],
                ['adminUsername', 'Admin username'],
                ['adminPassword', 'Admin password (12+ characters)'],
                ['apiKeyName', 'API key name'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block text-sm font-medium">
                {label}
                <input
                  required={key !== 'address'}
                  minLength={key === 'adminPassword' ? 12 : undefined}
                  type={key === 'adminPassword' ? 'password' : 'text'}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 block w-full rounded border p-2 min-h-[44px]"
                />
              </label>
            ))}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProvision(false)}
                className="rounded border px-4 py-2 min-h-[44px]"
              >
                Cancel
              </button>
              <button className="rounded bg-blue-600 px-4 py-2 text-white min-h-[44px]">
                Provision
              </button>
            </div>
          </form>
        </div>
      )}
      {oneTimeKey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="key-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
        >
          <div className="w-full max-w-lg rounded-lg bg-white p-5">
            <h2 id="key-title" className="text-lg font-bold">
              Save this API key now
            </h2>
            <p className="my-2 text-sm text-amber-800">
              This key will not be shown again. Copy it and store it securely.
            </p>
            <code className="block break-all rounded bg-gray-100 p-3">{oneTimeKey}</code>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => void navigator.clipboard?.writeText(oneTimeKey)}
                className="rounded border px-4 py-2 min-h-[44px]"
              >
                Copy key
              </button>
              <button
                onClick={() => setOneTimeKey('')}
                className="rounded bg-blue-600 px-4 py-2 text-white min-h-[44px]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
