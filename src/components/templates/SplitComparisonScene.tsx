import React from 'react';
import { spring } from 'remotion';
import { Check, X, ArrowRight } from 'lucide-react';
import type { AccountProfile, SplitComparisonConfig } from '../../types/schema';

interface SplitComparisonSceneProps {
  comparison?: SplitComparisonConfig;
  account: AccountProfile;
  isDarkBackdrop?: boolean;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const SplitComparisonScene: React.FC<SplitComparisonSceneProps> = ({
  comparison,
  account,
  isDarkBackdrop = false,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!comparison) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);

  const leftEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const rightEnter = spring({
    frame: Math.max(0, localFrame - 8),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const renderSide = (
    title: string,
    status: 'bad' | 'good' | 'neutral' = 'neutral',
    points: string[],
    anim: number
  ) => {
    const borderCol =
      status === 'bad' ? '#EF4444' : status === 'good' ? '#10B981' : palette.accentPrimary;
    const badgeCol = borderCol;

    return (
      <div
        style={{
          flex: 1,
          backgroundColor: '#FFFFFF',
          border: '3.5px solid #0F172A',
          borderLeft: `14px solid ${borderCol}`,
          borderRadius: 28,
          padding: '26px 28px',
          boxShadow: '10px 12px 0px #0F172A, 0 18px 40px rgba(15, 23, 42, 0.16)',
          transform: `translateY(${(1 - anim) * 32}px) scale(${0.95 + 0.05 * anim})`,
          opacity: anim,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 16,
            paddingBottom: 14,
            borderBottom: '2px solid #E2E8F0',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: badgeCol,
              color: '#FFFFFF',
              border: '2.5px solid #0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {status === 'bad' ? (
              <X size={24} strokeWidth={3.2} />
            ) : status === 'good' ? (
              <Check size={24} strokeWidth={3.2} />
            ) : (
              <ArrowRight size={24} strokeWidth={3.2} />
            )}
          </div>
          <span style={{ fontSize: 30, fontWeight: 900, color: '#0F172A' }}>{title}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {points.map((pt, idx) => (
            <div
              key={idx}
              style={{
                fontSize: 23,
                fontWeight: 800,
                color: '#1E293B',
                backgroundColor: status === 'bad' ? '#FEF2F2' : status === 'good' ? '#ECFDF5' : '#F8FAFC',
                border: `2px solid ${status === 'bad' ? '#FECACA' : status === 'good' ? '#A7F3D0' : '#E2E8F0'}`,
                padding: '14px 18px',
                borderRadius: 16,
                lineHeight: 1.35,
              }}
            >
              {pt}
            </div>
          ))}
        </div>
      </div>
    );
  };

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
          fontSize: 36,
          fontWeight: 900,
          color: isDarkBackdrop ? '#F8FAFC' : palette.textPrimary,
          marginBottom: 24,
          textAlign: 'center',
        }}
      >
        {comparison.title}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 880,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {renderSide(comparison.leftTitle, comparison.leftStatus ?? 'bad', comparison.leftPoints, leftEnter)}
        <div style={{ display: 'flex', justifyContent: 'center', margin: '-10px 0', zIndex: 2 }}>
          <div
            style={{
              backgroundColor: '#FACC15',
              color: '#0F172A',
              border: '3px solid #0F172A',
              boxShadow: '4px 4px 0px #0F172A',
              borderRadius: 999,
              padding: '6px 22px',
              fontSize: 21,
              fontWeight: 900,
              letterSpacing: '0.06em',
            }}
          >
            VS
          </div>
        </div>
        {renderSide(comparison.rightTitle, comparison.rightStatus ?? 'good', comparison.rightPoints, rightEnter)}
      </div>
    </div>
  );
};
