import { useRef, useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { DailySchedule, PrayerName } from '../types/index';
import type { PrayerEvent } from '../logic/derive-next-prayer';
import type { CountdownMode } from '../hooks/usePrayerContext';
import type { PeekTarget } from './HeroBanner';
import { PrayerRow } from './PrayerRow';
import { getIntlLocale } from '../i18n/locale';
import { formatHijriDate } from '../i18n/format-hijri-date';
import { parseMasjidTime } from '../logic/masjid-time';

interface PrayerTableProps {
  todaySchedule: DailySchedule;
  tomorrowSchedule: DailySchedule | null;
  /** The next prayer name — belongs to whichever schedule nextSchedule points to */
  nextPrayer: PrayerEvent | null;
  /** The schedule the next prayer belongs to (today or tomorrow) */
  nextSchedule: DailySchedule | null;
  activeTab: 'today' | 'tomorrow';
  onTabChange: (tab: 'today' | 'tomorrow') => void;
  /** Increments every second — forces isPast recalculation */
  tick?: number;
  /**
   * Current countdown phase from usePrayerContext.
   * When 'to_iqama', the nextPrayer row shows the "now" badge.
   */
  countdownMode?: CountdownMode;
  /** Called when a future prayer row is tapped */
  onPeekPrayer?:
    ((prayer: PeekTarget, schedule: DailySchedule, label?: string) => void) | undefined;
  /** Currently peeked prayer — used to highlight the row */
  peekedPrayer?: PeekTarget | null | undefined;
  /** Optional simulated "now" for past/future row calculations */
  simulatedNow?: Date | undefined;
}

const PRAYERS: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function formatDisplayDate(dateStr: string, locale: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year!, month! - 1, day!));
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function isPrayerPast(schedule: DailySchedule, prayer: PrayerName, now: Date): boolean {
  return parseMasjidTime(schedule.date, schedule[prayer].azan, schedule.timezone) <= now;
}

function isSunrisePast(schedule: DailySchedule, now: Date): boolean {
  return parseMasjidTime(schedule.date, schedule.sunrise, schedule.timezone) <= now;
}

