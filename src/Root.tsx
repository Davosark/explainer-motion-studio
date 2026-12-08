import React from 'react';
import { Composition, type CalculateMetadataFunction } from 'remotion';
import { ExplainerComposition } from './compositions/ExplainerComposition';
import {
  StoryboardSheetComposition,
  type StoryboardSheetProps,
} from './compositions/StoryboardSheetComposition';
import {
  CharacterPovSheetComposition,
  type CharacterPovSheetProps,
} from './compositions/CharacterPovSheetComposition';
import { ACCOUNT_PRESETS, getAccountPreset } from './accounts/loader';
import type { ExplainerCompositionProps } from './types/schema';

const DEFAULT_STORYBOARD: ExplainerCompositionProps['storyboard'] = {
  episodeId: 'demo-preview',
  accountId: 'nalarmuda',
  title: 'Demo Explainer Motion',
  hook: 'Kenapa visual 3D bikin orang betah nonton sampai habis?',
  cta: 'Follow akun ini untuk episode berikutnya!',
  fps: 30,
  width: 1080,
  height: 1920,
  scenes: [
    {
      id: 'scene-1',
      topicPill: 'DEMO STUDIO 3D',
      topicBadge: 'PREVIEW',
      startSec: 0,
      endSec: 4,
      narration: 'Halo! Ini adalah preview karakter dan tema studio 3D kamu.',
      pose: 'sitting-desk',
      expression: 'happy',
      prop: 'laptop',
      card: {
        type: 'title-hook',
        kicker: 'MOTION EXPLAINER STUDIO',
        title: 'Siap Bikin Konten 3D?',
        subtitle: '4 Titik Check-Up Otomatis',
      },
    },
    {
      id: 'scene-2',
      topicPill: 'ALUR KERJA CEPAT',
      topicBadge: '4 TAHAP',
      startSec: 4,
      endSec: 9,
      narration: 'Cukup isi ide, setujui naskah, pilih voice AI atau manual, lalu render!',
      pose: 'standing-explain',
      expression: 'neutral',
      prop: 'bar-chart',
      card: {
        type: 'checklist',
        title: 'Checkpoint Pipeline',
        badgeRight: 'READY',
        items: [
          { label: '1. Input Ide & Akun', status: 'check' },
          { label: '2. Naskah & Storyboard', status: 'check' },
          { label: '3. Voice Over (AI / Manual)', status: 'check' },
          { label: '4. Render Video 3D', status: 'highlight' },
        ],
      },
    },
  ],
};

const calculateMetadata: CalculateMetadataFunction<ExplainerCompositionProps> = ({
  props,
}) => {
  const fps = props.storyboard?.fps || 30;
  const scenes = props.storyboard?.scenes ?? [];
  const lastEndSec =
    scenes.length > 0 ? Math.max(...scenes.map((s) => s.endSec)) : 9;
  return {
    durationInFrames: Math.max(30, Math.ceil(lastEndSec * fps)),
    fps,
    width: props.storyboard?.width || 1080,
    height: props.storyboard?.height || 1920,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ExplainerComposition"
        component={ExplainerComposition}
        durationInFrames={270}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateMetadata}
        defaultProps={{
          account: getAccountPreset('nalarmuda'),
          storyboard: DEFAULT_STORYBOARD,
          captions: [
            { word: 'Halo!', start: 0.2, end: 0.6 },
            { word: 'Ini', start: 0.7, end: 0.9 },
            { word: 'preview', start: 1.0, end: 1.5 },
            { word: 'studio', start: 1.6, end: 2.1 },
            { word: '3D', start: 2.2, end: 2.6 },
            { word: 'kamu!', start: 2.7, end: 3.3 },
            { word: 'Cukup', start: 4.1, end: 4.5 },
            { word: 'isi', start: 4.6, end: 4.9 },
            { word: 'ide,', start: 5.0, end: 5.4 },
            { word: 'lalu', start: 5.5, end: 5.9 },
            { word: 'render', start: 6.0, end: 6.5 },
            { word: 'otomatis!', start: 6.6, end: 7.4 },
          ],
          audioSrc: null,
          bgmSrc: null,
        }}
      />
      {/* Visual Storyboard Sheet (Check-Up 2) */}
      <Composition
        id="StoryboardSheet"
        component={StoryboardSheetComposition}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1280}
        defaultProps={
          {
            account: getAccountPreset('nalarmuda'),
            storyboard: DEFAULT_STORYBOARD,
            sceneThumbPaths: [],
          } satisfies StoryboardSheetProps
        }
      />
      {/* Character Multi-POV Turnaround & 5-Persona Showcase Sheet */}
      <Composition
        id="CharacterPovSheet"
        component={CharacterPovSheetComposition}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1280}
        defaultProps={
          {
            focusAccountId: 'nalarmuda',
          } satisfies CharacterPovSheetProps
        }
      />
      {/* Quick preview compositions for each of the 5 accounts */}
      {Object.values(ACCOUNT_PRESETS).map((acc) => (
        <Composition
          key={`Preview-${acc.id}`}
          id={`Preview-${acc.id}`}
          component={ExplainerComposition}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            account: acc,
            storyboard: {
              ...DEFAULT_STORYBOARD,
              accountId: acc.id,
              scenes: [
                {
                  ...DEFAULT_STORYBOARD.scenes[0],
                  endSec: 5,
                  topicPill: acc.displayName.toUpperCase(),
                  topicBadge: acc.handle,
                  card: {
                    type: 'title-hook',
                    kicker: acc.niche,
                    title: `Karakter: ${acc.character.name}`,
                    subtitle: acc.handle,
                  },
                },
              ],
            },
            captions: [
              { word: 'Halo,', start: 0.3, end: 0.7 },
              { word: 'ini', start: 0.8, end: 1.1 },
              { word: acc.displayName, start: 1.2, end: 2.2 },
            ],
            audioSrc: null,
            bgmSrc: null,
          }}
        />
      ))}
    </>
  );
};
