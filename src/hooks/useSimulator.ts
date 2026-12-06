/**
 * useSimulator
 *
 * Reads optional URL params to simulate a specific date/time:
 *   ?sim_date=YYYY-MM-DD          — override the date (defaults to today)
 *   ?sim_time=HH:mm               — override the time (defaults to current time)
 *
 * Both params are optional and independent. You can simulate just the date,
 * just the time, or both together.
 *
 * Returns:
 *   - simNow:       the effective Date object (real or simulated)
 *   - simDateStr:   YYYY-MM-DD for "today" in the simulation
 *   - simTomorrowStr: YYYY-MM-DD for "tomorrow" in the simulation
 *   - isSimulating: true when any sim param is active
 */
import { useEffect, useMemo, useState } from 'react';
import { getMasjidDateStr, getMasjidMinutesOfDay, parseMasjidTime } from '../logic/masjid-time';

export interface SimulatorState {
  simNow: Date;
  simDateStr: string;
  simTomorrowStr: string;
  isSimulating: boolean;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d! + days));
  const ny = dt.getUTCFullYear();
  const nm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function useSimulator(timeZone?: string): SimulatorState {
  const params = new URLSearchParams(window.location.search);
  const rawDate = params.get('sim_date') ?? '';
  const rawTime = params.get('sim_time') ?? '';

  const hasDate = DATE_RE.test(rawDate);
  const hasTime = TIME_RE.test(rawTime);
  const isSimulating = hasDate || hasTime;

  const [todayStr, setTodayStr] = useState(() => getMasjidDateStr(new Date(), timeZone));

  // Keep todayStr accurate across masjid midnight on long-running displays
  useEffect(() => {
    if (hasDate) return;
    setTodayStr(getMasjidDateStr(new Date(), timeZone));
    const id = window.setInterval(() => {
      const next = getMasjidDateStr(new Date(), timeZone);
      setTodayStr((prev) => (prev === next ? prev : next));
    }, 30_000);
    return () => window.clearInterval(id);
  }, [hasDate, timeZone]);

  const simDateStr = hasDate ? rawDate : todayStr;
  const simTomorrowStr = addDays(simDateStr, 1);

  const simNow = useMemo(() => {
    if (hasTime) {
      return parseMasjidTime(simDateStr, rawTime, timeZone);
    }
    if (hasDate) {
      const mins = Math.floor(getMasjidMinutesOfDay(new Date(), timeZone));
      const hh = String(Math.floor(mins / 60) % 24).padStart(2, '0');
      const mm = String(mins % 60).padStart(2, '0');
      return parseMasjidTime(simDateStr, `${hh}:${mm}`, timeZone);
    }
    return new Date();
  }, [hasDate, hasTime, rawTime, simDateStr, timeZone]);

  return { simNow, simDateStr, simTomorrowStr, isSimulating };
}
