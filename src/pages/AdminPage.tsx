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
    if (principal.role === 'PLATFORM_ADMIN') {
      listMasjids()
        .then((items) => {
          setMasjids(items);
          if (activeMasjidId === null && items.length > 0) setActiveMasjidId(items[0]!.id);
        })
        .catch(() => setMasjids([]));
    }
  }, [principal.role, activeMasjidId, setActiveMasjidId]);
  const selectedMasjid = masjids.find((m) => m.id === activeMasjidId);
  async function handleSignOut() {
    await signOut();
    navigate('/admin', { replace: true });
  }
  return (
    <div id="admin-page" className="min-h-screen bg-gray-50">
      <header
        id="admin-header"
        className="bg-white border-b border-gray-200 px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2"
      >
        <Link
          to="/"
          aria-label={t('admin.backAria')}
          className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-gray-800 px-2 py-2 rounded min-h-[44px] whitespace-nowrap"
        >
          <span
            aria-hidden="true"
            className={i18n.dir(i18n.language) === 'rtl' ? 'scale-x-[-1]' : undefined}
          >
            ←
          </span>
          <span>{t('admin.back')}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-600" title={principal.role}>
            {principal.username} ·{' '}
            {principal.role === 'PLATFORM_ADMIN' ? 'Platform Admin' : 'Masjid Admin'}
          </span>
          {principal.role === 'PLATFORM_ADMIN' && (
            <label className="text-xs text-gray-600">
              Masjid
              <select
                aria-label="Active masjid"
                value={activeMasjidId ?? ''}
                onChange={(e) => setActiveMasjidId(e.target.value ? Number(e.target.value) : null)}
                className="ml-2 border rounded p-2 min-h-[44px] max-w-[180px]"
              >
                <option value="">Select masjid</option>
                {masjids.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {selectedMasjid && (
            <span className="hidden sm:inline text-xs text-gray-500">
              {selectedMasjid.timezone}
            </span>
          )}
          <LangToggle />
          <button
            onClick={() => void handleSignOut()}
            className="text-sm text-red-600 hover:text-red-700 px-3 py-2 rounded min-h-[44px] whitespace-nowrap"
          >
            {t('admin.signOut')}
          </button>
        </div>
      </header>
      <AdminNav />
      <Outlet />
    </div>
  );
}
