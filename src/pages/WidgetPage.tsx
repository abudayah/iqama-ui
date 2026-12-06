import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api/errors';
import { useActiveMasjid } from '../hooks/useActiveMasjid';
import { useSchedule } from '../hooks/useSchedule';
import { usePrayerContext } from '../hooks/usePrayerContext';
import { useSimulator } from '../hooks/useSimulator';
import { HeroBanner } from '../components/HeroBanner';
import { WidgetPrayerTable } from '../components/WidgetPrayerTable';

export function WidgetPage() {
  const { t } = useTranslation();
  const { masjidSlug } = useParams<{ masjidSlug?: string }>();
  const { activeMasjid, effectiveSlug, notFound } = useActiveMasjid(masjidSlug, {
    useSavedDefault: false,
  });

  const { simNow, simDateStr, simTomorrowStr, isSimulating } = useSimulator(activeMasjid?.timezone);

  const {
    data: todaySchedule,
    loading: todayLoading,
    error: todayError,
    refetch: refetchToday,
  } = useSchedule(simDateStr, effectiveSlug);

  const { data: tomorrowSchedule } = useSchedule(simTomorrowStr, effectiveSlug);

  const isMasjidNotFound =
    notFound ||
    (Boolean(masjidSlug) && todayError instanceof ApiError && todayError.status === 404);

  // Auto-retry on transient errors so unattended masjid TVs/embeds self-heal
  useEffect(() => {
    if (!todayError || isMasjidNotFound) return;
    const id = window.setInterval(() => void refetchToday(), 30_000);
    return () => window.clearInterval(id);
  }, [todayError, isMasjidNotFound, refetchToday]);

  const { nextPrayer, nextSchedule, countdown, countdownMode, hijriDay, hijriMonth, tick } =
    usePrayerContext(
      todaySchedule ?? null,
      tomorrowSchedule ?? null,
      isSimulating ? simNow : undefined,
    );

  return (
    <main
      id="widget-root"
      style={{ overflowX: 'hidden', height: '100dvh' }}
      className="w-full mx-auto flex flex-col"
    >
      {/* Hero — constrained to 28vh; inline style override targets the banner's hardcoded height */}
      <style>{`#widget-hero #prayer-hero-banner { height: 100% !important; }`}</style>
      <div id="widget-hero" className="shrink-0 overflow-hidden" style={{ height: '32vh' }}>
        <HeroBanner
          nextPrayer={nextPrayer}
          countdown={countdown}
          schedule={nextSchedule ?? todaySchedule ?? null}
          todaySchedule={todaySchedule ?? null}
          countdownMode={countdownMode}
          hijriDay={hijriDay}
          hijriMonth={hijriMonth}
          tick={tick}
          simulatedNow={isSimulating ? simNow : undefined}
          compact
        />
      </div>

      {/* Carved card — pulls up over the hero, fills all remaining height */}
      <div className="relative z-10 bg-white rounded-t-3xl -mt-6 shadow-[0_-4px_24px_rgba(0,0,0,0.15)] flex flex-col flex-1 min-h-0">
        {/* Loading skeleton */}
        {todayLoading && !isMasjidNotFound && (
          <div id="widget-loading" className="px-6 pt-6 pb-4">
            <div className="animate-pulse space-y-4" aria-label={t('widget.loading')}>
              <div className="h-6 bg-gray-200 rounded w-40" />
              <div className="h-4 bg-gray-200 rounded w-28" />
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl" />
              ))}
            </div>
          </div>
        )}

        {/* Not found state — non-interactive */}
        {isMasjidNotFound && (
          <div id="widget-not-found" className="px-6 pt-6">
            <div
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center"
              role="alert"
            >
              <p className="text-amber-900 text-sm font-medium">
                {t('masjidSwitcher.notFoundTitle')}
              </p>
              <p className="text-amber-800 text-xs mt-1">
                {t('masjidSwitcher.notFoundBody', { slug: masjidSlug ?? '' })}
              </p>
            </div>
          </div>
        )}

        {/* Error state — non-interactive, no retry button */}
        {todayError && !todayLoading && !isMasjidNotFound && (
          <div id="widget-error" className="px-6 pt-6">
            <div
              className="bg-red-50 border border-red-200 rounded-xl p-4 text-center"
              role="alert"
            >
              <p className="text-red-700 text-sm">{todayError.message ?? t('widget.error')}</p>
            </div>
          </div>
        )}

        {/* Prayer table — grows to fill remaining card height */}
        {todaySchedule && !todayLoading && !isMasjidNotFound && (
          <div id="widget-prayer-table" className="flex-1 min-h-0 flex flex-col">
            <WidgetPrayerTable
              todaySchedule={todaySchedule}
              tomorrowSchedule={tomorrowSchedule ?? null}
              nextPrayer={nextPrayer}
              nextSchedule={nextSchedule ?? null}
              countdownMode={countdownMode}
              tick={tick}
            />
          </div>
        )}

        {/* Widget footer */}
        <footer
          id="widget-footer"
          aria-label={t('widget.footerAria')}
          style={{ borderTop: '1px solid #f0f0f0' }}
          className="px-4 py-2.5 text-center shrink-0"
        >
          <p style={{ fontSize: '11px', color: '#999', letterSpacing: '0.02em' }}>
            {activeMasjid?.name && (
              <>
                <span style={{ color: '#555', fontWeight: 500 }}>{activeMasjid.name}</span>
                {' · '}
              </>
            )}
            {t('widget.footerMessage')} <span style={{ color: '#666' }}>iqama.theisbc.ca</span>
          </p>
        </footer>
      </div>
    </main>
  );
}
