import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { HeroBanner } from './HeroBanner';
import { getMoonPhase } from './moon-phase';
import { computeStarOpacity, sunArc } from './hero/sky-palette';
import type { CountdownState, DailySchedule } from '../types';

function makeSchedule(): DailySchedule {
  return {
    date: '2027-06-15',
    hijri_date: 'Muharram 10, 1449',
    day_of_week: 'Tuesday',
    is_dst: false,
    fajr: { azan: '03:15', iqama: '04:05' },
    sunrise: '05:05',
    dhuhr: { azan: '13:15', iqama: '13:45' },
    asr: { azan: '17:30', iqama: '18:00' },
    maghrib: { azan: '21:20', iqama: '21:25' },
    isha: { azan: '23:00', iqama: '23:10' },
    metadata: { calculation_method: 'ISNA', has_overrides: false },
  };
}

const DEFAULT_COUNTDOWN: CountdownState = {
  phase: 'to_azan',
  display: '01:00:00',
};

describe('getMoonPhase spherical terminator math', () => {
  it('returns full moon with no shadowPath on Hijri day 15', () => {
    const p = getMoonPhase(15);
    expect(p.shadowSide).toBe('none');
    expect(p.shadowPath).toBeNull();
    expect(p.illumination).toBe(1);
    expect(p.opacity).toBe(1);
  });

  it('waxing illumination increases monotonically across days 1..14 with shadow on right', () => {
    let prevIllum = 0;
    for (let d = 1; d <= 14; d++) {
      const p = getMoonPhase(d);
      expect(p.shadowSide).toBe('right');
      expect(p.shadowPath).toMatch(/^M 50 4 A 46 46/);
      expect(p.illumination).toBeGreaterThan(prevIllum);
      prevIllum = p.illumination;
    }
  });

  it('waning illumination decreases monotonically across days 16..27 with shadow on left', () => {
    let prevIllum = 1;
    for (let d = 16; d <= 27; d++) {
      const p = getMoonPhase(d);
      expect(p.shadowSide).toBe('left');
      expect(p.shadowPath).toMatch(/^M 50 4 A 46 46/);
      expect(p.illumination).toBeLessThan(prevIllum);
      prevIllum = p.illumination;
    }
  });

  it('new moon days 28..30 have zero illumination and low opacity', () => {
    for (const d of [28, 29, 30]) {
      const p = getMoonPhase(d);
      expect(p.illumination).toBe(0);
      expect(p.shadowPath).toBeTruthy();
      expect(p.opacity).toBeLessThan(0.5);
    }
  });
});

describe('computeStarOpacity twilight curve', () => {
  const fajr = 3 * 60 + 15;
  const sunrise = 5 * 60 + 5;
  const maghrib = 21 * 60 + 20;
  const isha = 23 * 60;

  it('returns 1 during deep night and 0 during daytime', () => {
    expect(computeStarOpacity(2 * 60, fajr, sunrise, maghrib, isha)).toBe(1);
    expect(computeStarOpacity(23 * 60 + 30, fajr, sunrise, maghrib, isha)).toBe(1);
    expect(computeStarOpacity(13 * 60, fajr, sunrise, maghrib, isha)).toBe(0);
  });

  it('fades smoothly during dawn and dusk twilight and reaches full brightness 30m after Maghrib', () => {
    const dawnMid = computeStarOpacity(4 * 60, fajr, sunrise, maghrib, isha);
    const maghribExact = computeStarOpacity(maghrib, fajr, sunrise, maghrib, isha);
    const duskMid = computeStarOpacity(21 * 60 + 35, fajr, sunrise, maghrib, isha);
    const summerNight = computeStarOpacity(22 * 60, fajr, sunrise, maghrib, isha);
    expect(dawnMid).toBeGreaterThan(0);
    expect(dawnMid).toBeLessThan(1);
    expect(maghribExact).toBe(0);
    expect(duskMid).toBeGreaterThan(0.15);
    expect(duskMid).toBeLessThan(1);
    expect(summerNight).toBe(1);
  });

  it('shifts sunArc right of the countdown stack on narrow viewports', () => {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      expect(sunArc(t, true).leftPct).toBeGreaterThanOrEqual(64);
    }
  });
});

