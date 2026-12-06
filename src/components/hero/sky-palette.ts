/**
 * Continuous sky, mountain, atmospheric haze, and celestial position math
 * for HeroBanner. All times are minutes-since-midnight in the masjid's timezone.
 */

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

export function lerpColor(c1: string, c2: string, t: number): string {
  const parse = (hex: string) => {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as [number, number, number];
  };
  const [r1, g1, b1] = parse(c1);
  const [r2, g2, b2] = parse(c2);
  const r = Math.round(lerp(r1!, r2!, t));
  const g = Math.round(lerp(g1!, g2!, t));
  const b = Math.round(lerp(b1!, b2!, t));
  return `rgb(${r},${g},${b})`;
}

export interface SkyKeyframe {
  t: number;
  top: string;
  mid: string;
  bot: string;
  cloud: string;
  cloudOpacity: number;
  rim: string;
  glow: string;
  glowOpacity: number;
}

export function buildSkyKeyframes(
  fajrMin: number,
  sunriseMin: number,
  maghribMin: number,
  ishaMin: number,
): SkyKeyframe[] {
  const solarNoon = (sunriseMin + maghribMin) / 2;
  const goldenStart = maghribMin - 35;
  const duskEnd = maghribMin + 40;

  return [
    {
      t: 0,
      top: '#09121e',
      mid: '#112131',
      bot: '#1a2f40',
      cloud: '#64748b',
      cloudOpacity: 0.05,
      rim: '#93c5fd',
      glow: '#38bdf8',
      glowOpacity: 0.08,
    },
    {
      t: fajrMin,
      top: '#1e1635',
      mid: '#523859',
      bot: '#9c6f78',
      cloud: '#e2a3b7',
      cloudOpacity: 0.16,
      rim: '#f9a8d4',
      glow: '#fb923c',
      glowOpacity: 0.22,
    },
    {
      t: sunriseMin,
      top: '#195d8c',
      mid: '#d98462',
      bot: '#f5be78',
      cloud: '#fde68a',
      cloudOpacity: 0.22,
      rim: '#fed7aa',
      glow: '#fbbf24',
      glowOpacity: 0.45,
    },
    {
      t: sunriseMin + 35,
      top: '#2474aa',
      mid: '#4aa7d8',
      bot: '#78d2ea',
      cloud: '#ffffff',
      cloudOpacity: 0.18,
      rim: '#bae6fd',
      glow: '#fef08a',
      glowOpacity: 0.26,
    },
    {
      t: solarNoon,
      top: '#1667a0',
      mid: '#3999cb',
      bot: '#64c6e6',
      cloud: '#ffffff',
      cloudOpacity: 0.17,
      rim: '#e0f2fe',
      glow: '#fef9c3',
      glowOpacity: 0.24,
    },
    {
      t: goldenStart,
      top: '#263a52',
      mid: '#ce7c58',
      bot: '#f2a26b',
      cloud: '#fed7aa',
      cloudOpacity: 0.22,
      rim: '#fdba74',
      glow: '#fb923c',
      glowOpacity: 0.42,
    },
    {
      t: maghribMin,
      top: '#222845',
      mid: '#a84f6e',
      bot: '#ec736b',
      cloud: '#fda4af',
      cloudOpacity: 0.22,
      rim: '#fca5a5',
      glow: '#f97316',
      glowOpacity: 0.46,
    },
    {
      t: duskEnd,
      top: '#13162b',
      mid: '#271a3b',
      bot: '#432142',
      cloud: '#94a3b8',
      cloudOpacity: 0.09,
      rim: '#c4b5fd',
      glow: '#a855f7',
      glowOpacity: 0.14,
    },
    {
      t: ishaMin,
      top: '#09121e',
      mid: '#112131',
      bot: '#1a2f40',
      cloud: '#64748b',
      cloudOpacity: 0.05,
      rim: '#93c5fd',
      glow: '#38bdf8',
      glowOpacity: 0.08,
    },
    {
      t: 24 * 60,
      top: '#09121e',
      mid: '#112131',
      bot: '#1a2f40',
      cloud: '#64748b',
      cloudOpacity: 0.05,
      rim: '#93c5fd',
      glow: '#38bdf8',
      glowOpacity: 0.08,
    },
  ];
}

export interface SkySample {
  top: string;
  mid: string;
  bot: string;
  cloud: string;
  cloudOpacity: number;
  rim: string;
  glow: string;
  glowOpacity: number;
}

