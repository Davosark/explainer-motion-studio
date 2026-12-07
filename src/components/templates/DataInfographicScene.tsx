import React from 'react';
import { spring } from 'remotion';
import type { AccountProfile, InfographicConfig } from '../../types/schema';

interface DataInfographicSceneProps {
  infographic?: InfographicConfig;
  account: AccountProfile;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const DataInfographicScene: React.FC<DataInfographicSceneProps> = ({
  infographic,
  account,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!infographic) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const maxVal = Math.max(1, ...infographic.items.map((i) => i.value));

  return (
    <div
      style={{
        position: 'absolute',
        top: 220,
        left: 48,
        right: 48,
        bottom: 240,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 880,
          backgroundColor: palette.cardBg,
          border: `2px solid ${palette.cardBorder}`,
          borderRadius: 30,
          padding: '32px 34px',
          boxShadow: '0 24px 52px rgba(15, 23, 42, 0.2)',
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 900, color: palette.textPrimary }}>
          {infographic.title}
        </div>
        {infographic.subtitle && (
          <div style={{ fontSize: 21, fontWeight: 600, color: palette.textSecondary, marginTop: 6 }}>
            {infographic.subtitle}
          </div>
        )}

        {infographic.chartType === 'rings' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(3, infographic.items.length)}, 1fr)`,
              gap: 24,
              marginTop: 32,
            }}
          >
            {infographic.items.map((item, idx) => {
              const prog = spring({
                frame: Math.max(0, localFrame - idx * 7),
                fps,
                config: { damping: 16, stiffness: 120 },
              });
              const pct = Math.min(100, Math.max(0, (item.value / maxVal) * 100));
              const r = 68;
              const circ = 2 * Math.PI * r;
              const dashOffset = circ * (1 - (pct / 100) * prog);
              const color = item.color ?? (idx === 0 ? palette.accentPrimary : palette.accentSecondary);

              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                  }}
                >
                  <svg width={170} height={170} viewBox="0 0 170 170">
                    <circle
                      cx={85}
                      cy={85}
                      r={r}
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.22)"
                      strokeWidth={16}
                    />
                    <circle
                      cx={85}
                      cy={85}
                      r={r}
                      fill="none"
                      stroke={color}
                      strokeWidth={16}
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 85 85)"
                    />
                    <text
                      x={85}
                      y={94}
                      textAnchor="middle"
                      fontSize={28}
                      fontWeight={900}
                      fill={palette.textPrimary}
                    >
                      {item.displayValue}
                    </text>
                  </svg>
                  <div style={{ fontSize: 22, fontWeight: 800, color: palette.textPrimary, marginTop: 10 }}>
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 28 }}>
            {infographic.items.map((item, idx) => {
              const prog = spring({
                frame: Math.max(0, localFrame - idx * 7),
                fps,
                config: { damping: 15, stiffness: 140 },
              });
              const widthPct = Math.max(8, (item.value / maxVal) * 100 * prog);
              const color = item.color ?? (idx === 0 ? palette.accentPrimary : palette.accentSecondary);

              return (
                <div key={idx}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: 24, fontWeight: 800, color: palette.textPrimary }}>
                      {item.label}
                    </span>
                    <span style={{ fontSize: 25, fontWeight: 900, color }}>
                      {item.displayValue}
                    </span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 36,
                      borderRadius: 14,
                      backgroundColor: 'rgba(148, 163, 184, 0.18)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${widthPct}%`,
                        height: '100%',
                        borderRadius: 14,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
