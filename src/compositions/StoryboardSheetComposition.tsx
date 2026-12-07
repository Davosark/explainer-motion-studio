import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans';
import type { AccountProfile, EpisodeStoryboard } from '../types/schema';

const { fontFamily } = loadFont('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

export type StoryboardSheetProps = {
  account: AccountProfile;
  storyboard: EpisodeStoryboard;
  sceneThumbPaths: string[]; // relative to public/, e.g. "_active/sb_0.png"
};

export const StoryboardSheetComposition: React.FC<StoryboardSheetProps> = ({
  account,
  storyboard,
  sceneThumbPaths,
}) => {
  const { palette } = account;
  const scenes = storyboard.scenes;
  const cols = scenes.length <= 4 ? 2 : 3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F1F5F9',
        padding: 36,
        fontFamily,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* Top Banner Header (matching reference storyboard style) */}
      <div
        style={{
          background: `linear-gradient(90deg, #0F172A 0%, #1E293B 65%, ${palette.accentPrimary} 100%)`,
          borderRadius: 22,
          padding: '22px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#FFFFFF',
          boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              backgroundColor: palette.accentPrimary,
              color: '#0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              fontWeight: 900,
            }}
          >
            {account.logoMark}
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em' }}>
              Storyboard — {storyboard.title}{' '}
              <span style={{ color: palette.accentSecondary, fontWeight: 700 }}>
                | {account.handle}
              </span>
            </div>
            <div style={{ fontSize: 19, color: '#CBD5E1', marginTop: 4, fontWeight: 600 }}>
              “{storyboard.hook}”
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'rgba(255,255,255,0.14)',
            border: '2px solid rgba(255,255,255,0.28)',
            padding: '10px 20px',
            borderRadius: 999,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          CHECK-UP 2 • {scenes.length} SCENE
        </div>
      </div>

      {/* Scene Panels Grid */}
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: 22,
        }}
      >
        {scenes.map((scene, idx) => {
          const thumb = sceneThumbPaths[idx];
          const templateLabel = scene.template ?? storyboard.defaultTemplate ?? 'host-explainer';
          const charLabel =
            scene.characterMode ?? storyboard.characterMode ?? 'auto';

          return (
            <div
              key={scene.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                border: '2px solid #CBD5E1',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 8px 22px rgba(15, 23, 42, 0.08)',
              }}
            >
              {/* Panel Title Bar */}
              <div
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  padding: '11px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                <span>
                  {idx + 1}. Scene {idx + 1} ({scene.startSec}–{scene.endSec}s) — {templateLabel}
                </span>
                <span
                  style={{
                    backgroundColor: palette.accentSecondary,
                    color: '#0F172A',
                    padding: '3px 10px',
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 900,
                    textTransform: 'uppercase',
                  }}
                >
                  {charLabel}
                </span>
              </div>

              {/* Panel Body: Left Visual Preview + Right Script/Details */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  gap: 16,
                  padding: 16,
                  alignItems: 'stretch',
                }}
              >
                {/* 9:16 Rendered Visual Thumbnail */}
                <div
                  style={{
                    width: 215,
                    flexShrink: 0,
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '2px solid #E2E8F0',
                    backgroundColor: palette.bgPrimary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {thumb ? (
                    <Img
                      src={staticFile(thumb)}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ color: '#94A3B8', fontSize: 15 }}>No Preview</span>
                  )}
                </div>

                {/* Narration & Visual Notes */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#F8FAFC',
                      border: '1.5px solid #CBD5E1',
                      borderRadius: 14,
                      padding: '12px 14px',
                      fontSize: 17,
                      fontWeight: 700,
                      color: '#0F172A',
                      lineHeight: 1.4,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 900,
                        color: '#2563EB',
                        marginBottom: 4,
                        textTransform: 'uppercase',
                      }}
                    >
                      Narasi Voice Over
                    </div>
                    “{scene.narration}”
                  </div>

                  <div
                    style={{
                      backgroundColor: '#EFF6FF',
                      border: '1.5px solid #BFDBFE',
                      borderRadius: 12,
                      padding: '10px 14px',
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#1E293B',
                      lineHeight: 1.38,
                    }}
                  >
                    <div>
                      <strong>Topik:</strong> {scene.topicPill}
                    </div>
                    <div>
                      <strong>Lokasi:</strong> {scene.location ?? 'studio'} •{' '}
                      <strong>Pose:</strong> {scene.pose} ({scene.expression})
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