export function interpolateSky(keyframes: SkyKeyframe[], t: number): SkySample {
  let lo = keyframes[0]!;
  let hi = keyframes[keyframes.length - 1]!;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (t >= keyframes[i]!.t && t <= keyframes[i + 1]!.t) {
      lo = keyframes[i]!;
      hi = keyframes[i + 1]!;
      break;
    }
  }
  const span = hi.t - lo.t;
  const frac = span > 0 ? (t - lo.t) / span : 0;
  return {
    top: lerpColor(lo.top, hi.top, frac),
    mid: lerpColor(lo.mid, hi.mid, frac),
    bot: lerpColor(lo.bot, hi.bot, frac),
    cloud: lerpColor(lo.cloud, hi.cloud, frac),
    cloudOpacity: lerp(lo.cloudOpacity, hi.cloudOpacity, frac),
    rim: lerpColor(lo.rim, hi.rim, frac),
    glow: lerpColor(lo.glow, hi.glow, frac),
    glowOpacity: lerp(lo.glowOpacity, hi.glowOpacity, frac),
  };
}

export interface MtnKeyframe {
  t: number;
  backTop: string;
  backBot: string;
  midTop: string;
  midBot: string;
  frtTop: string;
  frtBot: string;
}

export function buildMtnKeyframes(
  fajrMin: number,
  sunriseMin: number,
  maghribMin: number,
  ishaMin: number,
): MtnKeyframe[] {
  const goldenStart = maghribMin - 35;
  const duskEnd = maghribMin + 40;
  return [
    {
      t: 0,
      backTop: '#1d2838',
      backBot: '#0f1722',
      midTop: '#141d2a',
      midBot: '#090f17',
      frtTop: '#0d141d',
      frtBot: '#03060a',
    },
    {
      t: fajrMin,
      backTop: '#4a3d58',
      backBot: '#272033',
      midTop: '#362e45',
      midBot: '#191624',
      frtTop: '#242130',
      frtBot: '#0b0e16',
    },
    {
      t: sunriseMin + 35,
      backTop: '#567899',
      backBot: '#2c4157',
      midTop: '#385673',
      midBot: '#1a2938',
      frtTop: '#24364a',
      frtBot: '#0d1520',
    },
    {
      t: goldenStart,
      backTop: '#6b5548',
      backBot: '#392b23',
      midTop: '#4a392e',
      midBot: '#221811',
      frtTop: '#2e221a',
      frtBot: '#0e0a07',
    },
    {
      t: maghribMin,
      backTop: '#4a374d',
      backBot: '#271b2b',
      midTop: '#352439',
      midBot: '#180f1d',
      frtTop: '#221726',
      frtBot: '#0a070e',
    },
    {
      t: duskEnd,
      backTop: '#222437',
      backBot: '#121320',
      midTop: '#191b2b',
      midBot: '#0b0c16',
      frtTop: '#121420',
      frtBot: '#05060c',
    },
    {
      t: ishaMin,
      backTop: '#1d2838',
      backBot: '#0f1722',
      midTop: '#141d2a',
      midBot: '#090f17',
      frtTop: '#0d141d',
      frtBot: '#03060a',
    },
    {
      t: 24 * 60,
      backTop: '#1d2838',
      backBot: '#0f1722',
      midTop: '#141d2a',
      midBot: '#090f17',
      frtTop: '#0d141d',
      frtBot: '#03060a',
    },
  ];
}

export function interpolateMtn(keyframes: MtnKeyframe[], t: number): Omit<MtnKeyframe, 't'> {
  let lo = keyframes[0]!;
  let hi = keyframes[keyframes.length - 1]!;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (t >= keyframes[i]!.t && t <= keyframes[i + 1]!.t) {
      lo = keyframes[i]!;
      hi = keyframes[i + 1]!;
      break;
    }
  }
  const span = hi.t - lo.t;
  const frac = span > 0 ? (t - lo.t) / span : 0;
  return {
    backTop: lerpColor(lo.backTop, hi.backTop, frac),
    backBot: lerpColor(lo.backBot, hi.backBot, frac),
    midTop: lerpColor(lo.midTop, hi.midTop, frac),
    midBot: lerpColor(lo.midBot, hi.midBot, frac),
    frtTop: lerpColor(lo.frtTop, hi.frtTop, frac),
    frtBot: lerpColor(lo.frtBot, hi.frtBot, frac),
  };
}

export const HORIZON_PCT = 67;

export interface CelestialState {
  leftPct: number;
  topPct: number;
  color: string;
  opacity: number;
  showSun: boolean;
  /** 0 near horizon, 1 at peak altitude */
  altitudeNorm: number;
}

