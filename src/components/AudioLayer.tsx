import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import type { AccountProfile, EpisodeStoryboard } from '../types/schema';

interface AudioLayerProps {
  account: AccountProfile;
  storyboard: EpisodeStoryboard;
  audioSrc: string | null;
  bgmSrc: string | null;
}

export const AudioLayer: React.FC<AudioLayerProps> = ({
  account,
  storyboard,
  audioSrc,
  bgmSrc,
}) => {
  const { fps } = useVideoConfig();
  const sfxEnabled = storyboard.sfxEnabled !== false;
  const resolvedBgm =
    bgmSrc ?? (storyboard.bgmEnabled !== false ? `sfx/bgm-${account.environment}.wav` : null);

  return (
    <>
      {/* Main Voice Over */}
      {audioSrc && <Audio src={staticFile(audioSrc)} volume={1.0} />}

      {/* Subtle Theme-Matched Background Music */}
      {resolvedBgm && <Audio src={staticFile(resolvedBgm)} volume={0.14} loop />}

      {/* Motion Graphics SFX Synced to Scene Transitions & Animated Elements */}
      {sfxEnabled &&
        storyboard.scenes.map((scene, sceneIdx) => {
          const sceneFrame = Math.max(0, Math.round(scene.startSec * fps));
          const cardItems = scene.card?.items ?? [];
          const diagramNodes = scene.diagram?.nodes ?? [];
          const timelineSteps = scene.timeline?.steps ?? [];
          const kineticLines = scene.kinetic?.lines ?? [];
          const boardPoints = scene.stickmanSkit?.boardPoints ?? [];
          const receiptItems = scene.receipt?.items ?? [];
          const socialPillars = scene.socialCta?.pillars ?? [];

          const staggeredCount = Math.max(
            cardItems.length,
            diagramNodes.length,
            timelineSteps.length,
            kineticLines.length,
            boardPoints.length,
            receiptItems.length,
            socialPillars.length
          );

          return (
            <React.Fragment key={`sfx-${scene.id}`}>
              {/* Scene Transition Whoosh (for scene 2 onwards) */}
              {sceneIdx > 0 && (
                <Sequence from={Math.max(0, sceneFrame - 3)} durationInFrames={15}>
                  <Audio src={staticFile('sfx/whoosh.wav')} volume={0.38} />
                </Sequence>
              )}

              {/* Scene Entrance Pop or Highlight Ding */}
              {(scene.card ||
                scene.story ||
                scene.diagram ||
                scene.infographic ||
                scene.comparison ||
                scene.kinetic ||
                scene.timeline ||
                scene.phoneMockup ||
                scene.receipt ||
                scene.socialCta) && (
                <Sequence from={sceneFrame + 2} durationInFrames={18}>
                  <Audio
                    src={staticFile(
                      sceneIdx === storyboard.scenes.length - 1 ? 'sfx/ding.wav' : 'sfx/pop.wav'
                    )}
                    volume={0.4}
                  />
                </Sequence>
              )}

              {/* Staggered Item Pops / Dings */}
              {[...Array(staggeredCount)].map((_, itemIdx) => {
                const itemFrame = sceneFrame + itemIdx * 7 + 4;
                const isHighlight =
                  cardItems[itemIdx]?.status === 'highlight' ||
                  cardItems[itemIdx]?.status === 'check' ||
                  diagramNodes[itemIdx]?.highlight ||
                  timelineSteps[itemIdx]?.highlight;

                return (
                  <Sequence
                    key={`sfx-item-${scene.id}-${itemIdx}`}
                    from={itemFrame}
                    durationInFrames={18}
                  >
                    <Audio
                      src={staticFile(isHighlight ? 'sfx/ding.wav' : 'sfx/pop.wav')}
                      volume={isHighlight ? 0.34 : 0.25}
                    />
                  </Sequence>
                );
              })}
            </React.Fragment>
          );
        })}
    </>
  );
};
