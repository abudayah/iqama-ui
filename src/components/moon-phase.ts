/**
 * Moon phase rendering parameters derived from a Hijri day (1–30).
 *
 * The moon SVG uses a 100×100 viewBox with a disc at (50, 50), r=45.
 * `#moon-phase-mask` has a white rect covering the viewBox and a black
 * spherical-terminator path (`shadowPath`) that punches out the dark side.
 *
 * shadowSide:
 *   'right' = waxing  — shadow on right, lit crescent on LEFT  (Islamic convention)
 *   'left'  = waning  — shadow on left,  lit crescent on RIGHT
 *   'none'  = full moon — no shadow path rendered
 */

export interface MoonPhaseParams {
  shadowSide: 'left' | 'right' | 'none';
  shadowCx: number;
  opacity: number;
  /** Fraction of the lunar disc illuminated [0, 1] */
  illumination: number;
  /** SVG path in 100×100 viewBox representing the shadowed hemisphere, or null at full moon */
  shadowPath: string | null;
}

const DISC_R = 45;
const MASK_R = 46;
const MASK_TOP_Y = 50 - MASK_R; // 4
const MASK_BOT_Y = 50 + MASK_R; // 96
const DISC_TOP_Y = 50 - DISC_R; // 5
const DISC_BOT_Y = 50 + DISC_R; // 95

/**
 * Builds the SVG path for the shadowed portion of the moon sphere using
 * an orthographic projection (oversized outer semicircular limb so no bright
 * anti-aliasing fringe leaks along the dark side + exact-radius elliptical
 * terminator meeting the disc poles at y=5 and y=95).
 *
 * @param side Which side of the disc holds the shadow ('left' or 'right')
 * @param k cos(phaseAngle) in [-1, 1]: +1 = full shadow (new), 0 = quarter, -1 = full lit
 */
function buildTerminatorShadowPath(side: 'left' | 'right', k: number): string {
  const outerSweep = side === 'right' ? 1 : 0;
  const outerArc = `M 50 ${MASK_TOP_Y} A ${MASK_R} ${MASK_R} 0 0 ${outerSweep} 50 ${MASK_BOT_Y}`;

  // New moon: cover full oversized disc so zero bright rim leaks around the perimeter
  if (k >= 0.999) {
    return `${outerArc} A ${MASK_R} ${MASK_R} 0 0 ${outerSweep} 50 ${MASK_TOP_Y} Z`;
  }

  const rx = Math.abs(k) * DISC_R;
  if (rx < 0.1) {
    return `${outerArc} L 50 ${MASK_TOP_Y} Z`;
  }

  // Crescent (k >= 0): shadow bulges across the center line toward the lit side.
  // Gibbous  (k <  0): shadow recedes back toward the shadowed limb.
  const innerSweep = side === 'right' ? (k >= 0 ? 1 : 0) : k >= 0 ? 0 : 1;

  return `${outerArc} L 50 ${DISC_BOT_Y} A ${rx.toFixed(2)} ${DISC_R} 0 0 ${innerSweep} 50 ${DISC_TOP_Y} L 50 ${MASK_TOP_Y} Z`;
}

export function getMoonPhase(day: number): MoonPhaseParams {
  // New moon: days 28–30 — faint earthshine disc only
  if (day >= 28) {
    return {
      shadowSide: 'right',
      shadowCx: 50,
      opacity: 0.35,
      illumination: 0,
      shadowPath: buildTerminatorShadowPath('right', 1),
    };
  }

  // Day 1 — first sighting crescent: delicate thin sliver on the left
  if (day <= 1) {
    const theta = (24 * Math.PI) / 180;
    const k = Math.cos(theta);
    return {
      shadowSide: 'right',
      shadowCx: 55,
      opacity: 0.9,
      illumination: (1 - k) / 2,
      shadowPath: buildTerminatorShadowPath('right', k),
    };
  }

  // Waxing crescent → gibbous: days 2–14 (shadow on RIGHT, lit on LEFT)
  if (day < 15) {
    const t = (day - 2) / 12;
    const theta = ((28 + t * 134) * Math.PI) / 180; // 28° → 162°
    const k = Math.cos(theta);
    return {
      shadowSide: 'right',
      shadowCx: 57 + 93 * t,
      opacity: 0.92 + t * 0.08,
      illumination: (1 - k) / 2,
      shadowPath: buildTerminatorShadowPath('right', k),
    };
  }

  // Full moon: day 15
  if (day === 15) {
    return {
      shadowSide: 'none',
      shadowCx: 200,
      opacity: 1,
      illumination: 1,
      shadowPath: null,
    };
  }

  // Waning gibbous → crescent: days 16–27 (shadow on LEFT, lit on RIGHT)
  const t = (day - 16) / 11;
  const theta = ((158 - t * 134) * Math.PI) / 180; // 158° → 24°
  const k = Math.cos(theta);
  return {
    shadowSide: 'left',
    shadowCx: -50 + 93 * t,
    opacity: 1 - t * 0.22,
    illumination: (1 - k) / 2,
    shadowPath: buildTerminatorShadowPath('left', k),
  };
}
