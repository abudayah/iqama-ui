import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CopyButton } from '../CopyButton';
import { buildMasjidLinks } from '../../logic/masjid-links';

type PreviewTab = 'public' | 'widget';

interface WizardPreviewStepProps {
  slug: string;
  masjidName: string;
  onBack: () => void;
  onNext: () => void;
}

export function WizardPreviewStep({ slug, masjidName, onBack, onNext }: WizardPreviewStepProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<PreviewTab>('public');
  const [reloadKey, setReloadKey] = useState(0);

  const links = useMemo(() => buildMasjidLinks(slug, { masjidName }), [slug, masjidName]);
  const activeUrl = tab === 'public' ? links.publicUrl : links.widgetUrl;
  const iframePath =
    tab === 'public' ? `/${encodeURIComponent(slug)}` : `/widget/${encodeURIComponent(slug)}`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t('setupWizard.previewTitle')}</h2>
        <p className="mt-1 text-sm text-gray-600">{t('setupWizard.previewSubtitle')}</p>
      </div>

      {/* Connected segmented toggle */}
      <div
        role="tablist"
        aria-label={t('setupWizard.previewModeAria')}
        className="grid grid-cols-2 rounded-xl border border-gray-200 bg-gray-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'public'}
          onClick={() => setTab('public')}
          className={[
            'min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors',
            tab === 'public'
              ? 'bg-white text-gray-900 shadow-theme-xs'
              : 'text-gray-600 hover:text-gray-900',
          ].join(' ')}
        >
          {t('masjidLinks.publicPageLabel')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'widget'}
          onClick={() => setTab('widget')}
          className={[
            'min-h-[44px] rounded-lg px-3 text-sm font-medium transition-colors',
            tab === 'widget'
              ? 'bg-white text-gray-900 shadow-theme-xs'
              : 'text-gray-600 hover:text-gray-900',
          ].join(' ')}
        >
          {t('masjidLinks.widgetLabel')}
        </button>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <code dir="ltr" className="truncate font-mono text-xs text-gray-800">
          {activeUrl}
        </code>
        <div className="flex shrink-0 items-center gap-2">
          <CopyButton value={activeUrl} label={t('masjidLinks.copyPublicAria')} />
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="min-h-[44px] rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            {t('setupWizard.reloadPreview')}
          </button>
          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            {t('masjidLinks.openLink')}
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xs">
        <iframe
          key={`${tab}-${reloadKey}`}
          src={iframePath}
          title={tab === 'public' ? t('masjidLinks.publicPageLabel') : t('masjidLinks.widgetLabel')}
          className="h-[520px] w-full border-0"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] rounded-lg border border-gray-300 px-5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          {t('common.back')}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="min-h-[44px] rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600"
        >
          {t('setupWizard.continueToPublish')}
        </button>
      </div>
    </div>
  );
}
