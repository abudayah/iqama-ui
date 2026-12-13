import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CopyButton } from '../CopyButton';
import { fetchPartnerMcpSetup, type PartnerMcpSetupInfo } from '../../services/mcp-service';
import { publishMasjid, type MasjidProfile } from '../../services/platform-service';
import { buildMasjidLinks } from '../../logic/masjid-links';
import { getConfig } from '../../store/config-store';

interface WizardPublishStepProps {
  profile: MasjidProfile;
  onBack: () => void;
  onPublished: (updated: MasjidProfile) => void;
}

export function WizardPublishStep({ profile, onBack, onPublished }: WizardPublishStepProps) {
  const { t } = useTranslation();
  const [mcpInfo, setMcpInfo] = useState<PartnerMcpSetupInfo | null>(null);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [mcpLoading, setMcpLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(profile.status === 'ACTIVE');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mcpOpen || mcpInfo) return;
    setMcpLoading(true);
    fetchPartnerMcpSetup()
      .then(setMcpInfo)
      .catch(() => undefined)
      .finally(() => setMcpLoading(false));
  }, [mcpOpen, mcpInfo]);

  const apiOrigin = useMemo(() => {
    const raw = getConfig().baseUrl || window.location.origin;
    return raw.replace(/\/+$/, '');
  }, []);

  const connectorUrl = mcpInfo
    ? mcpInfo.setupGuides.connectorUrl.split('<API_BASE_URL>').join(apiOrigin)
    : '';
  const links = useMemo(
    () => buildMasjidLinks(profile.slug, { masjidName: profile.name }),
    [profile.name, profile.slug],
  );

  async function handlePublish() {
    setPublishing(true);
    setError('');
    try {
      const updated = await publishMasjid();
      setPublished(true);
      window.dispatchEvent(
        new CustomEvent<MasjidProfile>('masjid-profile-updated', { detail: updated }),
      );
      onPublished(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('setupWizard.publishFailed'));
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t('setupWizard.publishTitle')}</h2>
        <p className="mt-1 text-sm text-gray-600">{t('setupWizard.publishSubtitle')}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {published ? (
        <section
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6"
        >
          <h3 className="text-base font-semibold text-emerald-900">
            {t('setupWizard.publishedHeading', { masjid: profile.name })}
          </h3>
          <p className="mt-1 text-sm text-emerald-800">{t('setupWizard.publishedBody')}</p>
          <div className="mt-5 space-y-3">
            <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-emerald-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-600">
                  {t('setupWizard.publicLinkLabel')}
                </p>
                <code dir="ltr" className="block break-all text-xs text-gray-800">
                  {links.publicUrl}
                </code>
              </div>
              <CopyButton value={links.publicUrl} label={t('masjidLinks.copyPublicAria')} />
            </div>
            <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-emerald-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-600">
                  {t('setupWizard.tvWidgetLinkLabel')}
                </p>
                <code dir="ltr" className="block break-all text-xs text-gray-800">
                  {links.widgetUrl}
                </code>
              </div>
              <CopyButton value={links.widgetUrl} label={t('masjidLinks.copyWidgetAria')} />
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link
              to={links.publicPath}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-600"
            >
              {t('setupWizard.viewPublicPage')}
            </Link>
            <Link
              to="/admin"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-emerald-300 bg-white px-5 text-sm font-medium text-emerald-900 transition-colors duration-150 hover:bg-emerald-100/50"
            >
              {t('setupWizard.goToDashboard')}
            </Link>
          </div>
        </section>
      ) : (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] rounded-lg border border-gray-300 px-5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50"
          >
            {t('common.back')}
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={() => void handlePublish()}
            className="min-h-[44px] w-full rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-xs transition-colors duration-150 hover:bg-brand-600 disabled:opacity-50 sm:w-auto"
          >
            {publishing ? t('setupWizard.publishing') : t('setupWizard.publishButton')}
          </button>
        </div>
      )}

      <details
        className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
        onToggle={(event) => setMcpOpen(event.currentTarget.open)}
      >
        <summary className="min-h-[44px] cursor-pointer text-base font-semibold text-gray-900">
          {t('setupWizard.mcpOptionalTitle')}
        </summary>
        <div className="mt-3 space-y-4">
          <p className="text-sm text-gray-600">{t('setupWizard.mcpOptionalBody')}</p>
          <Link
            to="/admin/partner-mcp"
            className="inline-flex min-h-[44px] items-center font-medium text-brand-600 hover:underline"
          >
            {t('setupWizard.mcpFullGuide')}
          </Link>
          {connectorUrl && (
            <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <code dir="ltr" className="break-all font-mono text-xs font-medium text-gray-900">
                {connectorUrl}
              </code>
              <CopyButton value={connectorUrl} label={t('partnerMcp.copyConnectorAria')} />
            </div>
          )}
          {mcpLoading && <p className="text-sm text-gray-500">{t('common.loading')}</p>}
          <ol className="list-decimal space-y-2 ps-5 text-sm text-gray-700">
            <li>{t('setupWizard.mcpStep1')}</li>
            <li>{t('setupWizard.mcpStep2')}</li>
            <li>{t('setupWizard.mcpStep3')}</li>
          </ol>
        </div>
      </details>
    </div>
  );
}