/** Renders the prayer rows for a single day */
function DayRows({
  schedule,
  nextPrayer,
  isToday,
  countdownMode,
  tick: _tick,
  onPeekPrayer,
  peekedPrayer,
  simulatedNow,
}: {
  schedule: DailySchedule;
  nextPrayer: PrayerEvent | null;
  isToday: boolean;
  countdownMode: CountdownMode;
  tick: number;
  onPeekPrayer?:
    ((prayer: PeekTarget, schedule: DailySchedule, label?: string) => void) | undefined;
  peekedPrayer?: PeekTarget | null | undefined;
  simulatedNow?: Date | undefined;
}) {
  const { t } = useTranslation();
  const now = simulatedNow ?? new Date();

  // activePrayer: only applies when we're in the azan→iqama window (isToday only)
  const activePrayer: PrayerName | null =
    isToday &&
    countdownMode === 'to_iqama' &&
    nextPrayer !== null &&
    nextPrayer !== 'sunrise' &&
    nextPrayer !== 'eid-prayer-1' &&
    nextPrayer !== 'eid-prayer-2'
      ? (nextPrayer as PrayerName)
      : null;

  // isPast only applies to today's rows; tomorrow's rows are never dimmed
  const prayerIsPast = (prayer: PrayerName) =>
    isToday && isPrayerPast(schedule, prayer, now) && nextPrayer !== prayer;
  const sunriseIsPast = () => isToday && isSunrisePast(schedule, now) && nextPrayer !== 'sunrise';

  const canPeekPrayer = (prayer: PrayerName) =>
    !!onPeekPrayer && !isPrayerPast(schedule, prayer, now) && activePrayer !== prayer;

  const canPeekSunrise = () => !!onPeekPrayer && !isSunrisePast(schedule, now);

  return (
    <div className="px-3 pb-4 space-y-1">
      {/* Column labels for Azan / Iqama clarity */}
      <div
        className="flex items-center justify-between px-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400"
        aria-hidden="true"
      >
        <span />
        <div className="flex items-center gap-4">
          <span className="w-16 text-end">{t('common.azan')}</span>
          <span className="w-16 text-end">{t('common.iqama')}</span>
        </div>
      </div>

      {/* Fajr */}
      <PrayerRow
        name="fajr"
        entry={schedule.fajr}
        isNext={nextPrayer === 'fajr'}
        isActive={activePrayer === 'fajr'}
        isPast={prayerIsPast('fajr')}
        isPeeked={peekedPrayer === 'fajr'}
        onTap={canPeekPrayer('fajr') ? () => onPeekPrayer!('fajr', schedule) : undefined}
      />

      {/* Sunrise — treated like a prayer: highlights when next, dims when past */}
      <PrayerRow
        name="sunrise"
        entry={{ azan: schedule.sunrise }}
        isNext={nextPrayer === 'sunrise'}
        isActive={false}
        isPast={sunriseIsPast()}
        isPeeked={peekedPrayer === 'sunrise'}
        onTap={canPeekSunrise() ? () => onPeekPrayer!('sunrise', schedule) : undefined}
      />

      {/* Eid prayer rows — injected by backend when date is an Eid day */}
      {schedule.eid_prayer_1 && (
        <PrayerRow
          name="fajr"
          label={t('prayers.eid1')}
          isEid
          entry={{ azan: schedule.eid_prayer_1, iqama: '' }}
          isNext={nextPrayer === 'eid-prayer-1'}
          isActive={false}
          isPast={false}
          isPeeked={peekedPrayer === 'eid-prayer-1'}
          onTap={
            onPeekPrayer
              ? () =>
                  onPeekPrayer(
                    'eid-prayer-1',
                    { ...schedule, sunrise: schedule.eid_prayer_1! },
                    t('prayers.firstPrayer'),
                  )
              : undefined
          }
        />
      )}
      {schedule.eid_prayer_2 && (
        <PrayerRow
          name="fajr"
          label={t('prayers.eid2')}
          isEid
          entry={{ azan: schedule.eid_prayer_2, iqama: '' }}
          isNext={nextPrayer === 'eid-prayer-2'}
          isActive={false}
          isPast={false}
          isPeeked={peekedPrayer === 'eid-prayer-2'}
          onTap={
            onPeekPrayer
              ? () =>
                  onPeekPrayer(
                    'eid-prayer-2',
                    { ...schedule, sunrise: schedule.eid_prayer_2! },
                    t('prayers.secondPrayer'),
                  )
              : undefined
          }
        />
      )}

      {/* Remaining prayers */}
      {PRAYERS.filter((p) => p !== 'fajr').map((prayer) => {
        const isFridayDhuhr = prayer === 'dhuhr' && schedule.day_of_week === 'Friday';
        return (
          <PrayerRow
            key={prayer}
            name={prayer}
            {...(isFridayDhuhr ? { label: t('prayers.friday') } : {})}
            entry={schedule[prayer]}
            isNext={nextPrayer === prayer}
            isActive={activePrayer === prayer}
            isPast={prayerIsPast(prayer)}
            isPeeked={peekedPrayer === prayer}
            onTap={canPeekPrayer(prayer) ? () => onPeekPrayer!(prayer, schedule) : undefined}
          />
        );
      })}

      {/* Qiyam al-Layl row — injected by backend on Hijri days 20–29 of Ramadan */}
      {schedule.qiyam_time && (
        <PrayerRow
          name="isha"
          label={t('prayers.qiyam')}
          isQiyam
          entry={{ azan: schedule.qiyam_time, iqama: '' }}
          isNext={false}
          isActive={false}
          isPast={false}
          isPeeked={false}
        />
      )}
    </div>
  );
}

