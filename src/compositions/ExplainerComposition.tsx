import React, { useEffect } from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans';
import type {
  CharacterMode,
  ExplainerCompositionProps,
  SceneLocation,
  SceneTemplate,
} from '../types/schema';
import { getActiveScene, getTalkingIntensity } from '../utils/sync';
import { StudioEnvironment3D } from '../components/StudioEnvironment3D';
import { VoxelCharacter3D } from '../components/VoxelCharacter3D';
import { StylizedCharacter3D } from '../components/StylizedCharacter3D';
import { Props3D } from '../components/Props3D';
import { StickmanCharacter } from '../components/StickmanCharacter';
import { SceneBackgroundWorlds } from '../components/SceneBackgroundWorlds';
import { TopHudOverlay } from '../components/TopHudOverlay';
import { FloatingCardsOverlay } from '../components/FloatingCardsOverlay';
import { DynamicCaptions } from '../components/DynamicCaptions';
import { AudioLayer } from '../components/AudioLayer';
import { HardwareDiagramScene } from '../components/templates/HardwareDiagramScene';
import { StorybookScene } from '../components/templates/StorybookScene';
import { StickmanSkitScene } from '../components/templates/StickmanSkitScene';
import { KineticTypographyScene } from '../components/templates/KineticTypographyScene';
import { DataInfographicScene } from '../components/templates/DataInfographicScene';
import { TimelineStepsScene } from '../components/templates/TimelineStepsScene';
import { SplitComparisonScene } from '../components/templates/SplitComparisonScene';
import { PhoneMockupScene } from '../components/templates/PhoneMockupScene';
import { ReceiptBreakdownScene } from '../components/templates/ReceiptBreakdownScene';
import { SocialFollowCtaScene } from '../components/templates/SocialFollowCtaScene';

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

  const template: SceneTemplate =
    scene.template ?? storyboard.defaultTemplate ?? 'host-explainer';

  const characterMode: CharacterMode =
    scene.characterMode ??
    storyboard.characterMode ??
    (template === 'hardware-diagram' ||
    template === 'kinetic-typography' ||
    template === 'data-infographic' ||
    template === 'timeline-steps' ||
    template === 'split-comparison' ||
    template === 'phone-ui-mockup' ||
    template === 'receipt-breakdown' ||
    template === 'social-cta-card'
      ? 'none'
      : template === 'stickman-skit'
        ? 'stickman'
        : 'voxel');

  const location: SceneLocation =
    scene.location ??
    (template === 'hardware-diagram'
      ? 'cyber-grid'
      : template === 'phone-ui-mockup' ||
          template === 'receipt-breakdown' ||
          template === 'social-cta-card'
        ? 'editorial-grid'
        : characterMode === 'voxel'
          ? 'studio'
          : 'minimal-stage');

  const isDarkBackdrop =
    location === 'cyber-grid' ||
    location === 'dark-spotlight' ||
    location === 'night-sky' ||
    location === 'space' ||
    location === 'ocean' ||
    (location === 'studio' && account.environment === 'cosmic-lab');

  const is3DCharacter = characterMode === 'voxel' || characterMode === 'stylized-3d';
  const placement = scene.characterPlacement ?? 'center';
  const hasSideProp = scene.prop !== 'none' && scene.prop !== 'laptop';
  const charX =
    placement === 'corner-right'
      ? 0.84
      : placement === 'corner-left'
        ? -0.84
        : hasSideProp
          ? -0.45
          : 0;
  const charRotY =
    placement === 'corner-right'
      ? -0.26
      : placement === 'corner-left'
        ? 0.26
        : hasSideProp
          ? 0.16
          : 0;
  const charScale =
    template === 'social-cta-card' ? 0.84 : placement === 'center' ? 1 : 0.78;
  const charYOffset =
    template === 'social-cta-card' ? -1.78 : placement === 'center' ? -0.85 : -0.98;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${palette.bgPrimary} 0%, ${palette.bgSecondary} 100%)`,
        fontFamily,
      }}
    >
      {/* Voice Over + Theme BGM + Scene/Card SFX */}
      <AudioLayer
        account={account}
        storyboard={storyboard}
        audioSrc={audioSrc}
        bgmSrc={bgmSrc}
      />

      {/* Dynamic World Backdrop (when not inside 3D voxel studio) */}
      {location !== 'studio' && (
        <SceneBackgroundWorlds
          location={location}
          palette={palette}
          frame={frame}
          fps={fps}
        />
      )}

      {/* 3D Character Stage (active when characterMode === 'voxel' or 'stylized-3d') */}
      {is3DCharacter && (
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          gl={{ alpha: true }}
          camera={{
            position: [0, 1.85, 9.4],
            fov: 38,
            near: 0.1,
            far: 100,
          }}
        >
          <CameraRig targetY={1.55} />
          {location === 'studio' && (
            <>
              <color attach="background" args={[palette.bgPrimary]} />
              <fog attach="fog" args={[palette.bgPrimary, 9.5, 19]} />
            </>
          )}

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

          <group position={[0, charYOffset, 0]}>
            {location === 'studio' ? (
              <StudioEnvironment3D
                preset={account.environment}
                palette={palette}
                pose={scene.pose}
                frame={frame}
                fps={fps}
              />
            ) : (
              /* Ground Contact Shadow so 3D Character stands naturally on 2D/2.5D worlds */
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[charX, 0.01, 0]}>
                <circleGeometry args={[0.72 * charScale, 32]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.22} />
              </mesh>
            )}

            {characterMode === 'stylized-3d' ? (
              <StylizedCharacter3D
                config={account.character}
                pose={scene.pose}
                expression={scene.expression}
                talkingIntensity={talkingIntensity}
                frame={frame}
                fps={fps}
                position={[charX, 0, 0]}
                rotationY={charRotY}
                scale={charScale}
              />
            ) : (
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
            )}

            <Props3D
              prop={scene.prop}
              palette={palette}
              frame={frame}
              fps={fps}
              sceneStartSec={scene.startSec}
            />
          </group>
        </ThreeCanvas>
      )}

      {/* Stickman Character for host-explainer mode */}
      {template === 'host-explainer' && characterMode === 'stickman' && (
        <div
          style={{
            position: 'absolute',
            bottom: 245,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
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
              location === 'cyber-grid' || location === 'night-sky' || location === 'space'
                ? '#F8FAFC'
                : '#0F172A'
            }
          />
        </div>
      )}

      {/* Specialized Motion Graphic Template Overlays */}
      {template === 'host-explainer' && (
        <FloatingCardsOverlay
          card={scene.card}
          account={account}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'hardware-diagram' && (
        <HardwareDiagramScene
          diagram={scene.diagram}
          account={account}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'storybook-scene' && (
        <StorybookScene
          scene={scene}
          story={scene.story}
          account={account}
          characterMode={characterMode}
          talkingIntensity={talkingIntensity}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'stickman-skit' && (
        <StickmanSkitScene
          scene={scene}
          skit={scene.stickmanSkit}
          account={account}
          talkingIntensity={talkingIntensity}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'kinetic-typography' && (
        <KineticTypographyScene
          kinetic={scene.kinetic}
          account={account}
          isDarkBackdrop={isDarkBackdrop}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'data-infographic' && (
        <DataInfographicScene
          infographic={scene.infographic}
          account={account}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'timeline-steps' && (
        <TimelineStepsScene
          timeline={scene.timeline}
          account={account}
          isDarkBackdrop={isDarkBackdrop}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'split-comparison' && (
        <SplitComparisonScene
          comparison={scene.comparison}
          account={account}
          isDarkBackdrop={isDarkBackdrop}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'phone-ui-mockup' && (
        <PhoneMockupScene
          phoneMockup={scene.phoneMockup}
          account={account}
          isDarkBackdrop={isDarkBackdrop}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'receipt-breakdown' && (
        <ReceiptBreakdownScene
          receipt={scene.receipt}
          account={account}
          isDarkBackdrop={isDarkBackdrop}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {template === 'social-cta-card' && (
        <SocialFollowCtaScene
          socialCta={scene.socialCta}
          account={account}
          isDarkBackdrop={isDarkBackdrop}
          has3dHost={is3DCharacter}
          sceneStartSec={scene.startSec}
          frame={frame}
          fps={fps}
        />
      )}

      {/* Top Account Bar + Dynamic Topic Pill */}
      <TopHudOverlay
        account={account}
        scene={scene}
        sceneIndex={sceneIndex}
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
