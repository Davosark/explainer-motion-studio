import React from 'react';
import { spring } from 'remotion';
import type { AccountProfile, TimelineConfig } from '../../types/schema';

interface TimelineStepsSceneProps {
  timeline?: TimelineConfig;
  account: AccountProfile;
  isDarkBackdrop?: boolean;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const TimelineStepsScene: React.FC<TimelineStepsSceneProps> = ({
  timeline,
  account,
  isDarkBackdrop = false,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!timeline) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const spineProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 220,
        left: 50,
        right: 50,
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
          marginBottom: 28,
          textAlign: 'center',
        }}
      >
        {timeline.title}
      </div>

      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 860,
          paddingLeft: 48,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Progressive Vertical Spine */}
        <div
          style={{
            position: 'absolute',
            left: 18,
            top: 16,
            bottom: 16,
            width: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(148, 163, 184, 0.28)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '100%',
              height: `${spineProgress * 100}%`,
              backgroundColor: palette.accentPrimary,
            }}
          />
        </div>

        {timeline.steps.map((step, idx) => {
          const itemSpring = spring({
            frame: Math.max(0, localFrame - idx * 9),
            fps,
            config: { damping: 14, stiffness: 170 },
          });

          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                backgroundColor: palette.cardBg,
                border: `2px solid ${step.highlight ? palette.accentSecondary : palette.cardBorder}`,
                borderRadius: 22,
                padding: '20px 26px',
                boxShadow: '0 14px 32px rgba(15, 23, 42, 0.14)',
                transform: `translateX(${(1 - itemSpring) * 38}px)`,
                opacity: itemSpring,
              }}
            >
              {/* Timeline Node Dot */}
              <div
                style={{
                  position: 'absolute',
                  left: -40,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  backgroundColor: step.highlight ? palette.accentSecondary : palette.accentPrimary,
                  border: '4px solid #FFFFFF',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                }}
              />
              <div
                style={{
                  fontSize: 17,
                  fontWeight: 900,
                  color: step.highlight ? palette.accentSecondary : palette.accentPrimary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                {step.stepLabel}
              </div>
              <div
                style={{
                  fontSize: 27,
                  fontWeight: 900,
                  color: palette.textPrimary,
                  marginTop: 4,
                }}
              >
                {step.title}
              </div>
              {step.detail && (
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: palette.textSecondary,
                    marginTop: 6,
                  }}
                >
                  {step.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
