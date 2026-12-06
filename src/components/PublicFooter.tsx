import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LangToggle } from './LangToggle';
import type { PublicMasjid } from '../types/index';
import { buildMasjidDirectionsUrl } from '../logic/masjid-distance';

function ChevronIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export interface PublicFooterProps {
  activeMasjid?: PublicMasjid | null | undefined;
  onOpenSwitcher?: (() => void) | undefined;
  switcherOpen?: boolean | undefined;
}

function DirectionsIcon() {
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
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  );
}

function DownloadIcon() {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function PublicFooter({
  activeMasjid,
  onOpenSwitcher,
  switcherOpen = false,
}: PublicFooterProps = {}) {
  const { t } = useTranslation();
  const { canInstall, triggerInstall } = useInstallPrompt();
  const masjidLabel = activeMasjid?.name ?? t('footer.masjidName');
  const directionsUrl = buildMasjidDirectionsUrl(activeMasjid);
  const directionsAria = activeMasjid?.name
    ? t('footer.directionsToAria', { masjid: activeMasjid.name })
    : t('footer.directionsAria');

  return (
    <footer
      id="public-footer"
      className="mt-auto fixed bottom-0 left-0 right-0 md:relative z-50"
      aria-label={t('footer.aria')}
      style={{ background: '#ffffff', borderTop: '1px solid #f0f0f0' }}
    >
      <div className="max-w-lg mx-auto px-4 py-1 flex items-center justify-between gap-2">
        {onOpenSwitcher ? (
          <button
            type="button"
            onClick={onOpenSwitcher}
            aria-haspopup="dialog"
            aria-expanded={switcherOpen}
            aria-label={t('footer.switchMasjidAria', { masjid: masjidLabel })}
            className="min-h-[44px] flex items-center gap-1 min-w-0 max-w-[46%] text-start transition-colors hover:text-gray-700 cursor-pointer bg-transparent border-0 p-0"
            style={{ fontSize: '12px', color: '#666', letterSpacing: '0.01em' }}
          >
            <span className="truncate font-medium">{masjidLabel}</span>
            <ChevronIcon />
          </button>
        ) : (
          <span
            className="py-1.5 truncate"
            style={{ fontSize: '11px', color: '#999', letterSpacing: '0.02em' }}
          >
            {masjidLabel}
          </span>
        )}

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={directionsAria}
            className="min-h-[44px] flex items-center gap-1 transition-colors hover:text-gray-600"
            style={{
              fontSize: '11px',
              color: '#888',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              textDecoration: 'none',
            }}
          >
            <DirectionsIcon />
            <span>{t('footer.directions')}</span>
          </a>

          {canInstall && (
            <>
              <span style={{ width: 1, height: 10, background: '#ddd', display: 'inline-block' }} />
              <button
                onClick={() => void triggerInstall()}
                aria-label={t('footer.installAria')}
                className="flex items-center gap-1 transition-colors hover:text-gray-600 cursor-pointer"
                style={{
                  fontSize: '11px',
                  color: '#888',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                }}
              >
                <DownloadIcon />
                <span>{t('footer.install')}</span>
              </button>
            </>
          )}

          <span
            style={{ width: 1, height: 10, background: '#ddd', display: 'inline-block' }}
            aria-hidden="true"
          />
          <div className="flex items-center">
            <LangToggle />
          </div>
          <Link
            to="/admin"
            aria-label={t('footer.adminAria')}
            className="flex items-center transition-colors hover:text-gray-600 p-1"
            style={{
              color: '#888',
            }}
          >
            <GearIcon />
          </Link>
        </div>
      </div>
    </footer>
  );
}
