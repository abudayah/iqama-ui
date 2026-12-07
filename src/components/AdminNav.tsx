import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from './AdminAuthGate';
import { hasPermission } from '../logic/permissions';
import claudeMcpIcon from '../assets/claude-mcp-icon.webp';

type AdminNavProps = {
  collapsed?: boolean;
  onNavigate?: () => void;
};

type NavItem = {
  to: string;
  label: string;
  active: boolean;
  icon: ReactNode;
};

function ClockIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="17" rx="2.5" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
    </svg>
  );
}

function AdhanIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MasjidIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21h18" />
      <path d="M5 21V11l7-5 7 5v10" />
      <path d="M9 21v-5a3 3 0 0 1 6 0v5" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function PlatformIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.6-2.3 2.2-2.3 3.2" />
      <circle cx="12" cy="17" r="0.5" fill="currentColor" />
    </svg>
  );
}

function ApiIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h10M4 17h7" />
      <circle cx="18" cy="16" r="3" />
      <path d="M18 14.5v3" />
    </svg>
  );
}

function McpIcon() {
  return (
    <img
      src={claudeMcpIcon}
      alt=""
      aria-hidden="true"
      className="h-5 w-5 shrink-0 object-contain"
    />
  );
}

export function AdminNav({ collapsed = false, onNavigate }: AdminNavProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { principal } = useAdminAuth();

  const iqamaActive =
    pathname.replace(/\/$/, '') === '/admin' || pathname.startsWith('/admin/iqama');

  const menuItems: NavItem[] = [
    {
      to: '/admin',
      label: t('nav.iqama'),
      active: iqamaActive,
      icon: <ClockIcon />,
    },
    {
      to: '/admin/schedule',
      label: t('nav.weeklyView'),
      active: pathname.startsWith('/admin/schedule'),
      icon: <CalendarIcon />,
    },
    {
      to: '/admin/eid',
      label: t('nav.ramadanEid'),
      active: pathname.startsWith('/admin/eid'),
      icon: <MoonIcon />,
    },
    {
      to: '/admin/adhan',
      label: t('nav.adhan'),
      active: pathname.startsWith('/admin/adhan'),
      icon: <AdhanIcon />,
    },
  ];

  const visibleMenuItems = menuItems.filter((item) => {
    if (item.to === '/admin' || item.to === '/admin/iqama')
      return (
        hasPermission(principal, 'masjid:iqama:write') ||
        hasPermission(principal, 'masjid:overrides:write')
      );
    if (item.to === '/admin/eid') return hasPermission(principal, 'masjid:overrides:write');
    if (item.to === '/admin/adhan') return hasPermission(principal, 'platform:governance:read');
    return true;
  });

  const adminItems: NavItem[] = [
    ...(hasPermission(principal, 'masjid:profile:write')
      ? [
          {
            to: '/admin/masjid',
            label: t('nav.masjid'),
            active: pathname.startsWith('/admin/masjid'),
            icon: <MasjidIcon />,
          },
        ]
      : []),
    ...(hasPermission(principal, 'masjid:staff:manage')
      ? [
          {
            to: '/admin/staff',
            label: t('nav.staff'),
            active: pathname.startsWith('/admin/staff'),
            icon: <UsersIcon />,
          },
        ]
      : []),
    ...(hasPermission(principal, 'platform:masjids:manage')
      ? [
          {
            to: '/admin/platform',
            label: t('nav.platform'),
            active: pathname.startsWith('/admin/platform'),
            icon: <PlatformIcon />,
          },
          {
            to: '/admin/mcp',
            label: t('nav.mcp'),
            active: pathname.startsWith('/admin/mcp'),
            icon: <McpIcon />,
          },
        ]
      : []),
    ...(!hasPermission(principal, 'platform:masjids:manage') &&
    ['MASJID_OWNER', 'MASJID_ADMIN', 'MASJID_EDITOR'].includes(principal.role)
      ? [
          {
            to: '/admin/partner-mcp',
            label: t('nav.mcp'),
            active: pathname.startsWith('/admin/partner-mcp'),
            icon: <McpIcon />,
          },
        ]
      : []),
    {
      to: '/admin/help',
      label: t('nav.help'),
      active: pathname.startsWith('/admin/help'),
      icon: <HelpIcon />,
    },
    {
      to: '/admin/api-docs',
      label: t('nav.apiDocs'),
      active: pathname.startsWith('/admin/api-docs'),
      icon: <ApiIcon />,
    },
  ];

  const groups = [
    { id: 'menu', title: t('admin.menuSection'), items: visibleMenuItems },
    { id: 'settings', title: t('admin.settingsSection'), items: adminItems },
  ];

  return (
    <nav id="admin-nav" aria-label="Admin navigation" className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.id}>
          {collapsed ? (
            <div
              aria-hidden="true"
              className="mb-3 flex justify-center text-xs tracking-widest text-gray-400"
            >
              •••
            </div>
          ) : (
            <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              {group.title}
            </p>
          )}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-current={item.active ? 'page' : undefined}
                  className={[
                    'group flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
                    collapsed ? 'justify-center px-2' : 'gap-3',
                    item.active
                      ? 'bg-brand-50 text-brand-500'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
                  ].join(' ')}
                >
                  <span
                    className={
                      item.active ? 'text-brand-500' : 'text-gray-500 group-hover:text-gray-700'
                    }
                  >
                    {item.icon}
                  </span>
                  {!collapsed && item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