export function sunArc(t: number, narrow = false): { leftPct: number; topPct: number } {
  // Desktop starts right of the countdown stack; narrow mobile shifts further right
  // so morning sun never washes out the countdown text on 360–390px screens.
  const riseSetY = HORIZON_PCT - 16;
  const p0 = narrow ? { x: 64, y: riseSetY } : { x: 26, y: riseSetY };
  const p1 = narrow ? { x: 76, y: 12 } : { x: 54, y: 10 };
  const p2 = narrow ? { x: 88, y: riseSetY } : { x: 82, y: riseSetY };
  const tc = Math.max(0, Math.min(1, t));
  const mt = 1 - tc;
  return {
    leftPct: mt * mt * p0.x + 2 * mt * tc * p1.x + tc * tc * p2.x,
    topPct: mt * mt * p0.y + 2 * mt * tc * p1.y + tc * tc * p2.y,
  };
}

export function moonArc(t: number): { leftPct: number; topPct: number } {
  const PEAK_TOP = 20;
  const topPct = t === 0.5 ? PEAK_TOP : HORIZON_PCT;
  return { leftPct: 72, topPct };
}

export function computeCelestial(
  nowMin: number,
  fajrMin: number,
  sunriseMin: number,
  maghribMin: number,
  narrow = false,
): CelestialState {
  const RISE_MINS = 21;
  const SET_MINS = 15;
  const daySpan = maghribMin - sunriseMin;

  if (nowMin >= fajrMin && nowMin < maghribMin) {
    let leftPct: number;
    let topPct: number;
    let opacity: number;

    if (nowMin < sunriseMin) {
      const { leftPct: lp } = sunArc(0, narrow);
      leftPct = lp;
      topPct = HORIZON_PCT + 10;
      opacity = 0;
    } else if (nowMin < sunriseMin + RISE_MINS) {
      const rawT = daySpan > 0 ? (nowMin - sunriseMin) / daySpan : 0;
      const arc = sunArc(rawT, narrow);
      leftPct = arc.leftPct;
      const riseFrac = (nowMin - sunriseMin) / RISE_MINS;
      topPct = HORIZON_PCT + 10 + (arc.topPct - (HORIZON_PCT + 10)) * riseFrac;
      opacity = 1;
    } else if (nowMin >= maghribMin - SET_MINS) {
      const rawT = daySpan > 0 ? (nowMin - sunriseMin) / daySpan : 0;
      const arc = sunArc(Math.min(rawT, 1), narrow);
      leftPct = arc.leftPct;
      const sinkFrac = (nowMin - (maghribMin - SET_MINS)) / SET_MINS;
      topPct = arc.topPct + (HORIZON_PCT + 10 - arc.topPct) * sinkFrac;
      opacity = 1;
    } else {
      const rawT = daySpan > 0 ? (nowMin - sunriseMin) / daySpan : 0;
      const arc = sunArc(rawT, narrow);
      leftPct = arc.leftPct;
      topPct = arc.topPct;
      opacity = 1;
    }

    const altitudeNorm = Math.max(0, Math.min(1, (HORIZON_PCT - topPct) / (HORIZON_PCT - 10)));
    const color = lerpColor('#ff9d42', '#fff4ca', altitudeNorm);

    return { leftPct, topPct, color, opacity, showSun: true, altitudeNorm };
  }

  const isDaytime = nowMin >= sunriseMin && nowMin < maghribMin;
  const nearSunrise =
    !isDaytime &&
    (nowMin < sunriseMin ? nowMin >= sunriseMin - 1 : nowMin >= sunriseMin + 24 * 60 - 1);
  const moonT = isDaytime ? 0 : nearSunrise ? 1 : 0.5;
  const { leftPct, topPct } = moonArc(moonT);

  return {
    leftPct,
    topPct,
    color: '#fff4ca',
    opacity: 1,
    showSun: false,
    altitudeNorm: 0.85,
  };
}

/**
 * Smooth starfield opacity [0, 1] across dawn and dusk twilight instead of
 * snapping instantaneously at sunrise/maghrib. Stars reach full visibility
 * ~30 minutes after Maghrib (even in summer when Isha is 90–100 min later).
 */
export function computeStarOpacity(
  skyMin: number,
  fajrMin: number,
  sunriseMin: number,
  maghribMin: number,
  ishaMin: number,
): number {
  if (skyMin >= ishaMin || skyMin <= fajrMin) return 1;
  if (skyMin > fajrMin && skyMin < sunriseMin) {
    const fadeEnd = Math.max(fajrMin + 1, sunriseMin - 8);
    if (skyMin >= fadeEnd) return 0;
    return 1 - (skyMin - fajrMin) / (fadeEnd - fajrMin);
  }
  if (skyMin >= maghribMin) {
    const duskFull = Math.min(ishaMin, maghribMin + 30);
    const span = Math.max(1, duskFull - maghribMin);
    return Math.min(1, (skyMin - maghribMin) / span);
  }
  return 0;
}
