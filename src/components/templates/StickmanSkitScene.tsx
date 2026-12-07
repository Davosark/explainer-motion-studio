import React from 'react';
import { interpolate, spring } from 'remotion';
import type { AccountProfile, StickmanSkitConfig, StoryboardScene } from '../../types/schema';
import { StickmanCharacter } from '../StickmanCharacter';

interface StickmanSkitSceneProps {
  scene: StoryboardScene;
  skit?: StickmanSkitConfig;
  account: AccountProfile;
  talkingIntensity: number;
  frame: number;
  fps: number;
}

export const StickmanSkitScene: React.FC<StickmanSkitSceneProps> = ({
  scene,
  skit,
  account,
  talkingIntensity,
  frame,
  fps,
}) => {
  const { palette } = account;
  const startFrame = Math.round(scene.startSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 165 },
  });
  const isDarkBg =
    scene.location === 'cyber-grid' ||
    scene.location === 'night-sky' ||
    scene.location === 'space' ||
    account.environment === 'cosmic-lab';
  const ink = isDarkBg ? '#F8FAFC' : '#0F172A';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      {/* Whiteboard or Thought Bubble Prop in upper-middle area */}
      {skit?.prop === 'whiteboard' && (
        <div
          style={{
            position: 'absolute',
            top: 225,
            left: 56,
            right: 56,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(localFrame, [0, 8], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${0.92 + 0.08 * enter})`,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: `6px solid ${palette.accentPrimary}`,
              borderRadius: 24,
              padding: '22px 28px',
              width: '100%',
              maxWidth: 840,
              boxShadow: '0 20px 44px rgba(15, 23, 42, 0.18)',
            }}
          >
            <div
              style={{
                fontSize: 30,
                fontWeight: 900,
                color: '#0F172A',
                marginBottom: 12,
                borderBottom: '2px solid #E2E8F0',
                paddingBottom: 10,
              }}
            >
              {skit.boardTitle ?? scene.topicPill}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(skit.boardPoints ?? []).map((pt, i) => {
                const ptSpring = spring({
                  frame: Math.max(0, localFrame - i * 8),
                  fps,
                  config: { damping: 14, stiffness: 180 },
                });
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      fontSize: 25,
                      fontWeight: 700,
                      color: '#1E293B',
                      opacity: ptSpring,
                      transform: `translateX(${(1 - ptSpring) * 20}px)`,
                    }}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: palette.accentSecondary,
                        flexShrink: 0,
                      }}
                    />
                    <span>{pt}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {skit?.prop === 'thought-bubble' && skit.bubbleText && (
        <div
          style={{
            position: 'absolute',
            top: 260,
            left: 90,
            right: 90,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${0.85 + 0.15 * enter})`,
            opacity: enter,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: `4px solid ${ink}`,
              borderRadius: 42,
              padding: '24px 34px',
              fontSize: 34,
              fontWeight: 800,
              color: '#0F172A',
              textAlign: 'center',
              boxShadow: '0 16px 32px rgba(15, 23, 42, 0.16)',
            }}
          >
            {skit.bubbleText}
          </div>
        </div>
      )}

      {/* Stickman Cast (Solo or Duo Conversation) */}
      <div
        style={{
          position: 'absolute',
          bottom: 240,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          gap: skit?.mode === 'duo' ? 40 : 0,
          transform: `translateY(${(1 - enter) * 50}px)`,
          opacity: enter,
        }}
      >
        <StickmanCharacter
          pose={scene.pose}
          expression={scene.expression}
          talkingIntensity={talkingIntensity}
          frame={frame}
          fps={fps}
          palette={palette}
          scale={skit?.mode === 'duo' ? 1.35 : 1.55}
          strokeColor={ink}
        />

        {skit?.mode === 'duo' && (
          <div style={{ position: 'relative' }}>
            {skit.partnerBubble && (
              <div
                style={{
                  position: 'absolute',
                  top: -70,
                  right: 10,
                  backgroundColor: palette.accentSecondary,
                  color: '#0F172A',
                  padding: '10px 20px',
                  borderRadius: 20,
                  fontSize: 22,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
                }}
              >
                {skit.partnerBubble}
              </div>
            )}
            <StickmanCharacter
              pose={skit.partnerPose ?? 'thinking'}
              expression="neutral"
              talkingIntensity={0}
              frame={frame + 18}
              fps={fps}
              palette={palette}
              scale={1.35}
              mirrored
              strokeColor={ink}
              accentColor={palette.accentSecondary}
            />
          </div>
        )}
      </div>
    </div>
  );
};
