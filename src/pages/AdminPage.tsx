import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminNav } from '../components/AdminNav';
import { LangToggle } from '../components/LangToggle';
import { useAdminAuth } from '../components/AdminAuthGate';
import { listMasjids, type PlatformMasjid } from '../services/platform-service';

export function AdminPage() {
  const { t, i18n } = useTranslation();
  const { principal, activeMasjidId, setActiveMasjidId, signOut } = useAdminAuth();
  const navigate = useNavigate();
  const [masjids, setMasjids] = useState<PlatformMasjid[]>([]);

  useEffect(() => {
    if (principal.role !== 'PLATFORM_ADMIN') return;
    listMasjids()
      .then((items) => {
        setMasjids(items);
        if (activeMasjidId === null && items.length > 0) setActiveMasjidId(items[0]!.id);
      })
      .catch(() => setMasjids([]));
  }, [principal.role, activeMasjidId, setActiveMasjidId]);

  const selectedMasjid = masjids.find((masjid) => masjid.id === activeMasjidId);

  async function handleSignOut() {
    await signOut();
    navigate('/admin', { replace: true });
  }

  return (
    <div
      id="admin-page"
      dir={i18n.dir(i18n.language)}
      className="flex min-h-screen bg-slate-50 text-slate-900"
    >
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-slate-200 bg-white lg:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-6">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white">
              I
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-slate-900">
                Iqama
              </span>
              <span className="block text-xs text-slate-500">Administration</span>
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <AdminNav variant="sidebar" />
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          <p className="truncate text-sm font-medium text-slate-800">{principal.username}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {principal.role === 'PLATFORM_ADMIN'
              ? 'Platform administrator'
              : 'Masjid administrator'}
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex min-h-16 w-full max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                to="/"
                aria-label={t('admin.backAria')}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span
                  aria-hidden="true"
                  className={i18n.dir(i18n.language) === 'rtl' ? 'scale-x-[-1]' : undefined}
                >
                  ←
                </span>
                <span>{t('admin.back')}</span>
              </Link>
              <span className="hidden h-6 w-px bg-slate-200 sm:block" />
              <span className="hidden text-sm font-semibold text-slate-800 sm:block lg:hidden">
                Iqama Admin
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
              {principal.role === 'PLATFORM_ADMIN' && (
                <label className="flex min-h-10 items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="hidden sm:inline">Active masjid</span>
                  <select
                    aria-label="Active masjid"
                    value={activeMasjidId ?? ''}
                    onChange={(event) =>
                      setActiveMasjidId(event.target.value ? Number(event.target.value) : null)
                    }
                    className="min-h-10 max-w-[180px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select masjid</option>
                    {masjids.map((masjid) => (
                      <option key={masjid.id} value={masjid.id}>
                        {masjid.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {selectedMasjid && (
                <span className="hidden text-xs text-slate-500 xl:inline">
                  {selectedMasjid.timezone}
                </span>
              )}
              <LangToggle />
              <button
                onClick={() => void handleSignOut()}
                className="min-h-10 rounded-lg px-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                {t('admin.signOut')}
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 lg:hidden">
            <AdminNav variant="mobile" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
