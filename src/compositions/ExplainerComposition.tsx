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
  CharacterPov,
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

  const isCardHeavyTemplate =
    template === 'kinetic-typography' ||
    template === 'data-infographic' ||
    template === 'timeline-steps' ||
    template === 'split-comparison' ||
    template === 'phone-ui-mockup' ||
    template === 'receipt-breakdown';

  const resolvedPov: CharacterPov | undefined =
    scene.characterPov ??
    (placement === 'corner-right'
      ? 'hero-3q-right'
      : placement === 'corner-left'
        ? 'hero-3q-left'
        : scene.cameraPreset === 'close-up'
          ? 'close-up'
          : account.character.defaultPov);

  const isCloseUp = resolvedPov === 'close-up' || scene.cameraPreset === 'close-up';

  const charX =
    placement === 'corner-right'
      ? 0.92
      : placement === 'corner-left'
        ? -0.92
        : hasSideProp
          ? -0.45
          : 0;
  const charRotY =
    placement === 'corner-right'
      ? -0.34
      : placement === 'corner-left'
        ? 0.34
        : hasSideProp
          ? 0.16
          : 0;
  const charScale = isCloseUp
    ? 1.32
    : template === 'social-cta-card'
      ? 0.84
      : isCardHeavyTemplate
        ? 0.82
        : placement === 'center'
          ? 1.04
          : 0.84;
  const charYOffset = isCloseUp
    ? -1.28
    : template === 'social-cta-card'
      ? -1.84
      : isCardHeavyTemplate
        ? -1.72
        : location === 'story-room'
          ? -1.28
          : placement === 'center'
            ? -0.82
            : -1.02;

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

          {/* ATM Cinematic 3-Point Studio & Storytelling Lighting */}
          <ambientLight intensity={location === 'story-room' ? 0.56 : 0.68} color="#FFFDF9" />
          <hemisphereLight
            args={[
              location === 'story-room' ? '#FFF3D1' : '#F8FAFC',
              location === 'story-room' ? '#7C4A21' : '#CBD5E1',
              0.46,
            ]}
          />
          {/* Warm Golden Key Light from Upper-Left-Front (casts diagonal floor shadow) */}
          <directionalLight
            position={[-4.2, 6.5, 4.8]}
            intensity={location === 'story-room' ? 1.65 : 1.48}
            color={location === 'story-room' ? '#FFECC8' : '#FFFBEB'}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-bias={-0.0004}
          />
          {/* Cool Soft Fill Light from Right for Designer-Toy Vinyl Shading */}
          <directionalLight position={[4.2, 3.0, 2.8]} intensity={0.54} color="#E0F2FE" />
          {/* Top-Back Rim Separation Light */}
          <directionalLight
            position={[0.6, 5.2, -3.8]}
            intensity={0.82}
            color={location === 'story-room' ? '#FDE68A' : palette.accentSecondary}
          />
          <pointLight position={[0, 3.0, 2.8]} intensity={0.35} color="#FFFBEB" />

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
              /* Real Directional Shadow Receiver + Soft Ambient Contact Shadow */
              <>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
                  <planeGeometry args={[14, 14]} />
                  <shadowMaterial
                    color={location === 'story-room' ? '#2D1204' : '#0F172A'}
                    transparent
                    opacity={location === 'story-room' ? 0.32 : 0.18}
                  />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[charX + 0.08, 0.01, -0.02]}>
                  <circleGeometry args={[0.62 * charScale, 32]} />
                  <meshBasicMaterial
                    color={location === 'story-room' ? '#3B1706' : '#0F172A'}
                    transparent
                    opacity={location === 'story-room' ? 0.22 : 0.14}
                  />
                </mesh>
              </>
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
                pov={resolvedPov}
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

      {/* Card-heavy UI templates automatically dock slightly higher when paired with 3D Co-Host (Template B mode) */}
      <div
        style={
          is3DCharacter && isCardHeavyTemplate
            ? {
                position: 'absolute',
                inset: 0,
                transform: 'translateY(-115px) scale(0.82)',
                transformOrigin: 'top center',
                pointerEvents: 'none',
              }
            : { position: 'absolute', inset: 0, pointerEvents: 'none' }
        }
      >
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
      </div>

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
