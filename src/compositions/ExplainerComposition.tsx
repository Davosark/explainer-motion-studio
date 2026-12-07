import React, { useEffect } from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans';
import type { ExplainerCompositionProps } from '../types/schema';
import { getActiveScene, getTalkingIntensity } from '../utils/sync';
import { StudioEnvironment3D } from '../components/StudioEnvironment3D';
import { VoxelCharacter3D } from '../components/VoxelCharacter3D';
import { Props3D } from '../components/Props3D';
import { TopHudOverlay } from '../components/TopHudOverlay';
import { FloatingCardsOverlay } from '../components/FloatingCardsOverlay';
import { DynamicCaptions } from '../components/DynamicCaptions';

const { fontFamily } = loadFont('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

const CameraRig: React.FC<{ targetY?: number }> = ({ targetY = 1.55 }) => {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, targetY, 0);
  }, [camera, targetY]);
  return null;
};

export const ExplainerComposition: React.FC<ExplainerCompositionProps> = ({
  account,
  storyboard,
  captions,
  audioSrc,
  bgmSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const currentTimeSec = frame / fps;

  const { scene, index: sceneIndex } = getActiveScene(currentTimeSec, storyboard.scenes);
  const talkingIntensity = getTalkingIntensity(currentTimeSec, captions);
  const { palette } = account;

  // Slight camera/character horizontal offset when a side 3D prop is present
  const hasSideProp = scene.prop !== 'none' && scene.prop !== 'laptop';
  const charX = hasSideProp ? -0.45 : 0;
  const charRotY = hasSideProp ? 0.16 : 0;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${palette.bgPrimary} 0%, ${palette.bgSecondary} 100%)`,
        fontFamily,
      }}
    >
      {/* Voice Over Audio */}
      {audioSrc && <Audio src={staticFile(audioSrc)} volume={1.0} />}
      {/* Optional Background Music */}
      {bgmSrc && <Audio src={staticFile(bgmSrc)} volume={0.14} loop />}

      {/* 3D Voxel Scene */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{
          position: [0, 1.85, 9.4],
          fov: 38,
          near: 0.1,
          far: 100,
        }}
      >
        <CameraRig targetY={1.55} />
        <color attach="background" args={[palette.bgPrimary]} />
        <fog attach="fog" args={[palette.bgPrimary, 9.5, 19]} />

        {/* Studio Lighting */}
        <ambientLight intensity={0.95} />
        <directionalLight
          position={[3.5, 6.5, 4.5]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-3.5, 3, 2]} intensity={0.45} color={palette.accentPrimary} />
        <pointLight position={[0, 3.2, 2.5]} intensity={0.5} color="#FFFBEB" />

        {/* Position whole 3D stage slightly lower so top 40% stays clear for HUD & cards */}
        <group position={[0, -0.85, 0]}>
          {/* Theme Environment */}
          <StudioEnvironment3D
            preset={account.environment}
            palette={palette}
            pose={scene.pose}
            frame={frame}
            fps={fps}
          />

          {/* Consistent Account Character */}
          <VoxelCharacter3D
            config={account.character}
            pose={scene.pose}
            expression={scene.expression}
            talkingIntensity={talkingIntensity}
            frame={frame}
            fps={fps}
            position={[charX, 0, 0]}
            rotationY={charRotY}
          />

          {/* Dynamic Scene 3D Prop */}
          <Props3D
            prop={scene.prop}
            palette={palette}
            frame={frame}
            fps={fps}
            sceneStartSec={scene.startSec}
          />
        </group>
      </ThreeCanvas>

      {/* Top Account Bar + Dynamic Topic Pill */}
      <TopHudOverlay
        account={account}
        scene={scene}
        sceneIndex={sceneIndex}
        frame={frame}
        fps={fps}
      />

      {/* Floating 2.5D Cards (Checklists, Titles, Comparisons) */}
      <FloatingCardsOverlay
        card={scene.card}
        account={account}
        sceneStartSec={scene.startSec}
        frame={frame}
        fps={fps}
      />

      {/* Word-by-word Synced Captions */}
      <DynamicCaptions
        captions={captions}
        currentTimeSec={currentTimeSec}
        palette={palette}
      />
    </AbsoluteFill>
  );
};
