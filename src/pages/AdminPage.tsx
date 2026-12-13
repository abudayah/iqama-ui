import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminNav } from '../components/AdminNav';
import { NotificationBell } from '../components/NotificationBell';
import { toggleLang } from '../i18n';
import { useAdminAuth } from '../components/AdminAuthGate';
import { useAdminColorMode, type AdminColorMode } from '../hooks/useAdminColorMode';
import {
  fetchMasjidProfile,
  listMasjids,
  type MasjidProfile,
  type PlatformMasjid,
} from '../services/platform-service';
import { buildBrandThemeVars } from '../logic/masjid-theme';
import { getConfig } from '../store/config-store';
import { getSavedMasjidSlug, setSavedMasjidSlug } from '../store/masjid-store';
import { resolveInitialAdminMasjidId } from '../logic/admin-masjid-selection';
import { hasPermission } from '../logic/permissions';
import { needsMasjidSetupWizard } from '../logic/suggested-iqama-rules';
import { fetchIqamaRules } from '../services/iqama-rules-service';

const COLOR_MODES: { value: AdminColorMode; label: string }[] = [
  { value: 'light', label: 'Light theme' },
  { value: 'dark', label: 'Dark theme' },
  { value: 'system', label: 'System theme' },
];

function ThemeModeIcon({ mode }: { mode: AdminColorMode }) {
  if (mode === 'light') {
    return (
      <svg
        className="h-4 w-4"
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
  if (mode === 'dark') {
    return (
      <svg
        className="h-4 w-4"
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
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

function BrandMark({
  masjidName,
  slug,
  compact = false,
  logoUrl,
}: {
  masjidName: string;
  slug?: string | null;
  compact?: boolean;
  logoUrl?: string | null;
}) {
  const initial = (masjidName.trim().slice(0, 1) || 'I').toUpperCase();
  return (
    <Link
      to={slug ? `/${encodeURIComponent(slug)}` : '/'}
      className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-500 text-sm font-bold text-white shadow-theme-xs">
        {logoUrl ? (
          <img src={logoUrl} alt="" className="h-full w-full object-contain bg-white" />
        ) : (
          initial
        )}
      </span>
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-semibold tracking-tight text-gray-900">
            {masjidName}
          </span>
          <span className="block text-xs text-gray-500">Administration</span>
        </span>
      )}
    </Link>
  );
}

export function AdminPage() {
  const { t, i18n } = useTranslation();
  const { principal, activeMasjidId, setActiveMasjidId, signOut } = useAdminAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [masjids, setMasjids] = useState<PlatformMasjid[]>([]);
  const [masjidsLoaded, setMasjidsLoaded] = useState(principal.role !== 'PLATFORM_ADMIN');
  const [activeProfile, setActiveProfile] = useState<MasjidProfile | null>(null);
  const [previewThemeColor, setPreviewThemeColor] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { mode: colorMode, resolvedDark, setMode: setColorMode } = useAdminColorMode();

  useEffect(() => {
    if (principal.role === 'PLATFORM_ADMIN') {
      listMasjids()
        .then((items) => {
          setMasjids(items);
          if (items.length > 0) {
            const initialMasjidId = resolveInitialAdminMasjidId(
              items,
              getSavedMasjidSlug(),
              activeMasjidId,
            );
            const initialMasjid = items.find((masjid) => masjid.id === initialMasjidId);
            if (initialMasjid) {
              if (initialMasjid.id !== activeMasjidId) setActiveMasjidId(initialMasjid.id);
              setSavedMasjidSlug(initialMasjid.slug);
            }
          }
        })
        .catch(() => setMasjids([]))
        .finally(() => setMasjidsLoaded(true));
    } else {
      fetchMasjidProfile()
        .then((profile) => {
          setActiveProfile(profile);
          setSavedMasjidSlug(profile.slug);
        })
        .catch(() => setActiveProfile(null));
    }
  }, [principal.role, activeMasjidId, setActiveMasjidId]);

  useEffect(() => {
    if (
      principal.role === 'PLATFORM_ADMIN' ||
      !hasPermission(principal, 'masjid:iqama:write') ||
      pathname.startsWith('/admin/setup')
    ) {
      return;
    }
    if (activeMasjidId !== null) {
      try {
        if (sessionStorage.getItem(`iqama-setup-wizard-dismissed:${activeMasjidId}`) === '1') {
          return;
        }
      } catch {
        // ignore storage errors
      }
    }
    let active = true;
    fetchIqamaRules()
      .then((cfg) => {
        if (active && needsMasjidSetupWizard(cfg)) {
          navigate('/admin/setup', { replace: true });
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [principal, activeMasjidId, pathname, navigate]);

  // Listen for profile saves & live theme previews from MasjidSettingsPage
  useEffect(() => {
    const onProfileUpdated = (event: Event) => {
      const updated = (event as CustomEvent<MasjidProfile>).detail;
      if (!updated) return;
      setPreviewThemeColor(null);
      setActiveProfile(updated);
      setMasjids((prev) =>
        prev.map((m) =>
          m.id === updated.id
            ? {
                ...m,
                name: updated.name,
                timezone: updated.timezone,
                themeColor: updated.themeColor ?? null,
                logoUrl: updated.logoUrl ?? null,
                logoUpdatedAt: updated.logoUpdatedAt ?? null,
              }
            : m,
        ),
      );
    };
    const onThemePreview = (event: Event) => {
      const color = (event as CustomEvent<string | null>).detail;
      setPreviewThemeColor(color);
    };
    const onMasjidsUpdated = (event: Event) => {
      const items = (event as CustomEvent<PlatformMasjid[]>).detail;
      if (Array.isArray(items)) setMasjids(items);
    };

    window.addEventListener('masjid-profile-updated', onProfileUpdated);
    window.addEventListener('masjid-theme-preview', onThemePreview);
    window.addEventListener('platform-masjids-updated', onMasjidsUpdated);
    return () => {
      window.removeEventListener('masjid-profile-updated', onProfileUpdated);
      window.removeEventListener('masjid-theme-preview', onThemePreview);
      window.removeEventListener('platform-masjids-updated', onMasjidsUpdated);
    };
  }, []);

  // Reset any unsaved theme preview when switching active masjid
  useEffect(() => {
    setPreviewThemeColor(null);
  }, [activeMasjidId]);

  // Close mobile drawer when navigating to a new route
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const selectedMasjid = masjids.find((masjid) => masjid.id === activeMasjidId);
  const currentMasjidName =
    principal.role === 'PLATFORM_ADMIN'
      ? (selectedMasjid?.name ?? 'Iqama')
      : (activeProfile?.name ?? 'Iqama');
  const currentMasjidSlug =
    principal.role === 'PLATFORM_ADMIN'
      ? (selectedMasjid?.slug ?? null)
      : (activeProfile?.slug ?? null);
  const loadedThemeColor =
    principal.role === 'PLATFORM_ADMIN' ? selectedMasjid?.themeColor : activeProfile?.themeColor;
  const cachedThemeColor = (() => {
    try {
      return window.localStorage.getItem('iqama-admin-theme-color');
    } catch {
      return null;
    }
  })();
  useEffect(() => {
    if (!loadedThemeColor) return;
    try {
      window.localStorage.setItem('iqama-admin-theme-color', loadedThemeColor);
    } catch {
      // ignore storage errors
    }
  }, [loadedThemeColor]);
  const currentThemeColor = previewThemeColor ?? loadedThemeColor ?? cachedThemeColor;
  const themeStyle = useMemo(() => buildBrandThemeVars(currentThemeColor), [currentThemeColor]);

  // Portaled dialogs and sheets render under document.body, outside #admin-page.
  // Apply the active masjid theme at the document root while the admin shell is mounted.
  useEffect(() => {
    const root = document.documentElement;
    const previousDark = root.classList.contains('dark');
    const previousProperties = Object.keys(themeStyle).map((property) => ({
      property,
      value: root.style.getPropertyValue(property),
      priority: root.style.getPropertyPriority(property),
    }));

    root.classList.toggle('dark', resolvedDark);
    Object.entries(themeStyle).forEach(([property, value]) => {
      if (typeof value === 'string') root.style.setProperty(property, value);
    });

    return () => {
      root.classList.toggle('dark', previousDark);
      previousProperties.forEach(({ property, value, priority }) => {
        if (value) root.style.setProperty(property, value, priority);
        else root.style.removeProperty(property);
      });
    };
  }, [themeStyle, resolvedDark]);
  const currentMasjidStatus =
    principal.role === 'PLATFORM_ADMIN'
      ? selectedMasjid?.status
      : (activeProfile?.status ?? principal.masjidStatus);
  const rawLogoUrl =
    principal.role === 'PLATFORM_ADMIN' ? selectedMasjid?.logoUrl : activeProfile?.logoUrl;
  const currentLogoUrl =
    rawLogoUrl && currentMasjidStatus !== 'PENDING_APPROVAL' && currentMasjidStatus !== 'SUSPENDED'
      ? rawLogoUrl.startsWith('http')
        ? rawLogoUrl
        : new URL(rawLogoUrl, getConfig().baseUrl).toString()
      : null;
  const masjidInitial = (currentMasjidName.trim().slice(0, 1) || 'I').toUpperCase();

  const accountLabel = principal.displayName || principal.email;
  const initials = (accountLabel.slice(0, 1) || 'A').toUpperCase();
  const isRtl = i18n.dir(i18n.language) === 'rtl';

  function cycleColorMode() {
    const order: AdminColorMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(colorMode) + 1) % order.length]!;
    setColorMode(next);
  }

  async function handleSignOut() {
    await signOut();
    navigate('/admin', { replace: true });
  }

  return (
    <div
      id="admin-page"
      dir={i18n.dir(i18n.language)}
      style={themeStyle}
      className={[
        'flex min-h-screen bg-gray-50 text-gray-900 transition-colors',
        resolvedDark ? 'dark' : '',
      ].join(' ')}
    >
      {/* Desktop Sidebar */}
      <aside
        className={[
          'sticky top-0 hidden h-screen shrink-0 flex-col border-e border-gray-200 bg-white transition-[width] duration-200 ease-in-out lg:flex',
          sidebarCollapsed ? 'w-[84px]' : 'w-[272px]',
        ].join(' ')}
      >
        <div
          className={[
            'flex h-16 shrink-0 items-center border-b border-gray-200',
            sidebarCollapsed ? 'justify-center px-3' : 'px-5',
          ].join(' ')}
        >
          <BrandMark
            masjidName={currentMasjidName}
            slug={currentMasjidSlug}
            compact={sidebarCollapsed}
            logoUrl={currentLogoUrl}
          />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <AdminNav collapsed={sidebarCollapsed} />
        </div>

        <div className="border-t border-gray-200 p-3">
          <div
            className={[
              'flex items-center rounded-xl bg-gray-50 p-2.5',
              sidebarCollapsed ? 'justify-center' : 'gap-3',
            ].join(' ')}
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
            >
              {initials}
            </span>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">{accountLabel}</p>
                <p className="truncate text-xs text-gray-500">
                  {principal.role === 'PLATFORM_ADMIN'
                    ? 'Platform administrator'
                    : 'Masjid administrator'}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-e border-gray-200 bg-white shadow-theme-lg">
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200 px-5">
              <BrandMark
                masjidName={currentMasjidName}
                slug={currentMasjidSlug}
                logoUrl={currentLogoUrl}
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('admin.closeMenu')}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-5">
              <AdminNav onNavigate={() => setMobileMenuOpen(false)} />
            </div>

            <div className="space-y-2 border-t border-gray-200 p-4">
              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
                >
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">{accountLabel}</p>
                  <p className="truncate text-xs text-gray-500">
                    {principal.role === 'PLATFORM_ADMIN'
                      ? 'Platform administrator'
                      : 'Masjid administrator'}
                  </p>
                </div>
              </div>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <span aria-hidden="true" className={isRtl ? 'scale-x-[-1]' : undefined}>
                  ←
                </span>
                <span>{t('admin.back')}</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            {/* Left controls */}
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={t('admin.openMenu')}
                aria-expanded={mobileMenuOpen}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 6h16M4 12h16M4 18h10" />
                </svg>
              </button>

              {/* Desktop sidebar collapse toggle */}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={t('admin.toggleSidebar')}
                aria-pressed={sidebarCollapsed}
                className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:inline-flex"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 6h16M4 12h16M4 18h10" />
                </svg>
              </button>

              {/* Mobile brand */}
              <div className="flex min-w-0 items-center gap-2 lg:hidden">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-500 text-xs font-bold text-white">
                  {currentLogoUrl ? (
                    <img
                      src={currentLogoUrl}
                      alt=""
                      className="h-full w-full bg-white object-contain"
                    />
                  ) : (
                    masjidInitial
                  )}
                </span>
                <span className="truncate text-sm font-semibold text-gray-900">
                  {currentMasjidName}
                </span>
              </div>

              {/* Desktop Back to display link */}
              <Link
                to="/"
                aria-label={t('admin.backAria')}
                className="hidden min-h-[44px] items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:inline-flex"
              >
                <span aria-hidden="true" className={isRtl ? 'scale-x-[-1]' : undefined}>
                  ←
                </span>
                <span>{t('admin.back')}</span>
              </Link>
            </div>

            {/* Right controls */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              <NotificationBell />
              {principal.role === 'PLATFORM_ADMIN' && (
                <div className="hidden items-center sm:flex">
                  <select
                    aria-label="Active masjid"
                    value={activeMasjidId ?? ''}
                    onChange={(event) => {
                      const masjidId = event.target.value ? Number(event.target.value) : null;
                      setActiveMasjidId(masjidId);
                      const masjid = masjids.find((item) => item.id === masjidId);
                      if (masjid) setSavedMasjidSlug(masjid.slug);
                    }}
                    className="min-h-[40px] max-w-[220px] rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 shadow-theme-xs outline-none transition focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10"
                  >
                    {masjids.map((masjid) => (
                      <option key={masjid.id} value={masjid.id}>
                        {masjid.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Color mode segmented control (sm+) */}
              <div
                role="group"
                aria-label="Color theme"
                className="hidden items-center rounded-lg border border-gray-200 bg-gray-50 p-0.5 sm:inline-flex"
              >
                {COLOR_MODES.map((item) => {
                  const active = colorMode === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setColorMode(item.value)}
                      aria-label={item.label}
                      aria-pressed={active}
                      title={item.label}
                      className={[
                        'inline-flex h-9 w-9 items-center justify-center rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                        active
                          ? 'bg-white text-brand-500 shadow-theme-xs'
                          : 'text-gray-500 hover:text-gray-900',
                      ].join(' ')}
                    >
                      <ThemeModeIcon mode={item.value} />
                    </button>
                  );
                })}
              </div>

              {/* Mobile single-button theme cycle (< sm) */}
              <button
                type="button"
                onClick={cycleColorMode}
                aria-label={`Color theme: ${colorMode}`}
                title={`Theme: ${colorMode}`}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:hidden"
              >
                <ThemeModeIcon mode={colorMode} />
              </button>

              <button
                type="button"
                data-testid="lang-toggle"
                onClick={() => toggleLang()}
                aria-label={
                  i18n.language === 'ar' ? t('lang.switchToEnglish') : t('lang.switchToArabic')
                }
                title={
                  i18n.language === 'ar' ? t('lang.switchToEnglish') : t('lang.switchToArabic')
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <svg
                  className="h-4 w-4 text-gray-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
                </svg>
                <span>{i18n.language === 'ar' ? 'EN' : 'العربية'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <svg
                  className="hidden h-4 w-4 sm:block"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>{t('admin.signOut')}</span>
              </button>
            </div>
          </div>

          {/* Mobile-only Active Masjid Context Bar for Platform Admins */}
          {principal.role === 'PLATFORM_ADMIN' && masjids.length > 0 && (
            <div className="flex items-center gap-2 border-t border-gray-100 bg-gray-50/80 px-4 py-2 sm:hidden">
              <label
                htmlFor="mobile-active-masjid"
                className="shrink-0 text-xs font-medium text-gray-500"
              >
                Masjid
              </label>
              <select
                id="mobile-active-masjid"
                aria-label="Active masjid"
                value={activeMasjidId ?? ''}
                onChange={(event) => {
                  const masjidId = event.target.value ? Number(event.target.value) : null;
                  setActiveMasjidId(masjidId);
                  const masjid = masjids.find((item) => item.id === masjidId);
                  if (masjid) setSavedMasjidSlug(masjid.slug);
                }}
                className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10"
              >
                {masjids.map((masjid) => (
                  <option key={masjid.id} value={masjid.id}>
                    {masjid.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-screen-2xl flex-1 p-4 sm:p-6">
          {currentMasjidStatus === 'PENDING_APPROVAL' && (
            <div role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h2 className="text-sm font-semibold text-amber-900">
                {t('masjidStatus.pendingTitle')}
              </h2>
              <p className="mt-1 text-sm text-amber-800">{t('masjidStatus.pendingDescription')}</p>
            </div>
          )}
          {currentMasjidStatus === 'SUSPENDED' && (
            <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4">
              <h2 className="text-sm font-semibold text-rose-900">
                {t('masjidStatus.suspendedTitle')}
              </h2>
              <p className="mt-1 text-sm text-rose-800">{t('masjidStatus.suspendedDescription')}</p>
            </div>
          )}
          {principal.role === 'PLATFORM_ADMIN' &&
          !masjidsLoaded &&
          activeMasjidId === null &&
          !pathname.startsWith('/admin/platform') &&
          !pathname.startsWith('/admin/mcp') &&
          !pathname.startsWith('/admin/api-docs') ? (
            <div role="status" className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />
              <div className="h-40 animate-pulse rounded-2xl border border-gray-200 bg-white" />
              <span className="sr-only">Loading workspace…</span>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
