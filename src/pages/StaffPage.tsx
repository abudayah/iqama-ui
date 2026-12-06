import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAdminAuth } from '../components/AdminAuthGate';
import { subscribeSession } from '../store/session-store';
import {
  createMasjidStaff,
  listMasjidStaff,
  updateMasjidStaff,
  type MasjidStaffRole,
  type PlatformAdminRecord,
} from '../services/platform-service';

const ROLE_LABELS: Record<MasjidStaffRole, string> = {
  MASJID_OWNER: 'Owner (full masjid access)',
  MASJID_ADMIN: 'Admin (schedules, settings & staff)',
  MASJID_EDITOR: 'Editor (overrides & Ramadan/Eid)',
};

export function StaffPage() {
  const { principal } = useAdminAuth();
  const [staff, setStaff] = useState<PlatformAdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<MasjidStaffRole>('MASJID_EDITOR');
  const [resetId, setResetId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStaff(await listMasjidStaff());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load masjid users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    return subscribeSession(() => void load());
  }, [load]);

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    try {
      const created = await createMasjidStaff(email.trim(), password, role);
      setEmail('');
      setPassword('');
      setRole('MASJID_EDITOR');
      setStatusMessage(`Added ${created.email} as ${created.role}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add user.');
    }
  }

  async function handleRoleChange(member: PlatformAdminRecord, nextRole: MasjidStaffRole) {
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidStaff(member.id, { role: nextRole });
      setStatusMessage(`Updated role for ${member.email}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update role.');
    }
  }

  async function handleToggleActive(member: PlatformAdminRecord) {
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidStaff(member.id, { isActive: !member.isActive });
      setStatusMessage(`${member.email} ${member.isActive ? 'deactivated' : 'activated'}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user.');
    }
  }

  async function handleResetPassword(e: FormEvent<HTMLFormElement>, member: PlatformAdminRecord) {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    try {
      await updateMasjidStaff(member.id, { password: resetPassword });
      setStatusMessage(`Password reset for ${member.email}.`);
      setResetId(null);
      setResetPassword('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-medium text-gray-500">Admin / Users & Roles</p>
        <h1 className="mt-1 text-xl font-semibold text-gray-900 sm:text-2xl">Users & Roles</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage masjid staff accounts by email and assign their permissions.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}
      {statusMessage && (
        <output className="block rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {statusMessage}
        </output>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-gray-900">Add user</h2>
        <form
          onSubmit={(e) => void handleAdd(e)}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
          <input
            required
            minLength={11}
            type="password"
            placeholder="Temporary password (11+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
          <select
            aria-label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as MasjidStaffRole)}
            className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          >
            <option value="MASJID_OWNER">{ROLE_LABELS.MASJID_OWNER}</option>
            <option value="MASJID_ADMIN">{ROLE_LABELS.MASJID_ADMIN}</option>
            <option value="MASJID_EDITOR">{ROLE_LABELS.MASJID_EDITOR}</option>
          </select>
          <button className="min-h-[44px] rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
            Add user
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Team members</h2>
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            {staff.length}
          </span>
        </div>

        {loading ? (
          <p className="p-5 text-sm text-gray-500">Loading users…</p>
        ) : staff.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">No users found for this masjid.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {staff.map((m) => {
              const isSelf = m.id === principal.actorId;
              return (
                <div key={m.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{m.email}</span>
                        {isSelf && (
                          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600">
                            You
                          </span>
                        )}
                        <span
                          className={[
                            'rounded-full px-2 py-0.5 text-xs font-medium',
                            m.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700',
                          ].join(' ')}
                        >
                          {m.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      {m.displayName && <p className="text-xs text-gray-500">{m.displayName}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Role for ${m.email}`}
                        disabled={isSelf}
                        value={m.role}
                        onChange={(e) =>
                          void handleRoleChange(m, e.target.value as MasjidStaffRole)
                        }
                        className="min-h-[36px] rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 disabled:opacity-50"
                      >
                        <option value="MASJID_OWNER">Owner</option>
                        <option value="MASJID_ADMIN">Admin</option>
                        <option value="MASJID_EDITOR">Editor</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setResetId(resetId === m.id ? null : m.id);
                          setResetPassword('');
                        }}
                        className="min-h-[36px] rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Reset password
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(m)}
                          className="min-h-[36px] rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                          {m.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </div>
                  {resetId === m.id && (
                    <form
                      onSubmit={(e) => void handleResetPassword(e, m)}
                      className="mt-3 flex flex-col gap-2 sm:flex-row"
                    >
                      <input
                        required
                        minLength={11}
                        type="password"
                        placeholder="New password (11+ chars)"
                        value={resetPassword}
                        onChange={(e) => setResetPassword(e.target.value)}
                        className="min-h-[44px] flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800"
                      />
                      <button className="min-h-[44px] rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
                        Save password
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
