import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from './AdminAuthGate';

type AdminNavProps = {
  variant?: 'mobile' | 'sidebar';
};

export function AdminNav({ variant = 'mobile' }: AdminNavProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { principal } = useAdminAuth();
  const isSidebar = variant === 'sidebar';
  const iqamaActive =
    pathname.replace(/\/$/, '') === '/admin' || pathname.startsWith('/admin/iqama');

  const items = [
    { to: '/admin', label: t('nav.iqama'), active: iqamaActive },
    {
      to: '/admin/schedule',
      label: t('nav.weeklyView'),
      active: pathname.startsWith('/admin/schedule'),
    },
    { to: '/admin/eid', label: t('nav.ramadanEid'), active: pathname.startsWith('/admin/eid') },
    { to: '/admin/adhan', label: t('nav.adhan'), active: pathname.startsWith('/admin/adhan') },
    { to: '/admin/masjid', label: 'Masjid', active: pathname.startsWith('/admin/masjid') },
    ...(principal.role === 'PLATFORM_ADMIN'
      ? [
          {
            to: '/admin/platform',
            label: 'Platform',
            active: pathname.startsWith('/admin/platform'),
          },
        ]
      : []),
  ];

  return (
    <nav
      id={isSidebar ? 'admin-sidebar-nav' : 'admin-nav'}
      aria-label="Admin navigation"
      className={
        isSidebar ? 'flex flex-col gap-1' : 'flex min-w-max items-center gap-1 overflow-x-auto px-3'
      }
    >
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          aria-current={item.active ? 'page' : undefined}
          className={[
            'flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
            isSidebar
              ? 'w-full gap-3 border-s-2'
              : 'shrink-0 justify-center whitespace-nowrap border-b-2 px-4',
            item.active
              ? isSidebar
                ? 'border-s-blue-600 bg-blue-50 text-blue-700'
                : 'border-blue-600 text-blue-600'
              : isSidebar
                ? 'border-s-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900',
          ].join(' ')}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
