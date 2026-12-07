import React from 'react';
import { interpolate } from 'remotion';
import type { AccountProfile, StoryboardScene } from '../types/schema';

interface TopHudOverlayProps {
  account: AccountProfile;
  scene: StoryboardScene;
  sceneIndex: number;
  frame: number;
  fps: number;
}

export const TopHudOverlay: React.FC<TopHudOverlayProps> = ({
  account,
  scene,
  sceneIndex,
  frame,
  fps,
}) => {
  const sceneStartFrame = Math.round(scene.startSec * fps);
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const pillOpacity = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pillY = interpolate(localFrame, [0, 10], [-10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const { palette } = account;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: '54px 44px 0 44px',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {/* Top Bar: @handle left, Brand Logo right */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            padding: '10px 20px 10px 12px',
            borderRadius: 999,
            boxShadow: '0 6px 20px rgba(15, 23, 42, 0.1)',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: palette.accentPrimary,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            {account.logoMark}
          </div>
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#0F172A',
              letterSpacing: '-0.02em',
            }}
          >
            {account.handle}
          </span>
        </div>

        {/* Top-Right Brand Mark */}
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundColor: palette.badgeBg,
            color: palette.badgeText,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.18)',
          }}
        >
          {account.logoMark}
        </div>
      </div>

      {/* Topic / Chapter Pill (Centered, animates per scene) */}
      <div
        key={`pill-${sceneIndex}-${scene.id}`}
        style={{
          display: 'flex',
          justifyContent: 'center',
          opacity: pillOpacity,
          transform: `translateY(${pillY}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            padding: '14px 24px',
            borderRadius: 24,
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.12)',
            border: `2px solid ${palette.cardBorder}`,
            maxWidth: '94%',
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: palette.accentPrimary,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: '#0F172A',
              letterSpacing: '-0.01em',
            }}
          >
            {scene.topicPill}
          </span>
          {scene.topicBadge && (
            <span
              style={{
                backgroundColor: palette.accentSecondary,
                color: '#0F172A',
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 19,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {scene.topicBadge}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
