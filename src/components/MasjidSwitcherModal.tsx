import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { PublicMasjid } from '../types/index';
import { getConfig } from '../store/config-store';
import { rankMasjids, resolveMasjidLogoUrl } from '../logic/masjid-distance';
import { useUserLocation } from '../hooks/useUserLocation';
import { useModalA11y } from '../hooks/useModalA11y';
import { submitMasjidOnboardingRequest } from '../services/platform-service';

export interface MasjidSwitcherModalProps {
  open: boolean;
  masjids: PublicMasjid[];
  loading: boolean;
  error: Error | null;
  activeMasjidSlug?: string | undefined;
  onSelect: (masjid: PublicMasjid) => void;
  onRetry: () => void;
  onClose: () => void;
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function PinIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function MasjidAvatar({ masjid, baseUrl }: { masjid: PublicMasjid; baseUrl: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedUrl = resolveMasjidLogoUrl(masjid.logoUrl, baseUrl);
  const initial = masjid.name.trim().charAt(0).toUpperCase() || 'M';

  if (resolvedUrl && !imgFailed) {
    return (
      <div className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
        <img
          src={resolvedUrl}
          alt=""
          className="w-full h-full object-contain p-1"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-semibold text-sm text-white"
      style={{ backgroundColor: masjid.themeColor || '#0d9488' }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}

function DialogBody({
  masjids,
  loading,
  error,
  activeMasjidSlug,
  onSelect,
  onRetry,
  onClose,
}: Omit<MasjidSwitcherModalProps, 'open'>) {
  const { t } = useTranslation();
  const dialogRef = useModalA11y(onClose);
  const [query, setQuery] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [requestName, setRequestName] = useState('');
  const [requestAddress, setRequestAddress] = useState('');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestState, setRequestState] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle',
  );
  const { coords, status: locationStatus } = useUserLocation(true);
  const baseUrl = getConfig().baseUrl;

  const ranked = useMemo(() => rankMasjids(masjids, coords), [masjids, coords]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ranked;
    return ranked.filter(
      ({ masjid }) =>
        masjid.name.toLowerCase().includes(q) ||
        (masjid.address ?? '').toLowerCase().includes(q) ||
        masjid.slug.toLowerCase().includes(q),
    );
  }, [ranked, query]);

  const formatDistance = (km: number): string => {
    if (km < 1) {
      return t('masjidSwitcher.distanceM', { value: Math.max(50, Math.round(km * 1000)) });
    }
    const rounded = km < 10 ? km.toFixed(1) : Math.round(km).toString();
    return t('masjidSwitcher.distanceKm', { value: rounded });
  };

  const normalizedActiveSlug = activeMasjidSlug?.trim().toLowerCase();

  async function handleOnboardingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequestState('submitting');
    try {
      await submitMasjidOnboardingRequest({
        masjidName: requestName,
        address: requestAddress,
        adminEmail: requestEmail,
      });
      setRequestState('success');
    } catch {
      setRequestState('error');
    }
  }

  return (
    <div
      data-modal-root
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="masjid-switcher-title"
        tabIndex={-1}
        className="w-full max-w-md bg-white rounded-t-3xl md:rounded-2xl shadow-2xl flex flex-col max-h-[82dvh] overflow-hidden outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-gray-100 shrink-0">
          <h2 id="masjid-switcher-title" className="text-base font-semibold text-gray-900">
            {t('masjidSwitcher.title')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('masjidSwitcher.closeAria')}
            className="min-h-[44px] min-w-[44px] -me-2 flex items-center justify-center rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Search + location status */}
        {(masjids.length > 4 || locationStatus === 'loading' || locationStatus === 'denied') && (
          <div className="px-5 pt-3 pb-2 space-y-2 shrink-0">
            {masjids.length > 4 && (
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-gray-400">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('masjidSwitcher.searchPlaceholder')}
                  aria-label={t('masjidSwitcher.searchAria')}
                  className="w-full min-h-[44px] ps-9 pe-3 py-2 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl placeholder:text-gray-400 focus:bg-white focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            )}

            {locationStatus === 'loading' && (
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <PinIcon size={12} />
                <span>{t('masjidSwitcher.locating')}</span>
              </p>
            )}
            {locationStatus === 'denied' && (
              <p className="text-xs text-gray-500">{t('masjidSwitcher.locationDenied')}</p>
            )}
          </div>
        )}

        {/* List body */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          {loading && masjids.length === 0 && (
            <div className="space-y-2 p-2" aria-label={t('masjidSwitcher.loading')}>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          )}

          {error && masjids.length === 0 && !loading && (
            <div className="p-4 text-center space-y-3" role="alert">
              <p className="text-sm text-red-700">{t('masjidSwitcher.loadFailed')}</p>
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-medium cursor-pointer"
              >
                {t('common.retry')}
              </button>
            </div>
          )}

          {!loading && filtered.length === 0 && masjids.length > 0 && (
            <p className="py-8 text-center text-sm text-gray-500">{t('masjidSwitcher.empty')}</p>
          )}

          {filtered.length > 0 && (
            <ul className="space-y-1.5">
              {filtered.map(({ masjid, distanceKm, isNearest }) => {
                const isSelected = normalizedActiveSlug === masjid.slug.toLowerCase();
                return (
                  <li key={masjid.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(masjid);
                        onClose();
                      }}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`w-full min-h-[56px] px-3 py-2.5 rounded-2xl flex items-center gap-3 text-start transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-teal-50/70 border-teal-200'
                          : 'bg-white border-transparent hover:bg-gray-50'
                      }`}
                    >
                      <MasjidAvatar masjid={masjid} baseUrl={baseUrl} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-900 truncate">
                            {masjid.name}
                          </span>
                          {isNearest && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                              <PinIcon size={10} />
                              {t('masjidSwitcher.nearest')}
                            </span>
                          )}
                        </div>

                        {(masjid.address || distanceKm !== null) && (
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                            {masjid.address && <span className="truncate">{masjid.address}</span>}
                            {masjid.address && distanceKm !== null && (
                              <span aria-hidden="true">·</span>
                            )}
                            {distanceKm !== null && (
                              <span className="shrink-0 font-medium text-gray-600">
                                {formatDistance(distanceKm)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {isSelected && (
                        <span
                          className="text-teal-600 shrink-0"
                          aria-label={t('masjidSwitcher.selected')}
                        >
                          <CheckIcon />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="shrink-0 border-t border-gray-100 px-5 py-3">
          {!showOnboarding ? (
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="min-h-[44px] w-full rounded-xl border border-dashed border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-teal-400 hover:bg-teal-50/50"
            >
              {t('masjidOnboarding.ctaButton')}
            </button>
          ) : requestState === 'success' ? (
            <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
              <p className="font-semibold">{t('masjidOnboarding.successTitle')}</p>
              <p className="mt-1">{t('masjidOnboarding.successBody')}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 min-h-[44px] px-2 font-semibold underline"
              >
                {t('masjidOnboarding.done')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleOnboardingSubmit} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">
                  {t('masjidOnboarding.formTitle')}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowOnboarding(false)}
                  className="min-h-[44px] px-2 text-xs font-medium text-gray-500 hover:text-gray-800"
                >
                  {t('common.back')}
                </button>
              </div>
              <input
                required
                minLength={2}
                maxLength={120}
                value={requestName}
                onChange={(e) => setRequestName(e.target.value)}
                placeholder={t('masjidOnboarding.masjidNamePlaceholder')}
                aria-label={t('masjidOnboarding.masjidNamePlaceholder')}
                className="min-h-11 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
              <input
                required
                minLength={5}
                maxLength={300}
                value={requestAddress}
                onChange={(e) => setRequestAddress(e.target.value)}
                placeholder={t('masjidOnboarding.addressPlaceholder')}
                aria-label={t('masjidOnboarding.addressPlaceholder')}
                className="min-h-11 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
              <input
                required
                type="email"
                maxLength={254}
                value={requestEmail}
                onChange={(e) => setRequestEmail(e.target.value)}
                placeholder={t('masjidOnboarding.adminEmailPlaceholder')}
                aria-label={t('masjidOnboarding.adminEmailPlaceholder')}
                className="min-h-11 w-full rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
              {requestState === 'error' && (
                <p role="alert" className="text-xs text-red-600">
                  {t('masjidOnboarding.submitError')}
                </p>
              )}
              <button
                type="submit"
                disabled={requestState === 'submitting'}
                className="min-h-11 w-full rounded-lg bg-gray-900 px-4 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
              >
                {requestState === 'submitting'
                  ? t('masjidOnboarding.submitting')
                  : t('masjidOnboarding.submitButton')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function MasjidSwitcherModal(props: MasjidSwitcherModalProps) {
  if (!props.open) return null;
  return createPortal(<DialogBody {...props} />, document.body);
}
