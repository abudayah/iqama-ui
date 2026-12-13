import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../components/AdminAuthGate';
import { hasPermission } from '../logic/permissions';

export function AdminHelpPage() {
  const { t } = useTranslation();
  const { principal } = useAdminAuth();

  const canEditProfile = hasPermission(principal, 'masjid:profile:write');
  const canEditIqama = hasPermission(principal, 'masjid:iqama:write');

  const quickStartSteps = [
    {
      title: t('adminHelp.step1Title'),
      body: t('adminHelp.step1Body'),
      to: canEditProfile ? '/admin/masjid' : null,
      linkLabel: t('adminHelp.step1Link'),
    },
    {
      title: t('adminHelp.step2Title'),
      body: t('adminHelp.step2Body'),
      to: canEditIqama ? '/admin/iqama' : null,
      linkLabel: t('adminHelp.step2Link'),
    },
    {
      title: t('adminHelp.step3Title'),
      body: t('adminHelp.step3Body'),
      to: '/admin/schedule',
      linkLabel: t('adminHelp.step3Link'),
    },
    {
      title: t('adminHelp.step4Title'),
      body: t('adminHelp.step4Body'),
      to: canEditProfile ? '/admin/masjid#public-links' : null,
      linkLabel: t('adminHelp.step4Link'),
    },
  ];

  const concepts = [
    {
      title: t('adminHelp.rulesVsOverridesTitle'),
      body: t('adminHelp.rulesVsOverridesBody'),
    },
    {
      title: t('adminHelp.weeklyViewTitle'),
      body: t('adminHelp.weeklyViewBody'),
    },
    {
      title: t('adminHelp.ramadanEidTitle'),
      body: t('adminHelp.ramadanEidBody'),
    },
    {
      title: t('adminHelp.staffTitle'),
      body: t('adminHelp.staffBody'),
    },
  ];

  const displayItems = [
    {
      title: t('adminHelp.tvTitle'),
      body: t('adminHelp.tvBody'),
    },
    {
      title: t('adminHelp.embedTitle'),
      body: t('adminHelp.embedBody'),
    },
    {
      title: t('adminHelp.wrongTimesTitle'),
      body: t('adminHelp.wrongTimesBody'),
    },
  ];

  return (
    <section className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          {t('adminHelp.title')}
        </h1>
        <p className="mt-1 text-sm text-gray-500">{t('adminHelp.subtitle')}</p>
      </div>

      {/* Visual How-To Guide banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-900">{t('adminHelp.howToBannerTitle')}</p>
          <p className="mt-0.5 text-xs leading-5 text-brand-800">
            {t('adminHelp.howToBannerBody')}
          </p>
        </div>
        <Link
          to="/how-to"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-brand-500 px-4 text-xs font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {t('adminHelp.howToBannerLink')} →
        </Link>
      </div>

      {/* Quick start */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900">
            {t('adminHelp.quickStartTitle')}
          </h2>
          {canEditIqama && (
            <Link
              to="/admin/setup"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-brand-600 shadow-theme-xs transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              {t('setupWizard.openWizardLink')}
            </Link>
          )}
        </div>
        <ol className="mt-4 divide-y divide-gray-100">
          {quickStartSteps.map((step) => (
            <li
              key={step.title}
              className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">{step.title}</p>
                <p className="mt-0.5 text-xs leading-5 text-gray-600">{step.body}</p>
              </div>
              {step.to && (
                <Link
                  to={step.to}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-brand-600 shadow-theme-xs transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {step.linkLabel}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Key concepts */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-gray-900">{t('adminHelp.sectionsTitle')}</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {concepts.map((item) => (
            <div key={item.title} className="rounded-xl bg-gray-50 p-3.5">
              <dt className="text-sm font-medium text-gray-900">{item.title}</dt>
              <dd className="mt-1 text-xs leading-5 text-gray-600">{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Display & troubleshooting */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-gray-900">{t('adminHelp.tvAndEmbedTitle')}</h2>
        <dl className="mt-4 space-y-3">
          {displayItems.map((item) => (
            <div key={item.title} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
              <dt className="text-sm font-medium text-gray-900">{item.title}</dt>
              <dd className="mt-0.5 text-xs leading-5 text-gray-600">{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </section>
  );
}
