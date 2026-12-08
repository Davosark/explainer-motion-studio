import React from 'react';
import type { SceneLocation, ThemePalette } from '../types/schema';

interface SceneBackgroundWorldsProps {
  location: SceneLocation;
  palette: ThemePalette;
  frame: number;
  fps: number;
}

export const SceneBackgroundWorlds: React.FC<SceneBackgroundWorldsProps> = ({
  location,
  palette,
  frame,
  fps,
}) => {
  const t = frame / fps;

  if (location === 'cyber-grid') {
    const gridShift = (t * 48) % 80;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #060B19 0%, #0D1B3E 58%, #09122A 100%)',
          overflow: 'hidden',
        }}
      >
        {/* Subtle glowing circuit dots & grid */}
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 0.4 }}>
          <defs>
            <pattern
              id="cyberGrid"
              width="80"
              height="80"
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(0, ${gridShift})`}
            >
              <path
                d="M 80 0 L 0 0 0 80"
                fill="none"
                stroke={palette.accentPrimary}
                strokeWidth="1.5"
                opacity="0.45"
              />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill="url(#cyberGrid)" />
          {/* Ambient glowing orbs */}
          <circle cx="220" cy="420" r="240" fill={palette.accentPrimary} opacity="0.12" />
          <circle cx="880" cy="1380" r="280" fill={palette.accentSecondary} opacity="0.1" />
        </svg>
      </div>
    );
  }

  if (location === 'forest') {
    const sway = Math.sin(t * 1.4) * 8;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #D9F99D 0%, #FEF3C7 45%, #BBF7D0 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {/* Warm Sun */}
          <circle cx="820" cy="360" r="110" fill="#FDE68A" opacity="0.85" />
          {/* Distant Hills */}
          <path d="M0 1280 Q280 1080 560 1240 T1080 1200 L1080 1920 L0 1920 Z" fill="#86EFAC" />
          <path d="M0 1400 Q340 1240 720 1360 T1080 1320 L1080 1920 L0 1920 Z" fill="#4ADE80" />
          {/* Foreground Meadow */}
          <path d="M0 1520 Q540 1440 1080 1520 L1080 1920 L0 1920 Z" fill="#16A34A" />
          {/* Left & Right Stylized Pine/Leaf Trees */}
          <g transform={`translate(${sway * 0.4}, 0)`}>
            <rect x="115" y="1140" width="38" height="380" rx="8" fill="#78350F" />
            <polygon points="134,820 20,1180 248,1180" fill="#15803D" />
            <polygon points="134,940 35,1240 233,1240" fill="#166534" />
          </g>
          <g transform={`translate(${-sway * 0.5}, 0)`}>
            <rect x="920" y="1160" width="42" height="390" rx="8" fill="#78350F" />
            <circle cx="941" cy="1080" r="135" fill="#15803D" />
            <circle cx="870" cy="1140" r="95" fill="#22C55E" />
          </g>
          {/* Floating Fireflies / Pollen */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const fx = 160 + i * 165 + Math.sin(t * 1.5 + i) * 28;
            const fy = 680 + ((i * 190 - t * 35) % 700 + 700) % 700;
            return (
              <circle
                key={i}
                cx={fx}
                cy={fy}
                r={7}
                fill="#FEF08A"
                opacity={0.55 + 0.35 * Math.sin(t * 3 + i)}
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (location === 'village') {
    const cloudX = (t * 22) % 1200;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #BAE6FD 0%, #FEF9C3 58%, #DCFCE7 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {/* Drifting Clouds */}
          <g transform={`translate(${cloudX - 180}, 280)`} opacity="0.85">
            <circle cx="80" cy="60" r="46" fill="#FFFFFF" />
            <circle cx="130" cy="50" r="56" fill="#FFFFFF" />
            <circle cx="185" cy="64" r="42" fill="#FFFFFF" />
          </g>
          {/* Distant Mountains */}
          <polygon points="0,1360 320,980 680,1360" fill="#93C5FD" opacity="0.7" />
          <polygon points="420,1360 800,940 1080,1360" fill="#60A5FA" opacity="0.6" />
          {/* Grassy Village Ground */}
          <path d="M0 1340 Q540 1260 1080 1340 L1080 1920 L0 1920 Z" fill="#4ADE80" />
          {/* Dirt Path */}
          <path d="M430 1920 Q500 1600 540 1320 L585 1320 Q640 1600 740 1920 Z" fill="#FDE68A" />
          {/* Cozy Cottage Left */}
          <g transform="translate(80, 1140)">
            <rect x="20" y="90" width="210" height="170" rx="8" fill="#FEF3C7" stroke="#92400E" strokeWidth="6" />
            <polygon points="0,100 125,0 250,100" fill="#DC2626" stroke="#7F1D1D" strokeWidth="6" />
            <rect x="95" y="165" width="55" height="95" rx="6" fill="#92400E" />
            <rect x="40" y="130" width="40" height="40" rx="4" fill="#FBBF24" />
          </g>
          {/* Cottage Right */}
          <g transform="translate(790, 1180)">
            <rect x="15" y="70" width="180" height="145" rx="8" fill="#FDE68A" stroke="#78350F" strokeWidth="6" />
            <polygon points="0,80 105,0 210,80" fill="#D97706" stroke="#78350F" strokeWidth="6" />
            <rect x="75" y="130" width="45" height="85" rx="6" fill="#78350F" />
          </g>
        </svg>
      </div>
    );
  }

  if (location === 'palace') {
    const glow = 0.65 + 0.25 * Math.sin(t * 2.5);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #3B0764 0%, #7E22CE 42%, #FEF3C7 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {/* Palace Wall & Arches */}
          <rect x="0" y="880" width="1080" height="620" fill="#FDE68A" opacity="0.22" />
          {/* Marble Pillars */}
          {[90, 320, 700, 930].map((px, idx) => (
            <g key={idx}>
              <rect x={px} y="380" width="64" height="1140" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
              <rect x={px - 12} y="360" width="88" height="36" rx="6" fill="#F59E0B" />
              <rect x={px - 12} y="1490" width="88" height="36" rx="6" fill="#F59E0B" />
            </g>
          ))}
          {/* Hanging Royal Lanterns */}
          {[225, 855].map((lx, idx) => (
            <g key={idx}>
              <line x1={lx} y1="0" x2={lx} y2="390" stroke="#FCD34D" strokeWidth="5" />
              <circle cx={lx} cy="420" r="38" fill="#FDE047" opacity={glow} />
              <circle cx={lx} cy="420" r="68" fill="#FDE047" opacity={glow * 0.25} />
            </g>
          ))}
          {/* Royal Floor & Red Carpet */}
          <rect x="0" y="1510" width="1080" height="410" fill="#FEF3C7" />
          <polygon points="390,1510 690,1510 850,1920 230,1920" fill="#B91C1C" />
          <polygon points="415,1510 665,1510 805,1920 275,1920" fill="#DC2626" />
        </svg>
      </div>
    );
  }

  if (location === 'night-sky') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #090D24 0%, #1E1B4B 58%, #312E81 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {/* Glowing Moon */}
          <circle cx="830" cy="360" r="95" fill="#FEF08A" opacity="0.92" />
          <circle cx="865" cy="340" r="82" fill="#14143B" />
          {/* Twinkling Stars */}
          {[
            [140, 260], [280, 380], [450, 230], [640, 310],
            [180, 540], [520, 480], [920, 560], [340, 650],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={4 + (i % 3) * 2}
              fill="#FEF9C3"
              opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))}
            />
          ))}
          {/* Silhouette Night Hills */}
          <path d="M0 1420 Q360 1240 720 1380 T1080 1340 L1080 1920 L0 1920 Z" fill="#1E1B4B" />
          <path d="M0 1530 Q540 1440 1080 1540 L1080 1920 L0 1920 Z" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (location === 'space') {
    const rot = (t * 12) % 360;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 35%, #1E1B4B 0%, #090B1A 65%, #030712 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {[...Array(14)].map((_, i) => (
            <circle
              key={i}
              cx={(i * 197 + 90) % 1020}
              cy={(i * 263 + 180) % 1600}
              r={(i % 3) + 2}
              fill="#E0F2FE"
              opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i))}
            />
          ))}
          {/* Ringed Planet */}
          <g transform={`translate(820, 480) rotate(${Math.sin(t * 0.5) * 6})`}>
            <circle cx="0" cy="0" r="88" fill="#38BDF8" />
            <ellipse cx="0" cy="0" rx="155" ry="34" fill="none" stroke="#FBBF24" strokeWidth="14" opacity="0.85" />
          </g>
          {/* Orbiting Moon */}
          <circle
            cx={220 + Math.cos(rot * 0.05) * 30}
            cy={760 + Math.sin(rot * 0.05) * 20}
            r="42"
            fill="#A855F7"
            opacity="0.7"
          />
        </svg>
      </div>
    );
  }

  if (location === 'ocean') {
    const waveShift = Math.sin(t * 2) * 35;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #38BDF8 0%, #0284C7 55%, #0C4A6E 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <path
            d={`M-100 1320 Q ${220 + waveShift} 1240 540 1320 T 1180 1320 L1180 1920 L-100 1920 Z`}
            fill="#0369A1"
            opacity="0.7"
          />
          <path
            d={`M-100 1480 Q ${280 - waveShift} 1410 560 1480 T 1180 1480 L1180 1920 L-100 1920 Z`}
            fill="#075985"
          />
          {[0, 1, 2, 3, 4].map((i) => {
            const by = 1650 - (((t * 95 + i * 280) % 1200));
            return (
              <circle
                key={i}
                cx={180 + i * 190 + Math.sin(t * 2 + i) * 18}
                cy={by}
                r={12 + (i % 3) * 6}
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="4"
                opacity="0.6"
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (location === 'story-room') {
    // ATM from storytelling reference: Warm sand plaster wall + directional upper-left golden spotlight pool +
    // rich walnut/mahogany wainscoting rail + perspective honey-oak plank floor with warm window gobo rays
    const dustShift = t * 18;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #E8CEA2 0%, #D9B989 54%, #5A270F 54.1%, #B6874E 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="storyWallLight" cx="32%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.88" />
              <stop offset="52%" stopColor="#E7CC9E" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#9A7243" stopOpacity="0.42" />
            </radialGradient>
            <linearGradient id="storyWainscot" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6F3215" />
              <stop offset="50%" stopColor="#58250D" />
              <stop offset="100%" stopColor="#3F1907" />
            </linearGradient>
            <linearGradient id="storyFloor" x1="25%" y1="0%" x2="75%" y2="100%">
              <stop offset="0%" stopColor="#C89B60" />
              <stop offset="55%" stopColor="#B28349" />
              <stop offset="100%" stopColor="#895F2E" />
            </linearGradient>
            <linearGradient id="sunBeam" x1="0%" y1="0%" x2="75%" y2="100%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#FDE68A" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. Upper Warm Plaster Wall + Spotlight Pool Vignette */}
          <rect x="0" y="0" width="1080" height="1060" fill="#E3C79A" />
          <rect x="0" y="0" width="1080" height="1060" fill="url(#storyWallLight)" />

          {/* 2. Rich Walnut / Mahogany Wainscoting Wood Paneling */}
          <rect x="0" y="1060" width="1080" height="310" fill="url(#storyWainscot)" />
          {/* Top Chair-Rail Molding & Highlight */}
          <rect x="0" y="1050" width="1080" height="22" fill="#843D1B" stroke="#2D1105" strokeWidth="3" />
          <line x1="0" y1="1053" x2="1080" y2="1053" stroke="#C57B4B" strokeWidth="3" opacity="0.55" />
          {/* Recessed Wainscot Trim Panels */}
          {[70, 395, 720].map((wx, idx) => (
            <rect
              key={idx}
              x={wx}
              y="1102"
              width="290"
              height="210"
              rx="6"
              fill="none"
              stroke="#3B1606"
              strokeWidth="6"
              opacity="0.7"
            />
          ))}
          {/* Baseboard Skirting */}
          <rect x="0" y="1346" width="1080" height="26" fill="#3B1606" />

          {/* 3. Perspective Honey-Oak Wooden Plank Floor */}
          <rect x="0" y="1372" width="1080" height="548" fill="url(#storyFloor)" />
          {/* Floor Baseboard Contact Shadow */}
          <rect x="0" y="1372" width="1080" height="36" fill="#2D1105" opacity="0.26" />
          {/* Perspective Plank Lines radiating from central horizon */}
          {[-420, -260, -120, 0, 120, 260, 420, 580, 740, 900, 1060, 1220, 1380].map((bx, i) => {
            const topX = 540 + (bx - 540) * 0.46;
            return (
              <line
                key={i}
                x1={topX}
                y1={1372}
                x2={bx}
                y2={1920}
                stroke="#3F1D0B"
                strokeWidth="3.2"
                opacity="0.58"
              />
            );
          })}

          {/* 4. Diagonal Warm Golden Window Light Gobo Rays (Upper-Left to Lower-Right) */}
          <polygon points="0,0 440,0 1040,1780 420,1780" fill="url(#sunBeam)" />
          <polygon points="490,0 710,0 1080,1180 940,1360" fill="url(#sunBeam)" opacity="0.7" />

          {/* Diagonal Floor Window Shadow Cast */}
          <polygon points="0,1580 340,1920 0,1920" fill="#3B1606" opacity="0.16" />

          {/* Subtle Warm Floating Dust Motes in Sunbeam */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const mx = 170 + i * 135 + Math.sin(t * 1.3 + i) * 20;
            const my = 420 + (((i * 190 - dustShift) % 860) + 860) % 860;
            return (
              <circle
                key={i}
                cx={mx}
                cy={my}
                r={4.5}
                fill="#FFFBEB"
                opacity={0.22 + 0.25 * Math.abs(Math.sin(t * 2.2 + i))}
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (location === 'editorial-grid') {
    const driftX = Math.sin(t * 1.1) * 18;
    const driftY = Math.cos(t * 1.1) * 16;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #FAF8F3 0%, #F3EFE6 55%, #EBE5D8 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <pattern id="editorialDots" width="44" height="44" patternUnits="userSpaceOnUse">
              <circle cx="22" cy="22" r="2.2" fill="#0F172A" opacity="0.14" />
            </pattern>
            <pattern id="editorialLines" width="220" height="220" patternUnits="userSpaceOnUse">
              <path
                d="M 220 0 L 0 0 0 220"
                fill="none"
                stroke="#0F172A"
                strokeWidth="1.2"
                opacity="0.06"
              />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill="url(#editorialLines)" />
          <rect width="1080" height="1920" fill="url(#editorialDots)" />

          {/* Soft Editorial Color Wash Orbs */}
          <circle
            cx={160 + driftX}
            cy={430 + driftY}
            r="250"
            fill={palette.accentPrimary}
            opacity="0.11"
          />
          <circle
            cx={930 - driftX}
            cy={1420 - driftY}
            r="270"
            fill={palette.accentSecondary}
            opacity="0.16"
          />

          {/* Subtle Neo-Editorial Geometric Shapes */}
          <g transform={`translate(${915 + driftX * 0.4}, ${310 + driftY * 0.4}) rotate(${t * 12})`}>
            <rect
              x="-34"
              y="-34"
              width="68"
              height="68"
              rx="16"
              fill={palette.accentSecondary}
              stroke="#0F172A"
              strokeWidth="4"
              opacity="0.85"
            />
          </g>
          <g transform={`translate(${125 - driftX * 0.4}, ${1530 - driftY * 0.4}) rotate(${-t * 10})`}>
            <circle
              cx="0"
              cy="0"
              r="32"
              fill={palette.accentPrimary}
              stroke="#0F172A"
              strokeWidth="4"
              opacity="0.85"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (location === 'dark-spotlight') {
    const shift = (t * 36) % 90;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 38%, #172554 0%, #0B1120 58%, #060913 100%)',
          overflow: 'hidden',
        }}
      >
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <pattern
              id="darkBentoGrid"
              width="90"
              height="90"
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(0, ${shift})`}
            >
              <path
                d="M 90 0 L 0 0 0 90"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="1.2"
                opacity="0.12"
              />
              <circle cx="0" cy="0" r="2.2" fill="#FACC15" opacity="0.22" />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill="url(#darkBentoGrid)" />
          <circle cx="200" cy="460" r="280" fill="#2563EB" opacity="0.16" />
          <circle cx="880" cy="1380" r="290" fill="#F59E0B" opacity="0.12" />
        </svg>
      </div>
    );
  }

  // 'minimal-stage' fallback
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(180deg, ${palette.bgPrimary} 0%, ${palette.bgSecondary} 100%)`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 280 + Math.sin(t * 1.1) * 18,
          left: -120,
          width: 480,
          height: 480,
          borderRadius: '50%',
          backgroundColor: `${palette.accentPrimary}16`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 260 + Math.cos(t * 1.1) * 18,
          right: -140,
          width: 520,
          height: 520,
          borderRadius: '50%',
          backgroundColor: `${palette.accentSecondary}18`,
        }}
      />
    </div>
  );
};
