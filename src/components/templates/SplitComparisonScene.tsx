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
          backgroundColor: palette.cardBg,
          border: `3px solid ${borderCol}`,
          borderRadius: 26,
          padding: '24px 24px',
          boxShadow: '0 18px 40px rgba(15, 23, 42, 0.16)',
          transform: `translateY(${(1 - anim) * 32}px) scale(${0.95 + 0.05 * anim})`,
          opacity: anim,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
            paddingBottom: 12,
            borderBottom: `2px solid ${borderCol}33`,
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: badgeCol,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {status === 'bad' ? (
              <X size={22} strokeWidth={3} />
            ) : status === 'good' ? (
              <Check size={22} strokeWidth={3} />
            ) : (
              <ArrowRight size={22} strokeWidth={3} />
            )}
          </div>
          <span style={{ fontSize: 27, fontWeight: 900, color: palette.textPrimary }}>{title}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {points.map((pt, idx) => (
            <div
              key={idx}
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: palette.textSecondary,
                backgroundColor: 'rgba(148, 163, 184, 0.1)',
                padding: '12px 16px',
                borderRadius: 14,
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
        {renderSide(comparison.rightTitle, comparison.rightStatus ?? 'good', comparison.rightPoints, rightEnter)}
      </div>
    </div>
  );
};
