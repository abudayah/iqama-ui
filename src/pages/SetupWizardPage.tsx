import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../components/AdminAuthGate';
import { WizardPreviewStep } from '../components/setup-wizard/WizardPreviewStep';
import { WizardPublishStep } from '../components/setup-wizard/WizardPublishStep';
import { WizardRulesStep } from '../components/setup-wizard/WizardRulesStep';
import { useIqamaRules } from '../hooks/useIqamaRules';
import { markSetupWizardCompleted } from '../logic/suggested-iqama-rules';
import { fetchMasjidProfile, type MasjidProfile } from '../services/platform-service';

type WizardStep = 1 | 2 | 3;

export function SetupWizardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { activeMasjidId } = useAdminAuth();
  const { config, catalog, loading: rulesLoading, error: rulesError, refresh } = useIqamaRules();

  const [step, setStep] = useState<WizardStep>(1);
  const [profile, setProfile] = useState<MasjidProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    setProfileLoading(true);
    setProfileError('');
    fetchMasjidProfile()
      .then(setProfile)
      .catch((err: unknown) =>
        setProfileError(err instanceof Error ? err.message : t('setupWizard.loadFailed')),
      )
      .finally(() => setProfileLoading(false));
  }, [activeMasjidId, t]);

  function exitWizard() {
    markSetupWizardCompleted(activeMasjidId);
    if (activeMasjidId !== null) {
      try {
        sessionStorage.setItem(`iqama-setup-wizard-dismissed:${activeMasjidId}`, '1');
      } catch {
        // ignore storage errors
      }
    }
    navigate('/admin');
  }

  if (rulesLoading || profileLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4" role="status">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-gray-200" />
        <div className="h-64 animate-pulse rounded-2xl border border-gray-200 bg-white" />
        <span className="sr-only">{t('common.loading')}</span>
      </div>
    );
  }

  const loadError = rulesError || profileError;
  if (loadError || !config || !catalog || !profile) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700"
      >
        <p>{loadError || t('setupWizard.loadFailed')}</p>
        <button
          type="button"
          onClick={refresh}
          className="mt-3 min-h-[44px] rounded-lg border border-rose-300 bg-white px-4 text-xs font-medium text-rose-700 hover:bg-rose-50"
        >
          {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
            {t('setupWizard.pageTitle', { masjid: profile.name })}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t('setupWizard.pageSubtitle')}</p>
        </div>
        <button
          type="button"
          onClick={exitWizard}
          className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          {t('setupWizard.exitWizard')}
        </button>
      </div>

      {/* Step indicator */}
      <nav aria-label={t('setupWizard.progressAria')}>
        <ol className="grid grid-cols-3 gap-2 border-b border-gray-200 pb-4 text-sm">
          {[
            { num: 1 as const, label: t('setupWizard.step1Label') },
            { num: 2 as const, label: t('setupWizard.step2Label') },
            { num: 3 as const, label: t('setupWizard.step3Label') },
          ].map((item) => {
            const active = step === item.num;
            const done = step > item.num;
            return (
              <li
                key={item.num}
                className={[
                  'flex items-center gap-2 font-medium',
                  active ? 'text-brand-600' : done ? 'text-gray-900' : 'text-gray-400',
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                    active
                      ? 'bg-brand-500 text-white'
                      : done
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-200 text-gray-600',
                  ].join(' ')}
                >
                  {done ? '✓' : item.num}
                </span>
                <span className="truncate">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {step === 1 && (
        <WizardRulesStep
          config={config}
          catalog={catalog}
          masjidName={profile.name}
          onRefresh={refresh}
          onComplete={() => {
            markSetupWizardCompleted(activeMasjidId);
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <WizardPreviewStep
          slug={profile.slug}
          masjidName={profile.name}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <WizardPublishStep
          profile={profile}
          onBack={() => setStep(2)}
          onPublished={(updated) => {
            markSetupWizardCompleted(activeMasjidId);
            setProfile(updated);
          }}
        />
      )}
    </section>
  );
}
