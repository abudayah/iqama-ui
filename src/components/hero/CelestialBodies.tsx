import type { MoonPhaseParams } from '../moon-phase';
import type { CelestialState } from './sky-palette';

interface CelestialBodiesProps {
  cel: CelestialState;
  moonTopPct: number;
  phase: MoonPhaseParams;
  glowFilter: string;
  isPeeking: boolean;
  compact: boolean;
  narrow?: boolean;
}

const SUN_RAY_ANGLES = Array.from({ length: 12 }, (_, i) => i * 30);

export function CelestialBodies({
  cel,
  moonTopPct,
  phase,
  glowFilter,
  isPeeking,
  compact,
  narrow = false,
}: CelestialBodiesProps) {
  const sunBoxSize = compact || narrow ? 124 : 164;
  const moonSize = compact ? 64 : 80;

  return (
    <>
      {/* ── Sun SVG ── */}
      {cel.showSun && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: `${cel.topPct}%`,
            left: `${cel.leftPct}%`,
            transform: 'translate(-50%, -50%)',
            width: sunBoxSize,
            height: sunBoxSize,
            opacity: cel.opacity,
            transition: isPeeking ? 'top 0.6s ease-out, left 0.6s ease-out' : undefined,
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 160 160" width="100%" height="100%">
            <defs>
              <radialGradient id="hero-sun-corona" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                <stop offset="28%" stopColor={cel.color} stopOpacity="0.6" />
                <stop offset="56%" stopColor={cel.color} stopOpacity="0.2" />
                <stop offset="100%" stopColor={cel.color} stopOpacity="0" />
              </radialGradient>
              <radialGradient id="hero-sun-disc" cx="44%" cy="42%" r="56%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#fff9db" />
                <stop offset="100%" stopColor={cel.color} />
              </radialGradient>
              <linearGradient id="hero-sun-ray-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor={cel.color} stopOpacity="0.45" />
                <stop offset="55%" stopColor={cel.color} stopOpacity="0.14" />
                <stop offset="100%" stopColor={cel.color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Outer Mie scattering halo */}
            <circle cx="80" cy="80" r="78" fill="url(#hero-sun-corona)" />

            {/* Subtle rotating sunbeams (stronger high in the sky, softer in horizon haze) */}
            <g
              className="hero-sun-rays"
              style={{
                opacity: 0.22 + cel.altitudeNorm * 0.24,
                transformOrigin: '80px 80px',
              }}
            >
              {SUN_RAY_ANGLES.map((deg) => (
                <polygon
                  key={deg}
                  points="76.5,44 83.5,44 80,8"
                  fill="url(#hero-sun-ray-grad)"
                  transform={`rotate(${deg} 80 80)`}
                />
              ))}
            </g>

            {/* Crisp solar disc */}
            <circle cx="80" cy="80" r="33" fill="url(#hero-sun-disc)" />
          </svg>
        </div>
      )}

      {/* ── Moon SVG — fixed horizontal position, rises/sets behind mountains ── */}
      {!cel.showSun && (
        <div
          className="absolute pointer-events-none hero-moon-wrapper"
          style={{
            top: `${moonTopPct}%`,
            left: `${cel.leftPct}%`,
            transform: 'translate(-50%, -50%)',
            width: moonSize,
            height: moonSize,
            filter: glowFilter,
            opacity: 1,
            transition: isPeeking ? 'top 0.6s ease-out' : 'top 2s ease-out',
          }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 100 100"
            width="100%"
            height="100%"
            style={{ transform: 'rotate(-25deg)' }}
          >
            <defs>
              <mask id="moon-phase-mask">
                <rect x="0" y="0" width="100" height="100" fill="white" />
                {phase.shadowSide !== 'none' && phase.shadowPath && (
                  <path d={phase.shadowPath} fill="black" />
                )}
              </mask>
              <clipPath id="hero-moon-disc-clip">
                <circle cx="50" cy="50" r="45" />
              </clipPath>
              <radialGradient id="hero-earthshine-grad" cx="45%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#33415c" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#162033" stopOpacity="0.18" />
              </radialGradient>
              <radialGradient id="hero-moon-limb" cx="42%" cy="40%" r="58%">
                <stop offset="48%" stopColor="#fff9e2" stopOpacity="0" />
                <stop offset="84%" stopColor="#e8d69a" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#cbb272" stopOpacity="0.3" />
              </radialGradient>
              <radialGradient id="hero-moon-mare-a" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d4be7a" stopOpacity="0.2" />
                <stop offset="70%" stopColor="#d4be7a" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#d4be7a" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Earthshine dark hemisphere */}
            <circle cx="50" cy="50" r="44.5" fill="url(#hero-earthshine-grad)" />

            {/* Illuminated base disc */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="#fff4ca"
              mask="url(#moon-phase-mask)"
              opacity={phase.opacity}
            />

            {/* Soft lunar maria + spherical limb shading */}
            <g mask="url(#moon-phase-mask)" opacity={phase.opacity}>
              <g clipPath="url(#hero-moon-disc-clip)">
                {/* Feathered organic lunar mare regions */}
                <ellipse
                  cx="36"
                  cy="34"
                  rx="16"
                  ry="12"
                  transform="rotate(-18 36 34)"
                  fill="url(#hero-moon-mare-a)"
                />
                <ellipse
                  cx="58"
                  cy="42"
                  rx="14"
                  ry="11"
                  transform="rotate(22 58 42)"
                  fill="url(#hero-moon-mare-a)"
                />
                <ellipse
                  cx="43"
                  cy="62"
                  rx="15"
                  ry="10"
                  transform="rotate(-10 43 62)"
                  fill="url(#hero-moon-mare-a)"
                />
                <ellipse cx="63" cy="64" rx="11" ry="8" fill="url(#hero-moon-mare-a)" />
                {/* Limb darkening for 3D spherical look */}
                <circle cx="50" cy="50" r="45" fill="url(#hero-moon-limb)" />
              </g>
            </g>
          </svg>
        </div>
      )}
    </>
  );
}
