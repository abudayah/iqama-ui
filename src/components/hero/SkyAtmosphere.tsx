import type { CelestialState, SkySample } from './sky-palette';

interface Star {
  x: number;
  y: number;
  r: number;
  duration: number;
  delay: number;
  color: string;
  sparkle: boolean;
}

const STAR_COLORS = ['#ffffff', '#ffffff', '#fff3d1', '#cfe8ff'] as const;

function generateStars(count: number): Star[] {
  let seed = 0xdeadbeef;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  };
  return Array.from({ length: count }, (_, idx) => {
    const r = 0.6 + rand() * 1.35;
    const color = STAR_COLORS[Math.floor(rand() * STAR_COLORS.length)]!;
    return {
      x: rand() * 100,
      y: rand() * 62,
      r,
      duration: 2.2 + rand() * 4.8,
      delay: -(rand() * 10),
      color,
      sparkle: idx % 8 === 0 && r > 1.15,
    };
  });
}

const STARS = generateStars(92);

// Shared down-left radiant (156°–162°), staying clear of both the moon (x≈864, y≈60)
// and the mountain ridges, with the first meteor visible ~2.5s after mount.
const METEORS = [
  { x: 760, y: 18, angle: 158, len: 112, interval: 22, delay: -19.5 },
  { x: 560, y: 14, angle: 162, len: 96, interval: 29, delay: -15 },
  { x: 1140, y: 24, angle: 156, len: 102, interval: 35, delay: -24 },
  { x: 720, y: 28, angle: 160, len: 92, interval: 41, delay: -9 },
] as const;

interface SkyAtmosphereProps {
  sky: SkySample;
  cel: CelestialState;
  starOpacity: number;
  moonTopPct: number;
  bannerWidth: number;
  bannerHeight: number;
  compact: boolean;
}

export function SkyAtmosphere({
  sky,
  cel,
  starOpacity,
  moonTopPct,
  bannerWidth,
  bannerHeight,
  compact,
}: SkyAtmosphereProps) {
  const moonRadiusPx = (compact ? 64 : 80) / 2;
  const moonCenterX = (cel.leftPct / 100) * bannerWidth;
  const moonCenterY = (moonTopPct / 100) * bannerHeight;

  const visibleStars =
    starOpacity > 0.01
      ? STARS.filter((star) => {
          if (cel.showSun) return true;
          const sx = (star.x / 100) * bannerWidth;
          const sy = (star.y / 100) * bannerHeight;
          const dist = Math.hypot(sx - moonCenterX, sy - moonCenterY);
          return dist > moonRadiusPx + 5;
        })
      : [];

  return (
    <>
      {/* ── Ambient solar / twilight horizon bloom ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: cel.showSun
            ? cel.opacity > 0
              ? `radial-gradient(circle at ${cel.leftPct}% ${cel.topPct}%, ${sky.glow} 0%, transparent 52%), linear-gradient(to top, ${sky.glow} 0%, transparent 42%)`
              : `linear-gradient(to top, ${sky.glow} 0%, transparent 42%)`
            : `radial-gradient(circle at ${cel.leftPct}% ${moonTopPct}%, ${sky.glow} 0%, transparent 45%)`,
          opacity: cel.showSun ? sky.glowOpacity * Math.max(0.35, cel.opacity) : sky.glowOpacity,
        }}
      />

      {/* ── Subtle Milky Way dust band at night ── */}
      {starOpacity > 0.35 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ opacity: ((starOpacity - 0.35) / 0.65) * 0.85 }}
        >
          <defs>
            <radialGradient id="hero-milky-way-a" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.14" />
              <stop offset="55%" stopColor="#c4b5fd" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#09121e" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hero-milky-way-b" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.1" />
              <stop offset="60%" stopColor="#818cf8" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#09121e" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform="rotate(-18 540 95)">
            <ellipse cx="520" cy="95" rx="460" ry="62" fill="url(#hero-milky-way-a)" />
            <ellipse cx="640" cy="110" rx="280" ry="38" fill="url(#hero-milky-way-b)" />
          </g>
        </svg>
      )}

      {/* ── Drifting translucent cloud wisps ── */}
      {sky.cloudOpacity > 0.02 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ opacity: sky.cloudOpacity }}
        >
          <defs>
            <linearGradient id="hero-cloud-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={sky.cloud} stopOpacity="0.85" />
              <stop offset="100%" stopColor={sky.cloud} stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="hero-cloud-slow">
            <path
              fill="url(#hero-cloud-grad)"
              d="M120,104 C155,88 205,88 242,102 C268,84 328,84 362,104 C394,95 436,102 456,118 L92,118 C100,108 110,106 120,104 Z"
            />
            <path
              fill="url(#hero-cloud-grad)"
              d="M910,78 C952,58 1018,60 1054,78 C1088,62 1152,65 1184,86 C1216,78 1258,86 1278,100 L880,100 C890,88 900,82 910,78 Z"
            />
          </g>
          <g className="hero-cloud-mid">
            <path
              fill="url(#hero-cloud-grad)"
              d="M520,136 C560,118 625,120 662,135 C696,116 764,120 794,140 C826,133 866,142 882,154 L492,154 C502,144 511,140 520,136 Z"
              opacity="0.7"
            />
          </g>
        </svg>
      )}

      {/* ── Starfield + 4-point diffraction sparkles ── */}
      {starOpacity > 0.01 && (
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ opacity: starOpacity }}
        >
          {visibleStars.map((star, i) => {
            // Softly fade stars near the valley mist via outer <g> so hero-twinkle
            // opacity keyframes on the inner <g> multiply with it instead of overriding it.
            const heightFade = star.y > 54 ? Math.max(0.45, 1 - (star.y - 54) / 16) : 1;
            return (
              <g key={i} opacity={heightFade}>
                <g
                  className="hero-star-twinkle"
                  style={{
                    animationDuration: `${star.duration}s`,
                    animationDelay: `${star.delay}s`,
                  }}
                >
                  <circle cx={`${star.x}%`} cy={`${star.y}%`} r={star.r} fill={star.color} />
                  {star.sparkle && (
                    <svg x={`${star.x}%`} y={`${star.y}%`} width="1" height="1" overflow="visible">
                      <path
                        d="M -5.5 0 Q 0 0 0 -5.5 Q 0 0 5.5 0 Q 0 0 0 5.5 Q 0 0 -5.5 0 Z"
                        fill={star.color}
                        opacity="0.82"
                      />
                    </svg>
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      )}

      {/* ── Tapered shooting stars (fixed viewBox so angle + streak stay accurate) ── */}
      {starOpacity > 0.45 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ opacity: starOpacity }}
        >
          <defs>
            <linearGradient id="hero-meteor-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="50%" stopColor="#bae6fd" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
            </linearGradient>
          </defs>
          {METEORS.map((m, i) => (
            <g key={`meteor-${i}`} transform={`translate(${m.x}, ${m.y}) rotate(${m.angle})`}>
              <g
                className="hero-meteor-flight"
                style={{
                  animationDuration: `${m.interval}s`,
                  animationDelay: `${m.delay}s`,
                }}
              >
                {/* Polygon ensures non-zero bounding-box height so linearGradient always renders */}
                <polygon points={`0,0 ${m.len},-1.5 ${m.len},1.5`} fill="url(#hero-meteor-grad)" />
                <circle cx={m.len} cy={0} r="3.6" fill="#bae6fd" opacity="0.35" />
                <circle cx={m.len} cy={0} r="1.5" fill="#ffffff" />
              </g>
            </g>
          ))}
        </svg>
      )}
    </>
  );
}
