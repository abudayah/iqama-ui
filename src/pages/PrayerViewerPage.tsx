import { useState, useRef, useCallback, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api/errors';
import type { DailySchedule } from '../types/index';
import type { PeekTarget } from '../components/HeroBanner';
import { useActiveMasjid } from '../hooks/useActiveMasjid';
import { useSchedule } from '../hooks/useSchedule';
import { usePrayerContext } from '../hooks/usePrayerContext';
import { useSimulator } from '../hooks/useSimulator';
import { OfflineBanner } from '../components/OfflineBanner';
import { PrayerTable } from '../components/PrayerTable';
import { HeroBanner } from '../components/HeroBanner';
import { SimulatorBanner } from '../components/SimulatorBanner';
import { PublicFooter } from '../components/PublicFooter';
import { MasjidSwitcherModal } from '../components/MasjidSwitcherModal';

const PEEK_DURATION_MS = 4_000;

export function PrayerViewerPage() {
  const { t } = useTranslation();
  const { masjidSlug } = useParams<{ masjidSlug?: string }>();
  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow'>('today');
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const {
    masjids,
    masjidsLoading,
    masjidsError,
    refetchMasjids,
    activeMasjid,
    effectiveSlug,
    notFound,
    selectMasjid,
    goToDefault,
  } = useActiveMasjid(masjidSlug, { useSavedDefault: true });

  useEffect(() => {
    document.title = activeMasjid?.name ? `${activeMasjid.name} — Iqama` : 'Iqama';
  }, [activeMasjid?.name]);

  /* ── Peek state ── */
  const [peekedPrayer, setPeekedPrayer] = useState<PeekTarget | null>(null);
  const [peekedSchedule, setPeekedSchedule] = useState<DailySchedule | null>(null);
  const [peekedLabel, setPeekedLabel] = useState<string | null>(null);
  const peekTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPeek = useCallback(() => {
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    setPeekedPrayer(null);
    setPeekedSchedule(null);
    setPeekedLabel(null);
  }, []);

  useEffect(
    () => () => {
      if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    },
    [],
  );

  const handleTabChange = useCallback(
    (tab: 'today' | 'tomorrow') => {
      clearPeek();
      setActiveTab(tab);
    },
    [clearPeek],
  );

  const handlePeek = useCallback(
    (prayer: PeekTarget, schedule: DailySchedule, label?: string) => {
      if (peekedPrayer === prayer) {
        if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
        setPeekedPrayer(null);
        setPeekedSchedule(null);
        setPeekedLabel(null);
        return;
      }
      if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
      setPeekedPrayer(prayer);
      setPeekedSchedule(schedule);
      setPeekedLabel(label ?? null);
      peekTimerRef.current = setTimeout(() => {
        setPeekedPrayer(null);
        setPeekedSchedule(null);
        setPeekedLabel(null);
      }, PEEK_DURATION_MS);
    },
    [peekedPrayer],
  );

  const { simNow, simDateStr, simTomorrowStr, isSimulating } = useSimulator(activeMasjid?.timezone);

  const {
    data: todaySchedule,
    loading: todayLoading,
    error: todayError,
    refetch: refetchToday,
  } = useSchedule(simDateStr, effectiveSlug);

  const {
    data: tomorrowSchedule,
    error: tomorrowError,
    refetch: refetchTomorrow,
  } = useSchedule(simTomorrowStr, effectiveSlug);

  const isMasjidNotFound =
    notFound ||
    (Boolean(masjidSlug) && todayError instanceof ApiError && todayError.status === 404);

  /* Single source of truth for all time-aware state */
  const { countdownMode, nextPrayer, nextSchedule, countdown, hijriDay, hijriMonth, tick } =
    usePrayerContext(todaySchedule, tomorrowSchedule, isSimulating ? simNow : undefined);

  const isLoading = todayLoading && !isMasjidNotFound;
  const error = activeTab === 'today' ? todayError : tomorrowError;
  const refetch = activeTab === 'today' ? refetchToday : refetchTomorrow;

  return (
    <div
      id="prayer-viewer-page"
      className="min-h-screen bg-gray-100 flex flex-col pb-[44px] md:pb-0"
    >
      <OfflineBanner />
      {isSimulating && <SimulatorBanner simDateStr={simDateStr} simNow={simNow} />}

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
        peekPrayer={peekedPrayer}
        peekSchedule={peekedSchedule}
        peekLabel={peekedLabel}
      />

      {/* Prayer list — overlaps the hero bottom edge */}
      <div
        id="prayer-list"
        className="flex-1 -mt-5 relative z-10 flex flex-col max-w-lg w-full mx-auto"
      >
        {/* Loading skeleton */}
        {isLoading && (
          <div className="bg-white rounded-t-3xl px-6 pt-6 pb-4">
            <div className="animate-pulse space-y-4" aria-label={t('prayerTable.loadingAria')}>
              <div className="h-6 bg-gray-200 rounded w-40" />
              <div className="h-4 bg-gray-200 rounded w-28" />
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl" />
              ))}
            </div>
          </div>
        )}

        {/* Not found state for unknown/inactive masjid slug */}
        {isMasjidNotFound && (
          <div className="bg-white rounded-t-3xl px-6 pt-6 pb-6">
            <div
              className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-center space-y-3"
              role="alert"
            >
              <h2 className="text-base font-semibold text-gray-900">
                {t('masjidSwitcher.notFoundTitle')}
              </h2>
              <p className="text-sm text-gray-600">
                {t('masjidSwitcher.notFoundBody', { slug: masjidSlug ?? '' })}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(true)}
                  className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-medium min-h-[44px] cursor-pointer"
                >
                  {t('masjidSwitcher.chooseAnother')}
                </button>
                <button
                  type="button"
                  onClick={goToDefault}
                  className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium min-h-[44px] cursor-pointer"
                >
                  {t('masjidSwitcher.goToDefault')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && !isMasjidNotFound && (
          <div className="bg-white rounded-t-3xl px-6 pt-6">
            <div
              className="bg-red-50 border border-red-200 rounded-xl p-4 text-center"
              role="alert"
            >
              <p className="text-red-700 text-sm mb-3">{error.message}</p>
              <button
                onClick={() => void refetch()}
                className="bg-red-600 text-white px-4 py-2 rounded text-sm min-h-[44px]"
              >
                {t('common.retry')}
              </button>
            </div>
          </div>
        )}

        {/* Prayer table — rendered once today's data is ready */}
        {todaySchedule && !isLoading && !isMasjidNotFound && (
          <PrayerTable
            todaySchedule={todaySchedule}
            tomorrowSchedule={tomorrowSchedule ?? null}
            nextPrayer={nextPrayer ?? null}
            nextSchedule={nextSchedule ?? null}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            countdownMode={countdownMode}
            tick={tick}
            onPeekPrayer={handlePeek}
            peekedPrayer={peekedPrayer}
            simulatedNow={isSimulating ? simNow : undefined}
          />
        )}
      </div>

      <PublicFooter
        activeMasjid={activeMasjid}
        onOpenSwitcher={() => setSwitcherOpen(true)}
        switcherOpen={switcherOpen}
      />

      <MasjidSwitcherModal
        open={switcherOpen}
        masjids={masjids}
        loading={masjidsLoading}
        error={masjidsError}
        activeMasjidSlug={activeMasjid?.slug}
        onSelect={selectMasjid}
        onRetry={() => void refetchMasjids()}
        onClose={() => setSwitcherOpen(false)}
      />
    </div>
  );
}
