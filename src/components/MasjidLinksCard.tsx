import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CopyButton } from './CopyButton';
import { buildMasjidLinks } from '../logic/masjid-links';
import type { PlatformMasjid } from '../services/platform-service';

interface MasjidLinksCardProps {
  slug: string;
  masjidName: string;
  status?: PlatformMasjid['status'];
  compact?: boolean;
}

function LinkRow({
  label,
  hint,
  url,
  copyAriaLabel,
  openLabel,
}: {
  label: string;
  hint: string;
  url: string;
  copyAriaLabel: string;
  openLabel: string;
}) {
  return (
    <div className="space-y-1.5">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        <p className="text-xs text-gray-500">{hint}</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <code
          dir="ltr"
          className="block min-h-[44px] flex-1 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-left font-mono text-xs text-gray-800"
        >
          {url}
        </code>
        <div className="flex shrink-0 items-center gap-2">
          <CopyButton value={url} label={copyAriaLabel} />
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {openLabel}
          </a>
        </div>
      </div>
    </div>
  );
}

export function MasjidLinksCard({
  slug,
  masjidName,
  status,
  compact = false,
}: MasjidLinksCardProps) {
  const { t } = useTranslation();

  const links = useMemo(() => buildMasjidLinks(slug, { masjidName }), [slug, masjidName]);

  const inactiveWarning =
    status === 'PENDING_APPROVAL'
      ? t('masjidLinks.inactiveWarningPending')
      : status === 'SUSPENDED'
        ? t('masjidLinks.inactiveWarningSuspended')
        : null;

  return (
    <section
      id={compact ? undefined : 'public-links'}
      aria-labelledby={compact ? undefined : 'masjid-links-heading'}
      className="scroll-mt-6 rounded-2xl border border-gray-200 bg-white"
    >
      <div className="border-b border-gray-200 px-5 py-4 sm:px-6">
        <h2
          id={compact ? undefined : 'masjid-links-heading'}
          className="text-base font-semibold text-gray-900"
        >
          {t('masjidLinks.title')}
        </h2>
        <p className="mt-0.5 text-xs text-gray-500">{t('masjidLinks.subtitle')}</p>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {inactiveWarning && (
          <output className="block rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
            {inactiveWarning}
          </output>
        )}

        <LinkRow
          label={t('masjidLinks.publicPageLabel')}
          hint={t('masjidLinks.publicPageHint')}
          url={links.publicUrl}
          copyAriaLabel={t('masjidLinks.copyPublicAria')}
          openLabel={t('masjidLinks.openLink')}
        />

        <LinkRow
          label={t('masjidLinks.widgetLabel')}
          hint={t('masjidLinks.widgetHint')}
          url={links.widgetUrl}
          copyAriaLabel={t('masjidLinks.copyWidgetAria')}
          openLabel={t('masjidLinks.openLink')}
        />

        {!compact && (
          <>
            <div className="space-y-1.5 border-t border-gray-100 pt-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">{t('masjidLinks.embedLabel')}</p>
                  <p className="text-xs text-gray-500">{t('masjidLinks.embedHint')}</p>
                </div>
                <CopyButton value={links.embedSnippet} label={t('masjidLinks.copyEmbedAria')} />
              </div>
              <pre
                dir="ltr"
                className="overflow-x-auto rounded-xl bg-gray-950 p-3.5 text-left font-mono text-xs leading-5 text-gray-100"
              >
                <code>{links.embedSnippet}</code>
              </pre>
            </div>

            <details className="rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-xs text-gray-700">
              <summary className="cursor-pointer select-none font-medium text-gray-800">
                {t('masjidLinks.tipsSummary')}
              </summary>
              <ul className="mt-2.5 list-disc space-y-1.5 ps-4 leading-5 text-gray-600">
                <li>{t('masjidLinks.tipWebsite')}</li>
                <li>{t('masjidLinks.tipTv')}</li>
                <li>{t('masjidLinks.tipPhone')}</li>
              </ul>
            </details>
          </>
        )}
      </div>
    </section>
  );
}
