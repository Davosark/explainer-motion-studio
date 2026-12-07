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
          backgroundColor: '#FFFFFF',
          border: '4px solid #0F172A',
          borderRadius: 32,
          padding: '34px 36px',
          boxShadow: '14px 16px 0px #0F172A, 0 24px 52px rgba(15, 23, 42, 0.2)',
        }}
      >
        <div style={{ fontSize: 36, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.02em' }}>
          {infographic.title}
        </div>
        {infographic.subtitle && (
          <div
            style={{
              display: 'inline-block',
              backgroundColor: '#FEF3C7',
              border: '2px solid #0F172A',
              borderRadius: 12,
              padding: '6px 14px',
              fontSize: 20,
              fontWeight: 800,
              color: '#0F172A',
              marginTop: 12,
            }}
          >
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
                    <span style={{ fontSize: 25, fontWeight: 800, color: '#0F172A' }}>
                      {item.label}
                    </span>
                    <span style={{ fontSize: 28, fontWeight: 900, color }}>
                      {item.displayValue}
                    </span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 38,
                      borderRadius: 14,
                      border: '2.5px solid #0F172A',
                      backgroundColor: '#F1F5F9',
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
