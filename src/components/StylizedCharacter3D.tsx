import React from 'react';
import type {
  CharacterConfig,
  CharacterExpression,
  CharacterPose,
} from '../types/schema';
import { getBlinkOpenness } from '../utils/sync';

interface StylizedCharacter3DProps {
  config: CharacterConfig;
  pose: CharacterPose;
  expression: CharacterExpression;
  talkingIntensity: number;
  frame: number;
  fps: number;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}

/**
 * Smooth, rounded 3D stylized character (non-voxel!) built with Three.js spheres,
 * capsules, and cylinders for a modern vinyl/clay-toy look.
 */
export const StylizedCharacter3D: React.FC<StylizedCharacter3DProps> = ({
  config,
  pose,
  expression,
  talkingIntensity,
  frame,
  fps,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}) => {
  const t = frame / fps;
  const blink = getBlinkOpenness(frame, fps);
  const isSitting = pose === 'sitting-desk' || pose === 'sitting-popcorn';
  const isWalking = pose === 'walking';
  const isRunning = pose === 'running';

  const strideSpeed = isRunning ? 9.5 : isWalking ? 5.5 : 0;
  const legSwing = isWalking || isRunning ? Math.sin(t * strideSpeed) * (isRunning ? 0.6 : 0.38) : 0;
  const strideBounce = isWalking || isRunning ? Math.abs(Math.sin(t * strideSpeed)) * 0.06 : 0;

  const breathY = Math.sin(t * 2.4) * 0.024 + strideBounce;
  const headNod =
    talkingIntensity > 0.1
      ? Math.sin(t * 9) * 0.045 * talkingIntensity
      : Math.sin(t * 1.8) * 0.02;
  const headTilt =
    pose === 'thinking'
      ? 0.13
      : pose === 'waving-cta' || pose === 'celebrating'
        ? -0.07 + Math.sin(t * 3.2) * 0.045
        : Math.sin(t * 1.4) * 0.035;

  // Expressive smooth arm rotations
  let leftArmRotX = 0.06 + Math.sin(t * 2.2) * 0.04;
  let leftArmRotZ = 0.18;
  let rightArmRotX = -0.14 + Math.sin(t * 2.7 + 1) * 0.07;
  let rightArmRotZ = -0.2;

  if (pose === 'standing-explain' || pose === 'pointing-board') {
    leftArmRotX = -0.58 + Math.sin(t * 4.5) * 0.18 * (0.4 + talkingIntensity);
    leftArmRotZ = 0.42;
    rightArmRotX = pose === 'pointing-board' ? -1.1 : -0.28 + Math.cos(t * 3.2) * 0.12;
    rightArmRotZ = pose === 'pointing-board' ? -0.45 : -0.25;
  } else if (pose === 'standing-excited' || pose === 'celebrating') {
    leftArmRotX = -1.45 + Math.sin(t * 6) * 0.16;
    leftArmRotZ = 0.62;
    rightArmRotX = -1.45 + Math.cos(t * 6) * 0.16;
    rightArmRotZ = -0.62;
  } else if (pose === 'waving-cta') {
    leftArmRotX = -0.18;
    leftArmRotZ = 0.24;
    rightArmRotX = -2.25;
    rightArmRotZ = -0.42 + Math.sin(t * 9.5) * 0.34;
  } else if (pose === 'thinking') {
    rightArmRotX = -1.35;
    rightArmRotZ = 0.38;
    leftArmRotX = -0.2;
    leftArmRotZ = 0.2;
  } else if (pose === 'shocked') {
    leftArmRotX = -1.4;
    leftArmRotZ = -0.32;
    rightArmRotX = -1.4;
    rightArmRotZ = 0.32;
  } else if (isWalking || isRunning) {
    leftArmRotX = -legSwing * 0.9;
    leftArmRotZ = 0.18;
    rightArmRotX = legSwing * 0.9;
    rightArmRotZ = -0.18;
  } else if (pose === 'sitting-desk') {
    leftArmRotX = -0.78 + Math.sin(t * 5) * 0.05;
    rightArmRotX = -0.78 + Math.cos(t * 5) * 0.05;
  } else if (pose === 'holding-tablet' || pose === 'holding-book') {
    leftArmRotX = -0.88;
    leftArmRotZ = -0.22;
    rightArmRotX = -0.88;
    rightArmRotZ = 0.22;
  }

  const showHappyEyes =
    expression === 'happy' || pose === 'waving-cta' || pose === 'celebrating';
  const mouthScaleY = pose === 'shocked' ? 1.5 : 0.35 + talkingIntensity * 1.05;
  const mouthScaleX = expression === 'happy' ? 1.25 : 0.95 + talkingIntensity * 0.2;

  return (
    <group
      position={[position[0], position[1] + (isSitting ? -0.18 : 0), position[2]]}
      rotation={[0, rotationY, 0]}
      scale={scale}
    >
      {/* Legs */}
      <group position={[0, isSitting ? 0.5 : 0.48 + strideBounce * 0.5, isSitting ? 0.15 : 0]}>
        {/* Left Leg */}
        <group position={[-0.2, 0, 0]} rotation={[isSitting ? -Math.PI / 2.2 : legSwing, 0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.135, 0.26, 8, 16]} />
            <meshStandardMaterial color={config.pantsColor} roughness={0.65} />
          </mesh>
          {/* Rounded Sneaker + Sole */}
          <group position={[0, -0.44, 0.06]}>
            <mesh castShadow scale={[1, 0.65, 1.35]}>
              <sphereGeometry args={[0.145, 18, 14]} />
              <meshStandardMaterial color={config.shoeColor} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.055, 0]} scale={[1.04, 0.25, 1.38]}>
              <sphereGeometry args={[0.145, 16, 12]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group position={[0.2, 0, 0]} rotation={[isSitting ? -Math.PI / 2.2 : -legSwing, 0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.135, 0.26, 8, 16]} />
            <meshStandardMaterial color={config.pantsColor} roughness={0.65} />
          </mesh>
          <group position={[0, -0.44, 0.06]}>
            <mesh castShadow scale={[1, 0.65, 1.35]}>
              <sphereGeometry args={[0.145, 18, 14]} />
              <meshStandardMaterial color={config.shoeColor} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.055, 0]} scale={[1.04, 0.25, 1.38]}>
              <sphereGeometry args={[0.145, 16, 12]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Upper Body */}
      <group position={[0, 0.5 + breathY, 0]}>
        {/* Sculpted Rounded Crewneck / Sweater Torso */}
        <mesh position={[0, 0.4, 0]} castShadow scale={[1.15, 1.0, 0.78]}>
          <capsuleGeometry args={[0.36, 0.34, 12, 24]} />
          <meshStandardMaterial color={config.outfitColor} roughness={0.58} />
        </mesh>

        {/* Collar Ring */}
        <mesh position={[0, 0.75, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.045, 12, 24]} />
          <meshStandardMaterial color={config.outfitAccent} roughness={0.45} />
        </mesh>

        {/* Minimal Circular Chest Pin */}
        <mesh position={[0.2, 0.5, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.03, 20]} />
          <meshStandardMaterial
            color={config.outfitAccent}
            emissive={config.outfitAccent}
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Smooth Neck */}
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.18, 16]} />
          <meshStandardMaterial color={config.skinColor} roughness={0.55} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.48, 0.66, 0]} rotation={[leftArmRotX, 0, leftArmRotZ]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.105, 0.34, 8, 16]} />
            <meshStandardMaterial color={config.outfitColor} roughness={0.58} />
          </mesh>
          <mesh position={[0, -0.47, 0]} castShadow>
            <sphereGeometry args={[0.105, 16, 14]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group position={[0.48, 0.66, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.105, 0.34, 8, 16]} />
            <meshStandardMaterial color={config.outfitColor} roughness={0.58} />
          </mesh>
          <mesh position={[0, -0.47, 0]} castShadow>
            <sphereGeometry args={[0.105, 16, 14]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Sculpted Rounded Head */}
        <group position={[0, 1.36, 0]} rotation={[headNod, 0, headTilt]}>
          {/* Smooth Main Head Sphere */}
          <mesh castShadow receiveShadow scale={[1.08, 0.98, 0.96]}>
            <sphereGeometry args={[0.56, 28, 24]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>

          {/* Rounded Ears */}
          <mesh position={[-0.6, -0.02, 0]} scale={[0.55, 0.9, 0.7]}>
            <sphereGeometry args={[0.13, 16, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.6, -0.02, 0]} scale={[0.55, 0.9, 0.7]}>
            <sphereGeometry args={[0.13, 16, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>

          {/* Cute Sculpted Nose */}
          <mesh position={[0, -0.03, 0.54]} scale={[1.1, 0.85, 0.9]}>
            <sphereGeometry args={[0.065, 14, 12]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.5} />
          </mesh>

          {/* Warm Soft Blush Cheeks */}
          <mesh position={[-0.31, -0.11, 0.46]} scale={[1.3, 0.75, 0.4]}>
            <sphereGeometry args={[0.075, 14, 12]} />
            <meshStandardMaterial color={config.blushColor} roughness={0.75} transparent opacity={0.75} />
          </mesh>
          <mesh position={[0.31, -0.11, 0.46]} scale={[1.3, 0.75, 0.4]}>
            <sphereGeometry args={[0.075, 14, 12]} />
            <meshStandardMaterial color={config.blushColor} roughness={0.75} transparent opacity={0.75} />
          </mesh>

          {/* Eyes */}
          {showHappyEyes ? (
            <>
              <mesh position={[-0.2, 0.08, 0.5]} rotation={[0, 0, 0.25]} scale={[1, 0.75, 1]}>
                <torusGeometry args={[0.075, 0.024, 10, 20, Math.PI]} />
                <meshStandardMaterial color={config.eyeColor} />
              </mesh>
              <mesh position={[0.2, 0.08, 0.5]} rotation={[0, 0, -0.25]} scale={[1, 0.75, 1]}>
                <torusGeometry args={[0.075, 0.024, 10, 20, Math.PI]} />
                <meshStandardMaterial color={config.eyeColor} />
              </mesh>
            </>
          ) : (
            <>
              {/* Left Eye */}
              <group position={[-0.2, 0.09, 0.49]} scale={[1, Math.max(0.08, blink), 1]}>
                <mesh scale={[1, 1.18, 0.55]}>
                  <sphereGeometry args={[0.095, 18, 14]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
                </mesh>
                <mesh position={[0.015, 0, 0.036]} scale={[1, 1.15, 0.6]}>
                  <sphereGeometry args={[0.065, 16, 12]} />
                  <meshStandardMaterial color={config.eyeColor} roughness={0.15} />
                </mesh>
                <mesh position={[0.035, 0.035, 0.068]}>
                  <sphereGeometry args={[0.022, 10, 10]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.6} />
                </mesh>
              </group>
              {/* Right Eye */}
              <group position={[0.2, 0.09, 0.49]} scale={[1, Math.max(0.08, blink), 1]}>
                <mesh scale={[1, 1.18, 0.55]}>
                  <sphereGeometry args={[0.095, 18, 14]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
                </mesh>
                <mesh position={[-0.015, 0, 0.036]} scale={[1, 1.15, 0.6]}>
                  <sphereGeometry args={[0.065, 16, 12]} />
                  <meshStandardMaterial color={config.eyeColor} roughness={0.15} />
                </mesh>
                <mesh position={[0.01, 0.035, 0.068]}>
                  <sphereGeometry args={[0.022, 10, 10]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.6} />
                </mesh>
              </group>
            </>
          )}

          {/* Curved Eyebrows */}
          <mesh
            position={[-0.2, expression === 'amazed' ? 0.28 : 0.24, 0.49]}
            rotation={[0, 0, expression === 'serious' ? -0.18 : 1.5]}
          >
            <capsuleGeometry args={[0.022, 0.11, 6, 12]} />
            <meshStandardMaterial color={config.hairColor} />
          </mesh>
          <mesh
            position={[0.2, expression === 'amazed' ? 0.28 : 0.24, 0.49]}
            rotation={[0, 0, expression === 'serious' ? 0.18 : 1.64]}
          >
            <capsuleGeometry args={[0.022, 0.11, 6, 12]} />
            <meshStandardMaterial color={config.hairColor} />
          </mesh>

          {/* Animated Rounded Mouth */}
          <group position={[0, -0.21, 0.49]} scale={[mouthScaleX, mouthScaleY, 0.6]}>
            <mesh>
              <sphereGeometry args={[0.085, 16, 12]} />
              <meshStandardMaterial color="#7F1D1D" roughness={0.5} />
            </mesh>
            {talkingIntensity > 0.18 && (
              <mesh position={[0, -0.025, 0.035]} scale={[0.7, 0.5, 0.6]}>
                <sphereGeometry args={[0.06, 12, 10]} />
                <meshStandardMaterial color="#FB7185" roughness={0.6} />
              </mesh>
            )}
          </group>

          {/* Optional Light Facial Hair (Smooth Capsule Style) */}
          {config.facialHair === 'goatee-mustache' && (
            <group position={[0, -0.13, 0.51]}>
              <mesh position={[-0.055, 0, 0]} rotation={[0, 0, 1.38]}>
                <capsuleGeometry args={[0.016, 0.06, 6, 10]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
              <mesh position={[0.055, 0, 0]} rotation={[0, 0, -1.38]}>
                <capsuleGeometry args={[0.016, 0.06, 6, 10]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
              <mesh position={[0, -0.2, -0.02]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.022, 0.09, 6, 10]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
            </group>
          )}

          {/* Smooth Stylish Glasses (optional) */}
          {config.glasses !== 'none' && (
            <group position={[0, 0.09, 0.54]}>
              <mesh position={[-0.2, 0, 0]}>
                <torusGeometry args={[0.115, 0.016, 10, 24]} />
                <meshStandardMaterial color="#1E293B" roughness={0.3} />
              </mesh>
              <mesh position={[0.2, 0, 0]}>
                <torusGeometry args={[0.115, 0.016, 10, 24]} />
                <meshStandardMaterial color="#1E293B" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.014, 0.014, 0.16, 8]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            </group>
          )}

          {/* Smooth Sculpted Hair Crown & Stylish Quiff */}
          <group position={[0, 0.14, -0.04]}>
            {/* Main Rounded Hair Dome */}
            <mesh position={[0, 0.14, -0.04]} scale={[1.12, 0.85, 1.02]} castShadow>
              <sphereGeometry args={[0.55, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.68} />
            </mesh>
            {/* Front Swept Bangs / Quiff */}
            <mesh position={[0.08, 0.42, 0.25]} rotation={[0.35, -0.2, -0.22]} scale={[1.3, 0.72, 0.85]} castShadow>
              <sphereGeometry args={[0.28, 18, 14]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.65} />
            </mesh>
            <mesh position={[-0.22, 0.36, 0.22]} rotation={[0.25, 0.25, 0.3]} scale={[1.0, 0.68, 0.8]} castShadow>
              <sphereGeometry args={[0.22, 16, 12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.65} />
            </mesh>
            {/* Side Hair Taper */}
            <mesh position={[-0.53, 0.04, 0.02]} scale={[0.45, 0.9, 0.7]}>
              <sphereGeometry args={[0.2, 14, 12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.68} />
            </mesh>
            <mesh position={[0.53, 0.04, 0.02]} scale={[0.45, 0.9, 0.7]}>
              <sphereGeometry args={[0.2, 14, 12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.68} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
