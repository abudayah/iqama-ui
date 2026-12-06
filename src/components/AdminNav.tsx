import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from './AdminAuthGate';

export function AdminNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { principal } = useAdminAuth();
  const iqamaActive =
    pathname.replace(/\/$/, '') === '/admin' || pathname.startsWith('/admin/iqama');
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex-1 py-3 text-sm font-medium text-center min-h-[44px] flex items-center justify-center whitespace-nowrap px-3 ${isActive ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`;
  return (
    <nav id="admin-nav" className="flex border-b border-gray-200 bg-white overflow-x-auto">
      <Link
        to="/admin"
        aria-current={iqamaActive ? 'page' : undefined}
        className={`flex-1 py-3 text-sm font-medium text-center min-h-[44px] flex items-center justify-center whitespace-nowrap px-3 ${iqamaActive ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
      >
        {t('nav.iqama')}
      </Link>
      <NavLink to="/admin/schedule" className={linkClass}>
        {t('nav.weeklyView')}
      </NavLink>
      <NavLink to="/admin/eid" className={linkClass}>
        {t('nav.ramadanEid')}
      </NavLink>
      <NavLink to="/admin/adhan" className={linkClass}>
        {t('nav.adhan')}
      </NavLink>
      <NavLink to="/admin/masjid" className={linkClass}>
        Masjid
      </NavLink>
      {principal.role === 'PLATFORM_ADMIN' && (
        <NavLink to="/admin/platform" className={linkClass}>
          Platform
        </NavLink>
      )}
    </nav>
  );
}