describe('HeroBanner upgraded SVG scene', () => {
  it('renders layered SVG sun and PNW mountains during daytime without stars or moon', () => {
    const schedule = makeSchedule();
    const { container } = render(
      <HeroBanner
        nextPrayer="dhuhr"
        countdown={DEFAULT_COUNTDOWN}
        schedule={schedule}
        todaySchedule={schedule}
        countdownMode="to_azan"
        hijriDay={10}
        hijriMonth={1}
        tick={0}
        simulatedNow={new Date('2027-06-15T11:30:00')}
      />,
    );

    expect(container.querySelector('#hero-sun-disc')).not.toBeNull();
    expect(container.querySelector('#hero-sun-corona')).not.toBeNull();
    expect(container.querySelector('#moon-phase-mask')).toBeNull();
    expect(container.querySelector('#hero-meteor-grad')).toBeNull();
    const mtnSvg = container.querySelector('svg[viewBox="0 0 1440 200"]');
    expect(mtnSvg).not.toBeNull();
    expect(mtnSvg?.getAttribute('overflow')).toBe('visible');
    expect(container.querySelector('#hb-grad-front')?.getAttribute('gradientUnits')).toBe(
      'userSpaceOnUse',
    );
  });

  it('renders shaded moon, Milky Way, and tapered meteors at night', () => {
    const schedule = makeSchedule();
    const { container } = render(
      <HeroBanner
        nextPrayer="fajr"
        countdown={DEFAULT_COUNTDOWN}
        schedule={schedule}
        todaySchedule={schedule}
        countdownMode="to_azan"
        hijriDay={10}
        hijriMonth={1}
        tick={0}
        simulatedNow={new Date('2027-06-15T23:30:00')}
      />,
    );

    expect(container.querySelector('#moon-phase-mask')).not.toBeNull();
    expect(container.querySelector('#hero-earthshine-grad')).not.toBeNull();
    expect(container.querySelector('#hero-moon-limb')).not.toBeNull();
    expect(container.querySelector('#hero-milky-way-a')).not.toBeNull();
    expect(container.querySelector('#hero-meteor-grad')).not.toBeNull();
    expect(container.querySelectorAll('polygon[fill="url(#hero-meteor-grad)"]').length).toBe(4);
    expect(container.querySelector('#hero-lantern-glow')).toBeNull();
  });

  it('still renders stars and meteors at night when todaySchedule is null (offline fallback)', () => {
    const { container } = render(
      <HeroBanner
        nextPrayer={null}
        countdown={DEFAULT_COUNTDOWN}
        schedule={null}
        todaySchedule={null}
        countdownMode="to_azan"
        hijriDay={10}
        hijriMonth={1}
        tick={0}
        simulatedNow={new Date('2027-06-15T22:00:00')}
      />,
    );

    expect(container.querySelector('#moon-phase-mask')).not.toBeNull();
    expect(container.querySelector('#hero-meteor-grad')).not.toBeNull();
    expect(container.querySelectorAll('polygon[fill="url(#hero-meteor-grad)"]').length).toBe(4);
    expect(container.querySelectorAll('circle').length).toBeGreaterThan(20);
  });

  it('renders subtle Ramadan lantern accent at night in month 9, but hides it in compact mode', () => {
    const schedule = makeSchedule();
    const { container, rerender } = render(
      <HeroBanner
        nextPrayer="fajr"
        countdown={DEFAULT_COUNTDOWN}
        schedule={schedule}
        todaySchedule={schedule}
        countdownMode="to_azan"
        hijriDay={15}
        hijriMonth={9}
        tick={0}
        simulatedNow={new Date('2027-06-15T23:30:00')}
      />,
    );

    expect(container.querySelector('#hero-lantern-glow')).not.toBeNull();

    rerender(
      <HeroBanner
        nextPrayer="fajr"
        countdown={DEFAULT_COUNTDOWN}
        schedule={schedule}
        todaySchedule={schedule}
        countdownMode="to_azan"
        hijriDay={15}
        hijriMonth={9}
        tick={0}
        simulatedNow={new Date('2027-06-15T23:30:00')}
        compact
      />,
    );

    expect(container.querySelector('#hero-lantern-glow')).toBeNull();
  });

  it('keeps new moon glow transparent while preserving drop-shadow filter', () => {
    const schedule = makeSchedule();
    const { container } = render(
      <HeroBanner
        nextPrayer="fajr"
        countdown={DEFAULT_COUNTDOWN}
        schedule={schedule}
        todaySchedule={schedule}
        countdownMode="to_azan"
        hijriDay={29}
        hijriMonth={12}
        tick={0}
        simulatedNow={new Date('2027-06-04T23:00:00')}
      />,
    );

    const moonDiv = container.querySelector<HTMLElement>('.hero-moon-wrapper');
    expect(moonDiv?.style.filter).toContain('drop-shadow');
    expect(moonDiv?.style.filter).toMatch(/rgba\(255,\s*244,\s*202,\s*0(?:\.0+)?\)/);
  });
});
