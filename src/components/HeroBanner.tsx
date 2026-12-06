import { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { CountdownMode } from '../hooks/usePrayerContext';
import type { PrayerName, DailySchedule, CountdownState } from '../types/index';
import type { PrayerEvent } from '../logic/derive-next-prayer';
import { IslamicEventBanner } from './IslamicEventBanner';
import { getMoonPhase } from './moon-phase';
import { formatTime12 } from '../i18n/format-time';
import { getMasjidMinutesOfDay, parseMasjidTime } from '../logic/masjid-time';
import {
  HORIZON_PCT,
  buildMtnKeyframes,
  buildSkyKeyframes,
  computeCelestial,
  computeStarOpacity,
  interpolateMtn,
  interpolateSky,
} from './hero/sky-palette';
import { SkyAtmosphere } from './hero/SkyAtmosphere';
import { CelestialBodies } from './hero/CelestialBodies';
import { MountainLandscape } from './hero/MountainLandscape';
import { EventAccents } from './hero/EventAccents';

/** Prayers + sunrise + Eid prayers — anything that can be peeked */
export type PeekTarget = PrayerName | 'sunrise' | 'eid-prayer-1' | 'eid-prayer-2';

/* ─── Props ─────────────────────────────────────────────────────────────────── */
interface HeroBannerProps {
  nextPrayer: PrayerEvent | null;
  countdown: CountdownState;
  /** Schedule for the prayer being counted down to (may be tomorrow's) */
  schedule: DailySchedule | null;
  /** Today's schedule — used for sky/sun/moon anchor times */
  todaySchedule: DailySchedule | null;
  countdownMode: CountdownMode;
  hijriDay: number;
  hijriMonth: number;
  /** Tick counter from usePrayerContext — drives per-second re-render */
  tick: number;
  /** Optional simulated now (from simulator) */
  simulatedNow?: Date | undefined;
  /** Peeked target — when set, hero shows that target's countdown */
  peekPrayer?: PeekTarget | null;
  /** Schedule that contains the peeked target */
  peekSchedule?: DailySchedule | null;
  /** Optional label override for the peeked target (used for Eid prayer rows) */
  peekLabel?: string | null;
  /** Compact mode — reduces sun/moon size for wide/short banner layouts (e.g. widget) */
  compact?: boolean;
}

/* ─── Constants ─────────────────────────────────────────────────────────────── */
const PRAYER_LABEL_KEYS: Record<string, string> = {
  fajr: 'prayers.fajr',
  dhuhr: 'prayers.dhuhr',
  asr: 'prayers.asr',
  maghrib: 'prayers.maghrib',
  isha: 'prayers.isha',
  sunrise: 'prayers.sunrise',
  'eid-prayer-1': 'prayers.firstPrayer',
  'eid-prayer-2': 'prayers.secondPrayer',
};

/** Parse "HH:mm" into minutes-since-midnight */
function hhmm(s: string): number {
  const [h, m] = s.split(':').map(Number);
  return h! * 60 + m!;
}

/** Current time as minutes-since-midnight in the masjid's timezone */
function nowMinutes(now: Date, timeZone?: string): number {
  return getMasjidMinutesOfDay(now, timeZone);
}

/* ─── Component ─────────────────────────────────────────────────────────────── */
export function HeroBanner({
  nextPrayer,
  countdown,
  schedule,
  todaySchedule,
  countdownMode,
  hijriDay,
  hijriMonth,
  tick: _tick,
  simulatedNow,
  peekPrayer,
  peekSchedule,
  peekLabel,
  compact = false,
}: HeroBannerProps) {
  const { t } = useTranslation();
  const now = simulatedNow ?? new Date();
  const nowMin = nowMinutes(now, todaySchedule?.timezone ?? schedule?.timezone);

  /* ── Peek mode: override display with the peeked target's countdown ── */
  const isPeeking = !!peekPrayer && !!peekSchedule;
  const isEidPeek = peekPrayer === 'eid-prayer-1' || peekPrayer === 'eid-prayer-2';

  const peekTimeStr: string | null =
    isPeeking && peekSchedule
      ? peekPrayer === 'sunrise' || isEidPeek
        ? peekSchedule.sunrise
        : peekSchedule[peekPrayer as PrayerName].azan
      : null;

  const peekAzanMin: number | null = peekTimeStr !== null ? hhmm(peekTimeStr) : null;
  const skyMin = isPeeking && peekAzanMin !== null ? peekAzanMin : nowMin;

  /* ── Resolve anchor times from today's schedule ── */
  const fajrMin = todaySchedule ? hhmm(todaySchedule.fajr.azan) : 5 * 60;
  const sunriseMin = todaySchedule ? hhmm(todaySchedule.sunrise) : 6 * 60;
  const maghribMin = todaySchedule ? hhmm(todaySchedule.maghrib.azan) : 20 * 60;
  const ishaMin = todaySchedule ? hhmm(todaySchedule.isha.azan) : 21 * 60;

  /* ── Wrapper measurement for pixel-accurate circular moon star-mask & mobile sun arc ── */
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [bannerSize, setBannerSize] = useState({ width: 640, height: 300 });

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBannerSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = bannerSize.width < 560;

  /* ── Continuous sky, mountains, celestial body, and twilight star opacity ── */
  const skyKeyframes = buildSkyKeyframes(fajrMin, sunriseMin, maghribMin, ishaMin);
  const sky = interpolateSky(skyKeyframes, skyMin);

  const mtnKeyframes = buildMtnKeyframes(fajrMin, sunriseMin, maghribMin, ishaMin);
  const mtn = interpolateMtn(mtnKeyframes, skyMin);

  const celMin = isPeeking ? skyMin : nowMin;
  const cel = computeCelestial(celMin, fajrMin, sunriseMin, maghribMin, narrow);

  const starOpacity = computeStarOpacity(skyMin, fajrMin, sunriseMin, maghribMin, ishaMin);

  /* ── Prayer data — peek overrides default ── */
  const displayPrayer = isPeeking ? peekPrayer! : nextPrayer;
  const displaySchedule = isPeeking ? peekSchedule! : schedule;

  const displayCountdown: CountdownState =
    isPeeking && peekSchedule && peekTimeStr
      ? (() => {
          const targetDate = parseMasjidTime(peekSchedule.date, peekTimeStr, peekSchedule.timezone);
          const diffMs = targetDate.getTime() - now.getTime();
          if (diffMs <= 0) return { phase: 'done' as const, display: t('hero.allComplete') };
          const total = Math.floor(diffMs / 1000);
          const hh = Math.floor(total / 3600);
          const mm = Math.floor((total % 3600) / 60);
          const ss = total % 60;
          return {
            phase: 'to_azan' as const,
            display: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`,
          };
        })()
      : countdown;

  const prayerLabel =
    peekLabel ??
    (displayPrayer
      ? PRAYER_LABEL_KEYS[displayPrayer]
        ? t(PRAYER_LABEL_KEYS[displayPrayer]!)
        : displayPrayer
      : '—');

  const isNonAzanEvent = (p: typeof displayPrayer) =>
    p === 'sunrise' || p === 'eid-prayer-1' || p === 'eid-prayer-2';

  const azanTime: string | null = isPeeking
    ? peekTimeStr
    : displayPrayer && displaySchedule && !isNonAzanEvent(displayPrayer)
      ? (displaySchedule[displayPrayer as PrayerName]?.azan ?? null)
      : null;

  const iqamaTime: string | null =
    displayPrayer && displaySchedule && !isNonAzanEvent(displayPrayer)
      ? (displaySchedule[displayPrayer as PrayerName]?.iqama ?? null)
      : null;
  const localizedAzanTime = azanTime ? formatTime12(azanTime) : null;
  const localizedIqamaTime = iqamaTime ? formatTime12(iqamaTime) : null;

  /* ── Countdown display ── */
  const effectiveMode = isPeeking ? 'to_azan' : countdownMode;
  const isIqamaWindow = effectiveMode === 'to_iqama';
  const isDone = effectiveMode === 'done';

  const superTitle = isPeeking
    ? isEidPeek
      ? t('hero.eidPrayerIn')
      : peekPrayer === 'sunrise'
        ? t('hero.sunriseIn')
        : t('hero.azanIn')
    : displayPrayer === 'sunrise'
      ? t('hero.sunriseIn')
      : displayPrayer === 'eid-prayer-1' || displayPrayer === 'eid-prayer-2'
        ? t('hero.nextPrayer')
        : isIqamaWindow
          ? t('hero.timeUntilIqama')
          : t('hero.nextPrayer');

  const subLine = isPeeking
    ? azanTime
      ? t('hero.at', { prayer: prayerLabel, time: localizedAzanTime })
      : prayerLabel
    : isIqamaWindow
      ? iqamaTime
        ? t('hero.iqamaAt', { prayer: prayerLabel, time: localizedIqamaTime })
        : prayerLabel
      : displayPrayer === 'sunrise'
        ? azanTime
          ? t('hero.at', { prayer: prayerLabel, time: localizedAzanTime })
          : prayerLabel
        : azanTime
          ? t('hero.azanAt', { prayer: prayerLabel, time: localizedAzanTime })
          : prayerLabel;

  /* ── Moon phase & glow (scaled by illumination so new moon casts no halo) ── */
  const phase = getMoonPhase(hijriDay);
  const glowIntensity = phase.illumination;
  const glowAlpha = glowIntensity > 0 ? 0.14 + glowIntensity * 0.58 : 0;
  const glowFilter = `drop-shadow(0 0 ${(6 + glowIntensity * 24).toFixed(1)}px rgba(255,244,202,${glowAlpha.toFixed(2)}))`;

  /*
   * On first render the moon starts at the horizon and flips `moonReady` after
   * one frame so the CSS rise transition plays smoothly on mount.
   */
  const [moonReady, setMoonReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMoonReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const moonTopPct = moonReady ? cel.topPct : HORIZON_PCT;

  return (
    <div
      ref={wrapperRef}
      id="prayer-hero-banner"
      className="relative text-white"
      style={{
        height: 300,
        background: `linear-gradient(to bottom, ${sky.top}, ${sky.mid}, ${sky.bot})`,
      }}
      aria-label={t('hero.aria')}
    >
      {/*
       * ── Text content — stacked layout, pinned to the physical left ──
       * The sky scene composition (sun arc, mountains) is not mirrored in RTL,
       * so the countdown stays on the left in both directions.
       */}
      <div
        className="relative z-10 flex flex-col justify-start px-6 pt-8 max-w-xs ml-0 mr-auto text-left"
        style={{ textShadow: '0 2px 12px rgba(0,0,0,0.45)' }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
          {superTitle}
        </p>

        {isDone ? (
          <p className="text-5xl font-bold mt-1 tabular-nums leading-none tracking-tight">—</p>
        ) : (
          <p
            className="text-5xl font-bold mt-1 tabular-nums leading-none tracking-tight"
            aria-live="polite"
            aria-atomic="true"
          >
            <bdi dir="ltr">
              {displayCountdown.display.slice(0, 5)}
              <span className="text-2xl font-semibold opacity-70">
                &nbsp;:&nbsp;{displayCountdown.display.slice(6)}
              </span>
            </bdi>
          </p>
        )}

        <p className="text-sm font-semibold mt-2 text-white/90">{isDone ? '--' : subLine}</p>
      </div>

      {/* ── Landscape & celestial layers ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 1 }}>
        <SkyAtmosphere
          sky={sky}
          cel={cel}
          starOpacity={starOpacity}
          moonTopPct={moonTopPct}
          bannerWidth={bannerSize.width}
          bannerHeight={bannerSize.height}
          compact={compact}
        />

        <CelestialBodies
          cel={cel}
          moonTopPct={moonTopPct}
          phase={phase}
          glowFilter={glowFilter}
          isPeeking={isPeeking}
          compact={compact}
          narrow={narrow}
        />

        {/* Subtle top-left readability scrim above the sun so bright morning light never washes out text */}
        {cel.showSun && cel.opacity > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 55% 65% at 14% 28%, rgba(8, 15, 28, 0.22) 0%, transparent 72%)',
            }}
          />
        )}

        <MountainLandscape mtn={mtn} skyBot={sky.bot} rimColor={sky.rim} compact={compact} />

        <EventAccents
          hijriMonth={hijriMonth}
          hijriDay={hijriDay}
          starOpacity={starOpacity}
          compact={compact}
          narrow={narrow}
        />
      </div>

      {/* ── Islamic event greeting banner ── */}
      <IslamicEventBanner hijriMonth={hijriMonth} hijriDay={hijriDay} />
    </div>
  );
}
