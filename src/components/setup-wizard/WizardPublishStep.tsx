import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CopyButton } from '../CopyButton';
import { fetchPartnerMcpSetup, type PartnerMcpSetupInfo } from '../../services/mcp-service';
import { publishMasjid, type MasjidProfile } from '../../services/platform-service';
import { getConfig } from '../../store/config-store';

interface WizardPublishStepProps {
  profile: MasjidProfile;
  onBack: () => void;
  onPublished: (updated: MasjidProfile) => void;
}

export function WizardPublishStep({ profile, onBack, onPublished }: WizardPublishStepProps) {
  const { t } = useTranslation();
  const [mcpInfo, setMcpInfo] = useState<PartnerMcpSetupInfo | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(profile.status === 'ACTIVE');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPartnerMcpSetup()
      .then(setMcpInfo)
      .catch(() => undefined);
  }, []);

  const apiOrigin = useMemo(() => {
    const raw = getConfig().baseUrl || window.location.origin;
    return raw.replace(/\/+$/, '');
  }, []);

  const connectorUrl = mcpInfo
    ? mcpInfo.setupGuides.connectorUrl.split('<API_BASE_URL>').join(apiOrigin)
    : '';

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

      {/* Optional simplified Claude MCP setup */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {t('setupWizard.mcpOptionalTitle')}
            </h3>
            <p className="mt-1 text-sm text-gray-600">{t('setupWizard.mcpOptionalBody')}</p>
          </div>
          <Link
            to="/admin/partner-mcp"
            className="shrink-0 text-xs font-medium text-brand-600 hover:underline"
          >
            {t('setupWizard.mcpFullGuide')}
          </Link>
        </div>

        <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm text-gray-700">
          <li>{t('setupWizard.mcpStep1')}</li>
          <li>{t('setupWizard.mcpStep2')}</li>
          <li>{t('setupWizard.mcpStep3')}</li>
        </ol>

        {connectorUrl && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5">
            <code dir="ltr" className="break-all font-mono text-xs font-medium text-gray-900">
              {connectorUrl}
            </code>
            <CopyButton value={connectorUrl} label={t('partnerMcp.copyConnectorAria')} />
          </div>
        )}
      </section>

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
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/${encodeURIComponent(profile.slug)}`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              {t('setupWizard.viewPublicPage')}
            </Link>
            <Link
              to="/admin"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-emerald-300 bg-white px-5 text-sm font-medium text-emerald-900 transition-colors hover:bg-emerald-100/50"
            >
              {t('setupWizard.goToDashboard')}
            </Link>
          </div>
        </section>
      ) : (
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
            disabled={publishing}
            onClick={() => void handlePublish()}
            className="min-h-[44px] rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-xs transition-colors hover:bg-brand-600 disabled:opacity-50"
          >
            {publishing ? t('setupWizard.publishing') : t('setupWizard.publishButton')}
          </button>
        </div>
      )}
    </div>
  );
}