export function PrayerTable({
  todaySchedule,
  tomorrowSchedule,
  nextPrayer,
  nextSchedule,
  activeTab,
  onTabChange,
  tick = 0,
  countdownMode = 'done',
  onPeekPrayer,
  peekedPrayer,
  simulatedNow,
}: PrayerTableProps) {
  const { t, i18n } = useTranslation();
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  // Which panel owns the next prayer highlight
  const nextPrayerIsToday = nextSchedule === todaySchedule;
  const nextPrayerIsTomorrow = nextSchedule === tomorrowSchedule && tomorrowSchedule !== null;

  // Auto-switch tab when today's prayers are exhausted and next is tomorrow
  useEffect(() => {
    if (nextPrayerIsTomorrow) {
      onTabChange('tomorrow');
    } else if (nextPrayerIsToday) {
      onTabChange('today');
    }
    // Only re-run when the ownership changes, not on every onTabChange reference update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextPrayerIsToday, nextPrayerIsTomorrow]);

  const activeSchedule =
    activeTab === 'today' ? todaySchedule : (tomorrowSchedule ?? todaySchedule);

  /*
   * Base translate: today = 0, tomorrow = one panel over.
   * The strip is 200% wide and RTL flex lays the panels right-to-left, so the
   * offset that reveals "tomorrow" flips sign in Arabic.
   */
  const isRtl = i18n.language === 'ar';
  const baseTranslate = activeTab === 'today' ? 0 : isRtl ? 50 : -50;

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    startXRef.current = e.touches[0]?.clientX ?? null;
    setIsDragging(true);
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (startXRef.current === null) return;
      const dx = (e.touches[0]?.clientX ?? startXRef.current) - startXRef.current;
      const logicalDx = isRtl ? -dx : dx;

      const canGoLeft = activeTab === 'today' && tomorrowSchedule !== null;
      const canGoRight = activeTab === 'tomorrow';
      if (!canGoLeft && logicalDx < 0) return;
      if (!canGoRight && logicalDx > 0) return;

      setDragOffset(dx);
    },
    [activeTab, tomorrowSchedule, isRtl],
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (startXRef.current === null) return;
      const endX = e.changedTouches[0]?.clientX ?? startXRef.current;
      const dx = endX - startXRef.current;
      startXRef.current = null;
      setIsDragging(false);
      setDragOffset(0);

      const THRESHOLD = 50;
      const logicalDx = isRtl ? -dx : dx;
      if (logicalDx < -THRESHOLD && activeTab === 'today' && tomorrowSchedule) {
        onTabChange('tomorrow');
      } else if (logicalDx > THRESHOLD && activeTab === 'tomorrow') {
        onTabChange('today');
      }
    },
    [activeTab, tomorrowSchedule, onTabChange, isRtl],
  );

  const translateX = isDragging ? `calc(${baseTranslate}% + ${dragOffset}px)` : `${baseTranslate}%`;

  return (
    <div
      id="prayer-table"
      className="bg-white rounded-t-3xl shadow-sm overflow-hidden flex-1 flex flex-col"
    >
      {/* Header — date + Today/Tomorrow toggle */}
      <div
        id="prayer-table-header"
        className="flex items-center justify-between px-6 pt-6 pb-4 flex-shrink-0"
      >
        <div>
          <h3 className="text-l font-bold text-gray-900">
            <bdi dir="auto">{formatHijriDate(activeSchedule.hijri_date, i18n.language)}</bdi>
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            <bdi dir="auto">
              {formatDisplayDate(activeSchedule.date, getIntlLocale(i18n.language))}
            </bdi>
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex bg-gray-100 rounded-full p-1">
          <button
            onClick={() => onTabChange('today')}
            className={`text-sm font-semibold px-4 py-1.5 rounded-full transition-colors min-h-[32px] ${
              activeTab === 'today' ? 'bg-blue-100 text-blue-700' : 'text-gray-500'
            }`}
            aria-pressed={activeTab === 'today'}
          >
            {t('prayerTable.today')}
          </button>
          <button
            onClick={() => onTabChange('tomorrow')}
            className={`text-sm font-semibold px-4 py-1.5 rounded-full transition-colors min-h-[32px] ${
              activeTab === 'tomorrow' ? 'bg-blue-100 text-blue-700' : 'text-gray-500'
            }`}
            aria-pressed={activeTab === 'tomorrow'}
            disabled={!tomorrowSchedule}
          >
            {t('prayerTable.tomorrow')}
          </button>
        </div>
      </div>

      {/* Swipeable strip — two panels side by side, strip is 200% wide */}
      <div
        className="flex-1 overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex h-full"
          style={{
            width: '200%',
            transform: `translateX(${translateX})`,
            transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            willChange: 'transform',
          }}
        >
          {/* Today panel */}
          <div style={{ width: '50%' }}>
            <DayRows
              schedule={todaySchedule}
              nextPrayer={nextPrayerIsToday ? nextPrayer : null}
              isToday={true}
              countdownMode={countdownMode}
              tick={tick}
              onPeekPrayer={onPeekPrayer}
              peekedPrayer={peekedPrayer}
              simulatedNow={simulatedNow}
            />
          </div>

          {/* Tomorrow panel */}
          <div style={{ width: '50%' }}>
            {tomorrowSchedule ? (
              <DayRows
                schedule={tomorrowSchedule}
                nextPrayer={nextPrayerIsTomorrow ? nextPrayer : null}
                isToday={false}
                countdownMode="done"
                tick={tick}
                onPeekPrayer={onPeekPrayer}
                peekedPrayer={peekedPrayer}
                simulatedNow={simulatedNow}
              />
            ) : (
              <div className="px-6 py-8 text-center text-gray-400 text-sm">
                {t('prayerTable.loadingTomorrow')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
