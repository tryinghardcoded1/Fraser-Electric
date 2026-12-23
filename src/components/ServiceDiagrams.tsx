import type { ProjectItem, ServiceItem } from '../utils/portfolioData';

export function FraserLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Roofline */}
      <path
        d="M10 30L32 11L54 30"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Chimney */}
      <path d="M20 18V12H24V15" stroke="#F15A24" strokeWidth="3" strokeLinecap="square" />
      {/* Walls */}
      <path
        d="M17 27V50H47V27"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Electrical Plug Core */}
      <rect x="27" y="34" width="10" height="8.5" rx="2" fill="#F15A24" />
      <rect x="29" y="29" width="2" height="5.5" rx="0.5" fill="#F15A24" />
      <rect x="33" y="29" width="2" height="5.5" rx="0.5" fill="#F15A24" />
      <rect x="31" y="42.5" width="2" height="7.5" fill="#F15A24" />
    </svg>
  );
}

export function ServiceDiagram({ type }: { type: ServiceItem['diagramType'] }) {
  const accent = '#F15A24';
  return (
    <svg
      viewBox="0 0 120 64"
      fill="none"
      className="w-full h-20 sm:h-24 text-[#111317]/75 dark:text-[#F3F5F7]/75"
      aria-hidden="true"
    >
      {/* Subtle schematic base line */}
      <line x1="0" y1="58" x2="120" y2="58" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />

      {type === 'commercial' && (
        <>
          <rect x="8" y="14" width="24" height="44" stroke="currentColor" strokeWidth="1.2" />
          <rect x="36" y="6" width="32" height="52" stroke={accent} strokeWidth="1.4" />
          <rect x="72" y="22" width="26" height="36" stroke="currentColor" strokeWidth="1.2" />
          <path d="M44 16h16M44 24h16M44 32h16M44 40h16M14 24h12M14 34h12M14 44h12M78 32h14M78 42h14" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
          <circle cx="52" cy="50" r="2.2" fill={accent} />
          <line x1="68" y1="30" x2="114" y2="30" stroke={accent} strokeWidth="1" strokeDasharray="3 3" />
        </>
      )}

      {type === 'residential' && (
        <>
          <path d="M16 32L42 12L68 32" stroke={accent} strokeWidth="1.5" />
          <path d="M22 30V58H62V30" stroke="currentColor" strokeWidth="1.2" />
          <rect x="36" y="39" width="12" height="19" stroke="currentColor" strokeWidth="1.1" />
          <path d="M68 42H96V22H112" stroke={accent} strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="96" cy="42" r="2.5" fill={accent} />
          <rect x="27" y="32" width="6" height="6" stroke="currentColor" strokeOpacity="0.5" />
          <rect x="51" y="32" width="6" height="6" stroke="currentColor" strokeOpacity="0.5" />
        </>
      )}

      {type === 'upgrades' && (
        <>
          <rect x="12" y="16" width="28" height="42" stroke="currentColor" strokeWidth="1.2" />
          <rect x="64" y="10" width="40" height="48" stroke={accent} strokeWidth="1.4" />
          <path d="M40 36H64M58 30L64 36L58 42" stroke={accent} strokeWidth="1.5" />
          <path d="M20 26h12M20 34h12M20 42h12" stroke="currentColor" strokeOpacity="0.4" />
          <path d="M74 22h20M74 30h20M74 38h20M74 46h20" stroke={accent} strokeOpacity="0.7" />
        </>
      )}

      {type === 'emergency' && (
        <>
          <polyline
            points="6,36 28,36 38,16 50,48 62,10 74,40 84,32 114,32"
            stroke={accent}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="62" cy="10" r="3" fill={accent} />
          <line x1="6" y1="20" x2="114" y2="20" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="4 4" />
          <line x1="6" y1="44" x2="114" y2="44" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="4 4" />
        </>
      )}

      {type === 'inspections' && (
        <>
          <circle cx="46" cy="30" r="18" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="46" cy="30" r="11" stroke={accent} strokeWidth="1.2" strokeDasharray="4 3" />
          <line x1="59" y1="43" x2="72" y2="56" stroke="currentColor" strokeWidth="2" />
          <path d="M78 18h34M78 28h28M78 38h32M78 48h20" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M39 30l4 4 10-10" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}

      {type === 'panels' && (
        <>
          <rect x="26" y="8" width="68" height="50" stroke="currentColor" strokeWidth="1.3" />
          <line x1="60" y1="12" x2="60" y2="54" stroke={accent} strokeWidth="1.6" />
          {[18, 27, 36, 45].map((y) => (
            <g key={y}>
              <rect x="36" y={y} width="18" height="5" stroke="currentColor" strokeOpacity="0.55" />
              <rect x="66" y={y} width="18" height="5" stroke={y === 27 ? accent : 'currentColor'} strokeOpacity={y === 27 ? 1 : 0.55} />
            </g>
          ))}
        </>
      )}

      {type === 'lighting' && (
        <>
          <line x1="60" y1="2" x2="60" y2="20" stroke="currentColor" strokeWidth="1.3" />
          <path d="M44 28H76L68 20H52L44 28Z" stroke={accent} strokeWidth="1.4" />
          <path d="M44 28L22 58H98L76 28" fill={accent} fillOpacity="0.08" />
          <line x1="48" y1="36" x2="36" y2="56" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 3" />
          <line x1="60" y1="36" x2="60" y2="56" stroke={accent} strokeOpacity="0.45" />
          <line x1="72" y1="36" x2="84" y2="56" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 3" />
        </>
      )}

      {type === 'generator' && (
        <>
          <rect x="14" y="18" width="54" height="40" stroke="currentColor" strokeWidth="1.3" />
          <rect x="78" y="26" width="28" height="32" stroke={accent} strokeWidth="1.3" />
          <path d="M68 38H78" stroke={accent} strokeWidth="1.8" />
          <circle cx="41" cy="38" r="12" stroke={accent} strokeWidth="1.4" />
          <path d="M42 31L36 39H42L40 45L46 37H40L42 31Z" fill={accent} />
          <path d="M84 34h16M84 41h16M84 48h10" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
}

/**
 * Architectural elevation SVG art for each real Fraser Electric project category.
 * Zero broken image URLs, razor-sharp at every Retina DPI, adapts seamlessly to Light & Dark mode.
 */
export function ProjectBlueprintArt({
  type,
  className = 'w-full h-48',
}: {
  type: ProjectItem['architecturalType'];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      className={`${className} bg-[#EFECE6] dark:bg-[#0F1318] text-[#111317] dark:text-[#F3F5F7]`}
      aria-hidden="true"
    >
      {/* Subtle blueprint drafting grid */}
      <defs>
        <pattern id={`grid-${type}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#grid-${type})`} />

      {/* Warm horizon / engineering glow */}
      <ellipse cx="290" cy="70" rx="130" ry="85" fill="#F15A24" fillOpacity="0.09" />

      {type === 'facade' && (
        <>
          <path d="M20 190 Q140 165 260 185 T390 155" stroke="#F15A24" strokeWidth="1.8" />
          <path d="M20 150 Q145 125 265 145 T390 115" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" />
          <path d="M20 110 Q150 85 270 105 T390 75" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
          <path d="M20 70 Q155 45 275 65 T390 35" stroke="#F15A24" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="6 4" />
          {[70, 140, 210, 280, 345].map((x) => (
            <line key={x} x1={x} y1="30" x2={x} y2="215" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
          ))}
        </>
      )}

      {type === 'highway' && (
        <>
          <path d="M-10 180 C110 160 160 60 410 40" stroke="currentColor" strokeOpacity="0.55" strokeWidth="14" />
          <path d="M-10 180 C110 160 160 60 410 40" stroke="#F15A24" strokeWidth="1.4" strokeDasharray="10 8" />
          <path d="M40 245 C140 140 230 120 410 175" stroke="currentColor" strokeOpacity="0.32" strokeWidth="11" />
          {[95, 195, 295].map((x) => (
            <g key={x}>
              <line x1={x} y1="45" x2={x} y2="180" stroke="#F15A24" strokeOpacity="0.5" strokeWidth="1.1" />
              <circle cx={x} cy="45" r="4" fill="#F15A24" />
            </g>
          ))}
        </>
      )}

      {type === 'industrial' && (
        <>
          <rect x="48" y="92" width="210" height="106" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.6" />
          <rect x="258" y="64" width="96" height="134" stroke="#F15A24" strokeWidth="1.6" />
          {[70, 108, 146, 184, 222].map((x) => (
            <rect key={x} x={x} y="114" width="22" height="32" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
          ))}
          <path d="M276 92h60M276 118h60M276 144h60" stroke="#F15A24" strokeOpacity="0.6" strokeWidth="1.2" />
          <line x1="20" y1="198" x2="380" y2="198" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
        </>
      )}

      {type === 'bridge' && (
        <>
          <line x1="0" y1="138" x2="400" y2="112" stroke="currentColor" strokeOpacity="0.75" strokeWidth="5" />
          <line x1="0" y1="126" x2="400" y2="100" stroke="#F15A24" strokeWidth="1.5" />
          <rect x="88" y="130" width="22" height="72" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.4" />
          <rect x="218" y="122" width="24" height="80" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.4" />
          <rect x="336" y="114" width="18" height="88" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.4" />
          <path d="M0 198 Q100 186 200 198 T400 194" stroke="#F15A24" strokeOpacity="0.45" strokeWidth="1.5" />
        </>
      )}

      {type === 'neighborhood' && (
        <>
          {[
            [40, 128],
            [140, 108],
            [240, 122],
            [316, 100],
          ].map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x} ${y + 22}L${x + 30} ${y}L${x + 60} ${y + 22}V${y + 66}H${x}Z`} stroke={i === 1 ? '#F15A24' : 'currentColor'} strokeOpacity={i === 1 ? 0.9 : 0.6} strokeWidth="1.5" />
              <rect x={x + 22} y={y + 42} width="16" height="24" stroke="currentColor" strokeOpacity="0.35" />
            </g>
          ))}
          <path d="M10 198 Q200 182 390 198" stroke="#F15A24" strokeOpacity="0.5" strokeWidth="1.3" strokeDasharray="6 5" />
        </>
      )}

      {type === 'townhouse' && (
        <>
          {[56, 130, 204, 278].map((x, idx) => (
            <g key={x}>
              <rect x={x} y={64 + (idx % 2) * 14} width="68" height={134 - (idx % 2) * 14} stroke={idx === 2 ? '#F15A24' : 'currentColor'} strokeOpacity={idx === 2 ? 0.95 : 0.6} strokeWidth="1.6" />
              <rect x={x + 12} y={84 + (idx % 2) * 14} width="18" height="26" stroke="currentColor" strokeOpacity="0.35" />
              <rect x={x + 38} y={84 + (idx % 2) * 14} width="18" height="26" stroke="currentColor" strokeOpacity="0.35" />
              <rect x={x + 12} y="160" width="44" height="38" stroke="currentColor" strokeOpacity="0.4" />
            </g>
          ))}
          <line x1="20" y1="198" x2="380" y2="198" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        </>
      )}

      {type === 'office' && (
        <>
          <polygon points="86,198 86,58 242,38 242,198" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.6" />
          <polygon points="242,38 322,64 322,198 242,198" stroke="#F15A24" strokeWidth="1.6" />
          {[76, 104, 132, 160].map((y) => (
            <line key={y} x1="86" y1={y + 8} x2="242" y2={y - 10} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          ))}
          {[76, 104, 132, 160].map((y) => (
            <line key={y} x1="242" y1={y - 10} x2="322" y2={y + 12} stroke="#F15A24" strokeOpacity="0.55" strokeWidth="1" />
          ))}
        </>
      )}

      {type === 'transit' && (
        <>
          <line x1="0" y1="74" x2="400" y2="96" stroke="#F15A24" strokeWidth="2.2" />
          <line x1="0" y1="196" x2="400" y2="176" stroke="currentColor" strokeOpacity="0.65" strokeWidth="2" />
          <line x1="0" y1="168" x2="400" y2="160" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="8 6" />
          {[65, 145, 225, 305].map((x) => (
            <g key={x}>
              <line x1={x} y1={76 + x * 0.055} x2={x} y2={192 - x * 0.04} stroke="currentColor" strokeOpacity="0.5" strokeWidth="3" />
              <circle cx={x} cy={76 + x * 0.055} r="3.5" fill="#F15A24" />
            </g>
          ))}
        </>
      )}

      {type === 'campus' && (
        <>
          <path d="M52 198V96 Q200 32 348 96V198" stroke="#F15A24" strokeWidth="1.8" />
          <path d="M92 198V110 Q200 66 308 110V198" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.4" />
          {[126, 162, 200, 238, 274].map((x) => (
            <line key={x} x1={x} y1="84" x2={x} y2="198" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          ))}
          <line x1="20" y1="198" x2="380" y2="198" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
        </>
      )}
    </svg>
  );
}

/**
 * Stylized vector service-area map centered on 467 Woodward Ave, Ridgewood, NY 11385.
 */
export function RidgewoodMapSvg() {
  return (
    <svg
      viewBox="0 0 480 260"
      fill="none"
      className="w-full h-56 rounded-xl border border-[#111317]/10 dark:border-[#F3F5F7]/10 bg-[#EFECE6] dark:bg-[#0E1217] text-[#111317] dark:text-[#F3F5F7]"
      role="img"
      aria-label="Service coverage diagram centered on 467 Woodward Ave, Ridgewood, NY 11385"
    >
      {/* Street grid */}
      <g stroke="currentColor" strokeOpacity="0.1" strokeWidth="1">
        {[40, 80, 120, 160, 200, 240, 280, 320, 360, 400, 440].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="260" />
        ))}
        {[40, 80, 120, 160, 200, 240].map((y) => (
          <line key={y} x1="0" y1={y} x2="480" y2={y} />
        ))}
      </g>
      {/* Diagonal avenues reflecting Ridgewood / Bushwick / Maspeth grid */}
      <line x1="40" y1="240" x2="380" y2="10" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2.2" />
      <line x1="90" y1="260" x2="440" y2="30" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
      <line x1="120" y1="0" x2="290" y2="260" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" />
      <line x1="260" y1="0" x2="430" y2="260" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />

      {/* Coverage concentric radii */}
      <circle cx="240" cy="130" r="102" stroke="#F15A24" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="5 5" />
      <circle cx="240" cy="130" r="64" fill="#F15A24" fillOpacity="0.06" stroke="#F15A24" strokeOpacity="0.38" strokeWidth="1.2" />

      {/* HQ Marker */}
      <circle cx="240" cy="130" r="11" fill="#F15A24" fillOpacity="0.22" />
      <circle cx="240" cy="130" r="5.5" fill="#F15A24" />

      {/* Clean Borough Labels */}
      <text x="108" y="88" fill="currentColor" fillOpacity="0.45" fontSize="11" fontFamily="IBM Plex Mono, monospace">MANHATTAN</text>
      <text x="315" y="76" fill="currentColor" fillOpacity="0.45" fontSize="11" fontFamily="IBM Plex Mono, monospace">QUEENS</text>
      <text x="128" y="210" fill="currentColor" fillOpacity="0.45" fontSize="11" fontFamily="IBM Plex Mono, monospace">BROOKLYN</text>
      <text x="256" y="126" fill="#F15A24" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">RIDGEWOOD HQ</text>
      <text x="256" y="141" fill="currentColor" fillOpacity="0.65" fontSize="10" fontFamily="IBM Plex Mono, monospace">467 Woodward Ave</text>
    </svg>
  );
}
