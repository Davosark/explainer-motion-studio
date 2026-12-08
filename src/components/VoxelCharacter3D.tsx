import React from 'react';
import type {
  CharacterConfig,
  CharacterExpression,
  CharacterPose,
} from '../types/schema';
import { getBlinkOpenness } from '../utils/sync';

interface VoxelCharacter3DProps {
  config: CharacterConfig;
  pose: CharacterPose;
  expression: CharacterExpression;
  talkingIntensity: number;
  frame: number;
  fps: number;
  position?: [number, number, number];
  rotationY?: number;
}

export const VoxelCharacter3D: React.FC<VoxelCharacter3DProps> = ({
  config,
  pose,
  expression,
  talkingIntensity,
  frame,
  fps,
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const t = frame / fps;
  const blink = getBlinkOpenness(frame, fps);
  const isSitting = pose === 'sitting-desk' || pose === 'sitting-popcorn';
  const isWalking = pose === 'walking';
  const isRunning = pose === 'running';

  const strideSpeed = isRunning ? 9.5 : isWalking ? 5.5 : 0;
  const legSwing = isWalking || isRunning ? Math.sin(t * strideSpeed) * (isRunning ? 0.65 : 0.42) : 0;
  const strideBounce = isWalking || isRunning ? Math.abs(Math.sin(t * strideSpeed)) * (isRunning ? 0.1 : 0.055) : 0;

  // Gentle organic breathing & head motion
  const breathY = Math.sin(t * 2.6) * 0.025 + strideBounce;
  const headNod =
    talkingIntensity > 0.1
      ? Math.sin(t * 9.5) * 0.04 * talkingIntensity
      : Math.sin(t * 1.8) * 0.02;
  const headTilt =
    pose === 'thinking'
      ? 0.12
      : pose === 'shocked'
        ? Math.sin(t * 14) * 0.03
        : pose === 'waving-cta' || pose === 'celebrating'
          ? -0.06 + Math.sin(t * 3) * 0.04
          : Math.sin(t * 1.4) * 0.035;

  // Arm animations by pose
  let leftArmRotX = 0.08 + Math.sin(t * 2.2) * 0.05;
  let leftArmRotZ = 0.12;
  let rightArmRotX = -0.15 + Math.sin(t * 2.8 + 1) * 0.08;
  let rightArmRotZ = -0.14;

  if (pose === 'standing-explain' || pose === 'pointing-board') {
    leftArmRotX = -0.55 + Math.sin(t * 4.5) * 0.18 * (0.4 + talkingIntensity);
    leftArmRotZ = 0.35;
    rightArmRotX = pose === 'pointing-board' ? -1.05 : -0.25 + Math.cos(t * 3.2) * 0.12;
    rightArmRotZ = pose === 'pointing-board' ? -0.42 : -0.22;
  } else if (pose === 'standing-excited' || pose === 'celebrating') {
    leftArmRotX = -1.35 + Math.sin(t * 6) * 0.18;
    leftArmRotZ = 0.55;
    rightArmRotX = -1.35 + Math.cos(t * 6) * 0.18;
    rightArmRotZ = -0.55;
  } else if (pose === 'waving-cta') {
    leftArmRotX = -0.2;
    leftArmRotZ = 0.2;
    rightArmRotX = -2.1;
    rightArmRotZ = -0.45 + Math.sin(t * 9) * 0.32;
  } else if (pose === 'thinking') {
    rightArmRotX = -1.25;
    rightArmRotZ = 0.35;
    leftArmRotX = -0.2;
    leftArmRotZ = 0.15;
  } else if (pose === 'shocked') {
    leftArmRotX = -1.35;
    leftArmRotZ = -0.28;
    rightArmRotX = -1.35;
    rightArmRotZ = 0.28;
  } else if (isWalking || isRunning) {
    leftArmRotX = -legSwing * 0.9;
    leftArmRotZ = 0.16;
    rightArmRotX = legSwing * 0.9;
    rightArmRotZ = -0.16;
  } else if (pose === 'sitting-desk') {
    leftArmRotX = -0.75 + Math.sin(t * 6) * 0.06;
    rightArmRotX = -0.75 + Math.cos(t * 6) * 0.06;
  } else if (pose === 'holding-tablet' || pose === 'holding-book') {
    leftArmRotX = -0.85;
    leftArmRotZ = -0.22;
    rightArmRotX = -0.85;
    rightArmRotZ = 0.22;
  } else if (pose === 'sitting-popcorn') {
    leftArmRotX = -0.7;
    leftArmRotZ = -0.18;
    rightArmRotX = -0.85 + Math.sin(t * 3) * 0.1;
    rightArmRotZ = 0.18;
  }

  const mouthHeight = pose === 'shocked' ? 0.18 : 0.04 + talkingIntensity * 0.14;
  const mouthWidth = expression === 'happy' ? 0.24 : pose === 'shocked' ? 0.16 : 0.19 + talkingIntensity * 0.05;
  const showHappyEyes = expression === 'happy' || pose === 'waving-cta' || pose === 'celebrating';

  return (
    <group position={[position[0], position[1] + (isSitting ? -0.22 : 0), position[2]]} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      <group position={[0, isSitting ? 0.48 : 0.42 + strideBounce * 0.6, isSitting ? 0.18 : 0]}>
        {/* Left Leg */}
        <group position={[-0.22, 0, 0]} rotation={[isSitting ? -Math.PI / 2.2 : legSwing, 0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.3, 0.48, 0.32]} />
            <meshStandardMaterial color={config.pantsColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.49, 0.05]} castShadow>
            <boxGeometry args={[0.32, 0.14, 0.42]} />
            <meshStandardMaterial color={config.shoeColor} roughness={0.6} />
          </mesh>
        </group>
        {/* Right Leg */}
        <group position={[0.22, 0, 0]} rotation={[isSitting ? -Math.PI / 2.2 : -legSwing, 0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.3, 0.48, 0.32]} />
            <meshStandardMaterial color={config.pantsColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.49, 0.05]} castShadow>
            <boxGeometry args={[0.32, 0.14, 0.42]} />
            <meshStandardMaterial color={config.shoeColor} roughness={0.6} />
          </mesh>
        </group>
      </group>

      {/* Torso + Arms + Head */}
      <group position={[0, 0.48 + breathY, 0]}>
        {/* Hoodie / Torso */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[0.84, 0.78, 0.52]} />
          <meshStandardMaterial color={config.outfitColor} roughness={0.7} />
        </mesh>
        {/* Hoodie Pocket */}
        <mesh position={[0, 0.16, 0.27]} castShadow>
          <boxGeometry args={[0.52, 0.22, 0.04]} />
          <meshStandardMaterial color={config.outfitColor} roughness={0.65} />
        </mesh>
        {/* Chest Accent Emblem */}
        <mesh position={[0.22, 0.48, 0.275]}>
          <boxGeometry args={[0.14, 0.14, 0.03]} />
          <meshStandardMaterial color={config.outfitAccent} emissive={config.outfitAccent} emissiveIntensity={0.25} />
        </mesh>
        {/* Hoodie Strings */}
        <mesh position={[-0.1, 0.62, 0.275]}>
          <boxGeometry args={[0.04, 0.2, 0.02]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0.1, 0.62, 0.275]}>
          <boxGeometry args={[0.04, 0.2, 0.02]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>

        {/* Optional Scarf Accessory */}
        {config.accessory === 'scarf' && (
          <group position={[0, 0.75, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.9, 0.14, 0.58]} />
              <meshStandardMaterial color={config.accessoryColor} roughness={0.8} />
            </mesh>
            <mesh position={[0.2, -0.18, 0.28]} castShadow>
              <boxGeometry args={[0.18, 0.3, 0.08]} />
              <meshStandardMaterial color={config.accessoryColor} roughness={0.8} />
            </mesh>
          </group>
        )}

        {/* Left Arm */}
        <group position={[-0.56, 0.66, 0]} rotation={[leftArmRotX, 0, leftArmRotZ]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.24, 0.52, 0.26]} />
            <meshStandardMaterial color={config.outfitColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.54, 0]} castShadow>
            <boxGeometry args={[0.2, 0.14, 0.22]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group position={[0.56, 0.66, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.24, 0.52, 0.26]} />
            <meshStandardMaterial color={config.outfitColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.54, 0]} castShadow>
            <boxGeometry args={[0.2, 0.14, 0.22]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.6} />
          </mesh>
          {/* Optional Held Tablet / Book in front of hands */}
          {pose === 'holding-tablet' && (
            <group position={[-0.56, -0.46, 0.35]} rotation={[0.45, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.68, 0.48, 0.05]} />
                <meshStandardMaterial color="#1E293B" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <boxGeometry args={[0.6, 0.4, 0.01]} />
                <meshStandardMaterial color={config.outfitAccent} emissive={config.outfitAccent} emissiveIntensity={0.45} />
              </mesh>
            </group>
          )}
          {pose === 'holding-book' && (
            <group position={[-0.56, -0.45, 0.35]} rotation={[0.5, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.66, 0.46, 0.08]} />
                <meshStandardMaterial color="#78350F" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.02, 0.045]}>
                <boxGeometry args={[0.58, 0.38, 0.04]} />
                <meshStandardMaterial color="#FEF3C7" roughness={0.9} />
              </mesh>
            </group>
          )}
          {pose === 'sitting-popcorn' && (
            <group position={[-0.4, -0.45, 0.38]}>
              <mesh castShadow>
                <boxGeometry args={[0.26, 0.32, 0.26]} />
                <meshStandardMaterial color="#EF4444" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <boxGeometry args={[0.22, 0.1, 0.22]} />
                <meshStandardMaterial color="#FDE047" roughness={0.8} />
              </mesh>
            </group>
          )}
        </group>

        {/* Head Group (Big iconic voxel chibi head!) */}
        <group position={[0, 1.32, 0]} rotation={[headNod, 0, headTilt]}>
          {/* Main Head Cube */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.22, 1.06, 1.06]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.65} />
          </mesh>

          {/* Ears */}
          <mesh position={[-0.65, -0.04, 0]} castShadow>
            <boxGeometry args={[0.1, 0.24, 0.18]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.65} />
          </mesh>
          <mesh position={[0.65, -0.04, 0]} castShadow>
            <boxGeometry args={[0.1, 0.24, 0.18]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.65} />
          </mesh>

          {/* Blush Cheeks */}
          <mesh position={[-0.38, -0.14, 0.535]}>
            <boxGeometry args={[0.18, 0.09, 0.015]} />
            <meshStandardMaterial color={config.blushColor} roughness={0.8} />
          </mesh>
          <mesh position={[0.38, -0.14, 0.535]}>
            <boxGeometry args={[0.18, 0.09, 0.015]} />
            <meshStandardMaterial color={config.blushColor} roughness={0.8} />
          </mesh>

          {/* Eyes */}
          {showHappyEyes ? (
            <>
              {/* Happy ^ ^ Arcs */}
              <group position={[-0.28, 0.06, 0.54]}>
                <mesh position={[-0.04, 0.02, 0]} rotation={[0, 0, 0.5]}>
                  <boxGeometry args={[0.12, 0.055, 0.02]} />
                  <meshStandardMaterial color={config.eyeColor} />
                </mesh>
                <mesh position={[0.04, 0.02, 0]} rotation={[0, 0, -0.5]}>
                  <boxGeometry args={[0.12, 0.055, 0.02]} />
                  <meshStandardMaterial color={config.eyeColor} />
                </mesh>
              </group>
              <group position={[0.28, 0.06, 0.54]}>
                <mesh position={[-0.04, 0.02, 0]} rotation={[0, 0, 0.5]}>
                  <boxGeometry args={[0.12, 0.055, 0.02]} />
                  <meshStandardMaterial color={config.eyeColor} />
                </mesh>
                <mesh position={[0.04, 0.02, 0]} rotation={[0, 0, -0.5]}>
                  <boxGeometry args={[0.12, 0.055, 0.02]} />
                  <meshStandardMaterial color={config.eyeColor} />
                </mesh>
              </group>
            </>
          ) : (
            <>
              {/* Left Eye */}
              <group position={[-0.27, 0.06, 0.535]} scale={[1, Math.max(0.08, blink), 1]}>
                <mesh>
                  <boxGeometry args={[0.18, 0.22, 0.02]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
                <mesh position={[0.02, 0, 0.012]}>
                  <boxGeometry args={[0.12, 0.16, 0.02]} />
                  <meshStandardMaterial color={config.eyeColor} />
                </mesh>
                <mesh position={[0.04, 0.04, 0.022]}>
                  <boxGeometry args={[0.045, 0.045, 0.015]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
                </mesh>
              </group>
              {/* Right Eye */}
              <group position={[0.27, 0.06, 0.535]} scale={[1, Math.max(0.08, blink), 1]}>
                <mesh>
                  <boxGeometry args={[0.18, 0.22, 0.02]} />
                  <meshStandardMaterial color="#FFFFFF" />
                </mesh>
                <mesh position={[-0.02, 0, 0.012]}>
                  <boxGeometry args={[0.12, 0.16, 0.02]} />
                  <meshStandardMaterial color={config.eyeColor} />
                </mesh>
                <mesh position={[0.01, 0.04, 0.022]}>
                  <boxGeometry args={[0.045, 0.045, 0.015]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
                </mesh>
              </group>
            </>
          )}

          {/* Eyebrows */}
          <mesh
            position={[-0.27, expression === 'amazed' ? 0.27 : 0.23, 0.54]}
            rotation={[0, 0, expression === 'serious' ? -0.18 : expression === 'thinking' ? 0.15 : 0.04]}
          >
            <boxGeometry args={[0.2, 0.055, 0.02]} />
            <meshStandardMaterial color={config.hairColor} />
          </mesh>
          <mesh
            position={[0.27, expression === 'amazed' ? 0.27 : 0.23, 0.54]}
            rotation={[0, 0, expression === 'serious' ? 0.18 : expression === 'thinking' ? -0.08 : -0.04]}
          >
            <boxGeometry args={[0.2, 0.055, 0.02]} />
            <meshStandardMaterial color={config.hairColor} />
          </mesh>

          {/* Animated Mouth */}
          <group position={[0, -0.24, 0.54]}>
            <mesh>
              <boxGeometry args={[mouthWidth, mouthHeight, 0.025]} />
              <meshStandardMaterial color="#450A0A" />
            </mesh>
            {talkingIntensity > 0.15 && (
              <mesh position={[0, -mouthHeight * 0.25, 0.01]}>
                <boxGeometry args={[mouthWidth * 0.6, mouthHeight * 0.35, 0.02]} />
                <meshStandardMaterial color="#F87171" />
              </mesh>
            )}
          </group>

          {/* Optional Facial Hair */}
          {config.facialHair === 'goatee-mustache' && (
            <group position={[0, -0.15, 0.538]}>
              {/* Mustache */}
              <mesh position={[-0.08, 0.02, 0]}>
                <boxGeometry args={[0.12, 0.04, 0.02]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
              <mesh position={[0.08, 0.02, 0]}>
                <boxGeometry args={[0.12, 0.04, 0.02]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
              {/* Chin Goatee */}
              <mesh position={[0, -0.23, 0]}>
                <boxGeometry args={[0.22, 0.06, 0.02]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
            </group>
          )}
          {config.facialHair === 'light-stubble' && (
            <mesh position={[0, -0.44, 0.535]}>
              <boxGeometry args={[0.42, 0.05, 0.015]} />
              <meshStandardMaterial color={config.hairColor} transparent opacity={0.45} />
            </mesh>
          )}

          {/* Optional Glasses */}
          {config.glasses !== 'none' && (
            <group position={[0, 0.06, 0.555]}>
              {config.glasses === 'visor' ? (
                <mesh>
                  <boxGeometry args={[0.88, 0.24, 0.03]} />
                  <meshStandardMaterial
                    color={config.accessoryColor}
                    transparent
                    opacity={0.45}
                    emissive={config.accessoryColor}
                    emissiveIntensity={0.3}
                  />
                </mesh>
              ) : (
                <>
                  <mesh position={[-0.27, 0, 0]}>
                    <boxGeometry args={[0.28, 0.25, 0.02]} />
                    <meshStandardMaterial color="#1E293B" wireframe />
                  </mesh>
                  <mesh position={[0.27, 0, 0]}>
                    <boxGeometry args={[0.28, 0.25, 0.02]} />
                    <meshStandardMaterial color="#1E293B" wireframe />
                  </mesh>
                  <mesh position={[0, 0.02, 0]}>
                    <boxGeometry args={[0.16, 0.03, 0.02]} />
                    <meshStandardMaterial color="#1E293B" />
                  </mesh>
                </>
              )}
            </group>
          )}

          {/* Hair Cap & Sideburns */}
          <group position={[0, 0.52, 0]}>
            {/* Top Hair Base */}
            <mesh position={[0, 0.08, -0.02]} castShadow>
              <boxGeometry args={[1.3, 0.24, 1.14]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.8} />
            </mesh>
            {/* Back Hair */}
            <mesh position={[0, -0.42, -0.54]} castShadow>
              <boxGeometry args={[1.26, 0.88, 0.12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.8} />
            </mesh>
            {/* Style-specific Hair Details */}
            {config.hairStyle === 'spiky' && (
              <>
                <mesh position={[-0.28, 0.24, 0.1]} rotation={[0.2, 0, 0.2]}>
                  <boxGeometry args={[0.24, 0.22, 0.24]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
                <mesh position={[0.05, 0.28, 0.15]} rotation={[0.25, 0, -0.1]}>
                  <boxGeometry args={[0.28, 0.26, 0.28]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
                <mesh position={[0.34, 0.22, 0.05]} rotation={[0.15, 0, -0.25]}>
                  <boxGeometry args={[0.22, 0.2, 0.22]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
              </>
            )}
            {config.hairStyle === 'neat' && (
              <>
                <mesh position={[0.15, 0.2, 0.12]}>
                  <boxGeometry args={[0.78, 0.14, 0.85]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
                <mesh position={[-0.58, -0.22, 0.2]}>
                  <boxGeometry args={[0.12, 0.36, 0.28]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
                <mesh position={[0.58, -0.22, 0.2]}>
                  <boxGeometry args={[0.12, 0.36, 0.28]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
              </>
            )}
            {config.hairStyle === 'tech-cut' && (
              <mesh position={[0, 0.2, 0.15]}>
                <boxGeometry args={[0.92, 0.16, 0.8]} />
                <meshStandardMaterial color={config.hairColor} />
              </mesh>
            )}
            {config.hairStyle === 'wavy-bob' && (
              <>
                <mesh position={[-0.64, -0.45, -0.05]}>
                  <boxGeometry args={[0.14, 0.88, 0.72]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
                <mesh position={[0.64, -0.45, -0.05]}>
                  <boxGeometry args={[0.14, 0.88, 0.72]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
                <mesh position={[-0.25, 0.02, 0.53]} rotation={[0, 0, 0.18]}>
                  <boxGeometry args={[0.55, 0.16, 0.1]} />
                  <meshStandardMaterial color={config.hairColor} />
                </mesh>
              </>
            )}
            {config.hairStyle === 'casual-cap' && (
              <group position={[0, 0.14, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[1.32, 0.2, 1.16]} />
                  <meshStandardMaterial color={config.accessoryColor} roughness={0.6} />
                </mesh>
                <mesh position={[0, -0.04, 0.72]} castShadow>
                  <boxGeometry args={[1.1, 0.08, 0.36]} />
                  <meshStandardMaterial color={config.accessoryColor} roughness={0.6} />
                </mesh>
              </group>
            )}
          </group>

          {/* Optional Headset Accessory */}
          {config.accessory === 'headset' && (
            <group>
              <mesh position={[-0.68, 0, 0]}>
                <boxGeometry args={[0.14, 0.38, 0.34]} />
                <meshStandardMaterial color={config.accessoryColor} roughness={0.4} />
              </mesh>
              <mesh position={[0.68, 0, 0]}>
                <boxGeometry args={[0.14, 0.38, 0.34]} />
                <meshStandardMaterial color={config.accessoryColor} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.68, 0]}>
                <boxGeometry args={[1.38, 0.1, 0.16]} />
                <meshStandardMaterial color={config.accessoryColor} roughness={0.4} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
