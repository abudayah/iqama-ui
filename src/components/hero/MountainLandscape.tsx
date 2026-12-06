import type { MtnKeyframe } from './sky-palette';

interface MountainLandscapeProps {
  mtn: Omit<MtnKeyframe, 't'>;
  skyBot: string;
  rimColor: string;
  compact: boolean;
}

/* Smooth organic coastal mountain silhouettes (no sharp polygon zig-zags) */
const BACK_RIDGE =
  'M0,200 L0,104 C75,82 145,86 215,98 C285,110 345,52 435,54 C525,56 595,94 670,88 C750,82 815,44 905,46 C995,48 1060,92 1140,86 C1225,80 1300,50 1375,64 C1408,70 1428,82 1440,88 L1440,200 Z';

const MID_RIDGE =
  'M0,200 L0,122 C95,100 190,116 275,122 C360,128 430,86 525,88 C620,90 685,120 770,116 C855,112 925,78 1020,82 C1115,86 1185,118 1275,112 C1345,107 1395,92 1440,102 L1440,200 Z';

const FRONT_RIDGE =
  'M0,200 L0,144 C130,126 245,134 365,142 C485,150 580,122 705,122 C830,122 930,148 1060,140 C1190,132 1310,114 1440,132 L1440,200 Z';

/** Soft organic evergreen pine silhouette centered at (x, baseY) */
function Pine({ x, y, h }: { x: number; y: number; h: number }) {
  const w = h * 0.42;
  return (
    <path
      d={`M${x},${y - h} Q${x - w * 0.25},${y - h * 0.65} ${x - w * 0.55},${y - h * 0.5} L${x - w * 0.26},${y - h * 0.5} Q${x - w * 0.55},${y - h * 0.32} ${x - w * 0.8},${y - h * 0.2} L${x - w * 0.38},${y - h * 0.2} Q${x - w * 0.7},${y - h * 0.05} ${x - w},${y + 3} L${x + w},${y + 3} Q${x + w * 0.7},${y - h * 0.05} ${x + w * 0.38},${y - h * 0.2} L${x + w * 0.8},${y - h * 0.2} Q${x + w * 0.55},${y - h * 0.32} ${x + w * 0.26},${y - h * 0.5} L${x + w * 0.55},${y - h * 0.5} Q${x + w * 0.25},${y - h * 0.65} ${x},${y - h} Z`}
      fill="url(#hb-grad-front)"
    />
  );
}

const PINE_CLUSTERS = [
  // Left foothill cluster
  { x: 132, y: 135, h: 20 },
  { x: 146, y: 133, h: 25 },
  { x: 162, y: 134, h: 18 },
  // Left-center crest (visible on mobile & desktop)
  { x: 522, y: 135, h: 18 },
  { x: 536, y: 133, h: 24 },
  { x: 552, y: 131, h: 20 },
  { x: 566, y: 130, h: 16 },
  // Right-center crest (shifted slightly right so 390px mobile doesn't bisect a pine on the edge)
  { x: 960, y: 138, h: 17 },
  { x: 974, y: 139, h: 23 },
  { x: 988, y: 140, h: 18 },
  // Far-right cluster
  { x: 1285, y: 124, h: 20 },
  { x: 1300, y: 123, h: 26 },
  { x: 1316, y: 124, h: 19 },
] as const;

export function MountainLandscape({ mtn, skyBot, rimColor, compact }: MountainLandscapeProps) {
  return (
    <svg
      viewBox="0 0 1440 200"
      preserveAspectRatio="xMidYMax slice"
      overflow="visible"
      style={{
        position: 'absolute',
        bottom: -2,
        left: 0,
        width: '100%',
        height: compact ? 132 : 178,
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="hb-grad-back"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="44"
          x2="0"
          y2="200"
        >
          <stop offset="0%" stopColor={mtn.backTop} />
          <stop offset="100%" stopColor={mtn.backBot} />
        </linearGradient>
        <linearGradient
          id="hb-grad-mid"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="78"
          x2="0"
          y2="200"
        >
          <stop offset="0%" stopColor={mtn.midTop} />
          <stop offset="100%" stopColor={mtn.midBot} />
        </linearGradient>
        <linearGradient
          id="hb-grad-front"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="92"
          x2="0"
          y2="200"
        >
          <stop offset="0%" stopColor={mtn.frtTop} />
          <stop offset="100%" stopColor={mtn.frtBot} />
        </linearGradient>
        <linearGradient id="hb-grad-rim-glow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={rimColor} stopOpacity="0.14" />
          <stop offset="35%" stopColor={rimColor} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hb-grad-mist-far" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyBot} stopOpacity="0" />
          <stop offset="48%" stopColor={skyBot} stopOpacity="0.3" />
          <stop offset="100%" stopColor={skyBot} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hb-grad-mist-near" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skyBot} stopOpacity="0" />
          <stop offset="50%" stopColor={skyBot} stopOpacity="0.2" />
          <stop offset="100%" stopColor={skyBot} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Layer 1: Distant rolling coastal peaks */}
      <path fill="url(#hb-grad-back)" d={BACK_RIDGE} />
      <path fill="url(#hb-grad-rim-glow)" d={BACK_RIDGE} />

      {/* Valley mist behind mid ridge */}
      <rect x="0" y="72" width="1440" height="72" fill="url(#hb-grad-mist-far)" />

      {/* Layer 2: Mid forested ridge with soft ambient top glow */}
      <path fill="url(#hb-grad-mid)" d={MID_RIDGE} />
      <path fill="url(#hb-grad-rim-glow)" d={MID_RIDGE} opacity="0.7" />

      {/* Valley mist behind foreground ridge */}
      <rect x="0" y="106" width="1440" height="68" fill="url(#hb-grad-mist-near)" />

      {/* Layer 3: Pine tree clusters + subtle Masjid dome & minaret silhouette */}
      <g>
        {PINE_CLUSTERS.map((p, idx) => (
          <Pine key={idx} x={p.x} y={p.y} h={p.h} />
        ))}

        {/* Subtle Masjid silhouette nestled on the right ridge */}
        <g fill="url(#hb-grad-front)" transform="translate(0, -3)">
          <rect x="842" y="120" width="38" height="26" rx="1" />
          <path d="M849,120 C849,107 873,107 873,120 Z" />
          <line x1="861" y1="111" x2="861" y2="104.5" stroke={mtn.frtTop} strokeWidth="1.2" />
          <circle cx="861" cy="104" r="1.2" fill={mtn.frtTop} />
          <rect x="881" y="102" width="5.5" height="44" />
          <rect x="879.5" y="106" width="8.5" height="2" rx="0.5" />
          <path d="M881,102 C881,96.5 886.5,96.5 886.5,102 Z" />
          <line x1="883.75" y1="98.5" x2="883.75" y2="93.5" stroke={mtn.frtTop} strokeWidth="1" />
        </g>
      </g>

      {/* Foreground ridge */}
      <path fill="url(#hb-grad-front)" d={FRONT_RIDGE} />
    </svg>
  );
}
