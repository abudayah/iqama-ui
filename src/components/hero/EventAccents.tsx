interface EventAccentsProps {
  hijriMonth: number;
  hijriDay: number;
  starOpacity: number;
  compact: boolean;
  narrow?: boolean;
}

const GOLDEN_MOTES = [
  { x: 18, y: 64, r: 1.4, dur: 6.5, delay: -1.2 },
  { x: 31, y: 70, r: 1.1, dur: 8.2, delay: -3.5 },
  { x: 44, y: 62, r: 1.6, dur: 7.4, delay: -2.1 },
  { x: 58, y: 68, r: 1.2, dur: 9.0, delay: -4.8 },
  { x: 76, y: 66, r: 1.5, dur: 7.8, delay: -0.7 },
  { x: 86, y: 60, r: 1.2, dur: 6.9, delay: -5.4 },
  { x: 92, y: 69, r: 1.4, dur: 8.6, delay: -2.9 },
] as const;

function isFestiveAccentActive(hijriMonth: number, hijriDay: number): boolean {
  if (hijriMonth === 9) return true; // Ramadan
  if (hijriMonth === 10 && hijriDay >= 1 && hijriDay <= 3) return true; // Eid al-Fitr
  if (hijriMonth === 12 && hijriDay >= 10 && hijriDay <= 13) return true; // Eid al-Adha
  return false;
}

export function EventAccents({
  hijriMonth,
  hijriDay,
  starOpacity,
  compact,
  narrow = false,
}: EventAccentsProps) {
  if (compact || !isFestiveAccentActive(hijriMonth, hijriDay)) {
    return null;
  }

  const isEid = hijriMonth === 10 || hijriMonth === 12;
  const showLantern = isEid || starOpacity > 0.25;
  const showMotes = starOpacity > 0.2 || isEid;

  return (
    <>
      {/* Subtle hanging fanoos (lantern) silhouette in upper-right corner */}
      {showLantern && (
        <div
          aria-hidden="true"
          className="absolute top-0 right-2.5 sm:right-5 pointer-events-none hero-lantern-sway"
          style={{
            width: narrow ? 28 : 34,
            height: narrow ? 62 : 76,
            transformOrigin: 'top center',
            opacity: isEid ? 0.82 : 0.45 + starOpacity * 0.4,
          }}
        >
          <svg viewBox="0 0 36 80" width="100%" height="100%">
            <defs>
              <radialGradient id="hero-lantern-glow" cx="50%" cy="62%" r="48%">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Ambient warm glow */}
            <circle cx="18" cy="52" r="17" fill="url(#hero-lantern-glow)" />
            {/* Suspension cord */}
            <line x1="18" y1="0" x2="18" y2="26" stroke="#fde68a" strokeWidth="1" opacity="0.65" />
            <circle
              cx="18"
              cy="27"
              r="2"
              fill="none"
              stroke="#fde68a"
              strokeWidth="1"
              opacity="0.7"
            />
            {/* Lantern dome cap */}
            <path d="M12,35 Q18,27 24,35 Z" fill="#1e293b" stroke="#fcd34d" strokeWidth="0.9" />
            {/* Lantern body */}
            <polygon
              points="11,35 25,35 22,56 14,56"
              fill="#fef3c7"
              fillOpacity="0.82"
              stroke="#fcd34d"
              strokeWidth="1"
            />
            {/* Lattice ribs */}
            <line
              x1="15.5"
              y1="35"
              x2="16"
              y2="56"
              stroke="#92400e"
              strokeWidth="0.7"
              opacity="0.6"
            />
            <line
              x1="20.5"
              y1="35"
              x2="20"
              y2="56"
              stroke="#92400e"
              strokeWidth="0.7"
              opacity="0.6"
            />
            {/* Lantern base finial */}
            <polygon points="13,56 23,56 18,62" fill="#1e293b" stroke="#fcd34d" strokeWidth="0.8" />
            <line
              x1="18"
              y1="62"
              x2="18"
              y2="66"
              stroke="#fcd34d"
              strokeWidth="0.9"
              opacity="0.7"
            />
          </svg>
        </div>
      )}

      {/* Soft warm floating golden motes drifting gently over the hills & mist */}
      {showMotes && (
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ opacity: isEid ? 0.65 : starOpacity * 0.75 }}
        >
          {GOLDEN_MOTES.map((m, i) => (
            <circle
              key={i}
              cx={`${m.x}%`}
              cy={`${m.y}%`}
              r={m.r}
              fill="#fde68a"
              className="hero-mote-float"
              style={{
                animationDuration: `${m.dur}s`,
                animationDelay: `${m.delay}s`,
              }}
            />
          ))}
        </svg>
      )}
    </>
  );
}
