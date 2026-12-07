import React from 'react';
import { interpolate, spring } from 'remotion';
import type {
  AccountProfile,
  CharacterMode,
  StorySceneConfig,
  StoryboardScene,
} from '../../types/schema';
import { StickmanCharacter } from '../StickmanCharacter';

interface StorybookSceneProps {
  scene: StoryboardScene;
  story?: StorySceneConfig;
  account: AccountProfile;
  characterMode: CharacterMode;
  talkingIntensity: number;
  frame: number;
  fps: number;
}

export const StorybookScene: React.FC<StorybookSceneProps> = ({
  scene,
  story,
  account,
  characterMode,
  talkingIntensity,
  frame,
  fps,
}) => {
  const { palette } = account;
  const startFrame = Math.round(scene.startSec * fps);
  const localFrame = Math.max(0, frame - startFrame);

  const cardSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const opacity = interpolate(localFrame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const charSlide = interpolate(cardSpring, [0, 1], [60, 0]);

  return (
    <>
      {/* Storybook Chapter Banner in upper zone */}
      {story && (
        <div
          style={{
            position: 'absolute',
            top: 215,
            left: 52,
            right: 52,
            display: 'flex',
            justifyContent: 'center',
            opacity,
            transform: `scale(${0.92 + 0.08 * cardSpring})`,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(255, 251, 235, 0.95)',
              border: '3px solid #D97706',
              borderRadius: 28,
              padding: '22px 32px',
              maxWidth: 880,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 44px rgba(15, 23, 42, 0.22)',
            }}
          >
            {story.chapterLabel && (
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: '#FEF3C7',
                  color: '#B45309',
                  padding: '5px 16px',
                  borderRadius: 999,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  marginBottom: 10,
                }}
              >
                {story.chapterLabel}
              </div>
            )}
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: '#292524',
                lineHeight: 1.22,
              }}
            >
              {story.captionTitle}
            </div>
            {story.narrativeBeat && (
              <div
                style={{
                  fontSize: 23,
                  fontWeight: 600,
                  color: '#57534E',
                  marginTop: 10,
                }}
              >
                {story.narrativeBeat}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Optional Stickman Character placed naturally on the changing world floor */}
      {characterMode === 'stickman' && (
        <div
          style={{
            position: 'absolute',
            bottom: 245,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `translateY(${charSlide}px)`,
            opacity,
          }}
        >
          <StickmanCharacter
            pose={scene.pose}
            expression={scene.expression}
            talkingIntensity={talkingIntensity}
            frame={frame}
            fps={fps}
            palette={palette}
            scale={1.45}
            strokeColor={
              scene.location === 'night-sky' || scene.location === 'space'
                ? '#F8FAFC'
                : '#1C1917'
            }
          />
        </div>
      )}
    </>
  );
};
