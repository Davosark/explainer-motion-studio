import React from 'react';
import { RoundedBox } from '@react-three/drei';
import type {
  CharacterConfig,
  CharacterExpression,
  CharacterPose,
  CharacterPov,
  PersonaCrestType,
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
  pov?: CharacterPov;
  scale?: number;
}

export function resolvePovAngleY(pov?: CharacterPov, fallbackRotY = 0): number {
  switch (pov) {
    case 'front':
      return 0;
    case 'hero-3q-left':
      return 0.38; // Turned ~22 deg toward viewer's right (like top hero in turnaround reference)
    case 'hero-3q-right':
      return -0.38; // Turned ~22 deg toward viewer's left
    case 'profile-right':
      return Math.PI / 2 - 0.08;
    case 'profile-left':
      return -Math.PI / 2 + 0.08;
    case 'back':
      return Math.PI;
    case 'close-up':
      return 0.18;
    default:
      return fallbackRotY;
  }
}

const PersonaCrest: React.FC<{
  crestType: PersonaCrestType;
  crestColor: string;
  accentColor: string;
  shellColor: string;
  t: number;
  talkingIntensity: number;
}> = ({ crestType, crestColor, accentColor, shellColor, t, talkingIntensity }) => {
  const swayZ = Math.sin(t * 3.1) * 0.07 + talkingIntensity * Math.sin(t * 10) * 0.04;
  const pulse = 0.25 + 0.2 * Math.sin(t * 4) + talkingIntensity * 0.35;

  if (crestType === 'planet-orbit') {
    // Raka Dimensi (@faktadimensi): Mini glowing planet + tilted Saturn ring
    return (
      <group position={[0, 0.54, 0]} rotation={[0, 0, swayZ * 0.8]}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.036, 0.16, 14]} />
          <meshStandardMaterial color={shellColor} roughness={0.5} />
        </mesh>
        <group position={[0, 0.22, 0]} rotation={[0.32, t * 0.9, -0.28]}>
          <mesh castShadow>
            <sphereGeometry args={[0.115, 20, 18]} />
            <meshStandardMaterial
              color={crestColor}
              roughness={0.28}
              emissive={crestColor}
              emissiveIntensity={pulse * 0.5}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.19, 0.022, 10, 28]} />
            <meshStandardMaterial color={accentColor} roughness={0.35} />
          </mesh>
        </group>
      </group>
    );
  }

  if (crestType === 'cyber-antenna') {
    // Teno (@anatomitechno): Dual-node signal antenna with mint crystal beacon
    return (
      <group position={[0, 0.54, 0]} rotation={[0, 0, swayZ * 0.7]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.075, 0.095, 0.07, 18]} />
          <meshStandardMaterial color={shellColor} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.032, 0.22, 14]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.3, 0]} rotation={[0.4, t * 1.4, 0.4]} castShadow>
          <octahedronGeometry args={[0.105, 0]} />
          <meshStandardMaterial
            color={crestColor}
            roughness={0.22}
            emissive={crestColor}
            emissiveIntensity={0.45 + talkingIntensity * 0.4}
          />
        </mesh>
      </group>
    );
  }

  if (crestType === 'story-sprout') {
    // Sora (@suaradongengkita): Warm twin storybook sprout + golden star bud
    return (
      <group position={[0, 0.53, 0]} rotation={[0, 0, swayZ]}>
        <mesh position={[0, 0.08, 0]} rotation={[0, 0, -0.1]}>
          <cylinderGeometry args={[0.024, 0.034, 0.18, 12]} />
          <meshStandardMaterial color="#14532D" roughness={0.6} />
        </mesh>
        <mesh position={[-0.1, 0.17, 0]} rotation={[0.1, 0, 0.65]} scale={[0.62, 1.15, 0.28]} castShadow>
          <sphereGeometry args={[0.105, 16, 14]} />
          <meshStandardMaterial color="#34D399" roughness={0.48} />
        </mesh>
        <mesh position={[0.09, 0.23, 0]} rotation={[-0.1, 0, -0.45]} scale={[0.72, 1.3, 0.32]} castShadow>
          <sphereGeometry args={[0.115, 16, 14]} />
          <meshStandardMaterial
            color={crestColor}
            roughness={0.42}
            emissive={crestColor}
            emissiveIntensity={0.18}
          />
        </mesh>
      </group>
    );
  }

  if (crestType === 'lightning-capsule') {
    // Kapi (@kapsulpintar): Pop tilted two-tone smart capsule crest
    return (
      <group position={[0, 0.54, 0]} rotation={[0, 0, -0.22 + swayZ]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.1, 12]} />
          <meshStandardMaterial color={shellColor} roughness={0.5} />
        </mesh>
        <group position={[0.03, 0.21, 0]} rotation={[0, 0, -0.35]}>
          <mesh position={[0, 0.055, 0]} castShadow>
            <capsuleGeometry args={[0.078, 0.08, 10, 18]} />
            <meshStandardMaterial
              color={crestColor}
              roughness={0.3}
              emissive={crestColor}
              emissiveIntensity={0.22}
            />
          </mesh>
          <mesh position={[0, -0.055, 0]} castShadow>
            <capsuleGeometry args={[0.079, 0.07, 10, 18]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
        </group>
      </group>
    );
  }

  // Default 'idea-bulb' — Bima Nalar (@nalarmuda): Sculpted Golden Idea Bulb / Logic Spark
  return (
    <group position={[0, 0.53, 0]} rotation={[0, 0, -0.14 + swayZ]}>
      {/* Socket Base */}
      <mesh position={[0, 0.035, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.082, 0.07, 18]} />
        <meshStandardMaterial color={accentColor} roughness={0.4} />
      </mesh>
      {/* Curved Stem */}
      <mesh position={[0.015, 0.11, 0]} rotation={[0, 0, -0.15]} castShadow>
        <cylinderGeometry args={[0.036, 0.048, 0.11, 14]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      {/* Glowing Golden Idea Droplet Bulb */}
      <mesh position={[0.04, 0.245, 0]} rotation={[0, 0, -0.18]} scale={[0.88, 1.18, 0.82]} castShadow>
        <sphereGeometry args={[0.13, 22, 18]} />
        <meshStandardMaterial
          color={crestColor}
          roughness={0.26}
          emissive={crestColor}
          emissiveIntensity={pulse}
        />
      </mesh>
      {/* Specular Highlight Dot on Bulb */}
      <mesh position={[0.0, 0.285, 0.088]}>
        <sphereGeometry args={[0.026, 10, 10]} />
        <meshStandardMaterial color="#FFFBEB" emissive="#FFFFFF" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
};

/**
 * Designer Vinyl / Chibi Screen-Mascot 3D Character (ATM from turnaround reference):
 * - Smooth RoundedBox monitor/hood head with recessed inner bezel & glossy white face plate
 * - Minimalist glossy oval eyes with white catchlights + clean centered smile / lip-sync
 * - Unique per-account Persona Crest on top of head & full 360 Multi-POV support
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
  pov,
  scale = 1,
}) => {
  const t = frame / fps;
  const blink = getBlinkOpenness(frame, fps);
  const isSitting = pose === 'sitting-desk' || pose === 'sitting-popcorn';
  const isWalking = pose === 'walking';
  const isRunning = pose === 'running';

  const shellColor = config.shellColor ?? config.outfitColor ?? '#253858';
  const screenColor = config.screenColor ?? '#F8FAFC';
  const limbColor = config.limbColor ?? '#F4F5F7';
  const crestType: PersonaCrestType = config.crestType ?? 'idea-bulb';
  const crestColor = config.crestColor ?? config.accessoryColor ?? '#F59E0B';
  const accentColor = config.outfitAccent ?? '#38BDF8';

  const finalRotY = pov ? resolvePovAngleY(pov, rotationY) : rotationY;

  const strideSpeed = isRunning ? 9.5 : isWalking ? 5.5 : 0;
  const legSwing =
    isWalking || isRunning ? Math.sin(t * strideSpeed) * (isRunning ? 0.55 : 0.34) : 0;
  const strideBounce =
    isWalking || isRunning ? Math.abs(Math.sin(t * strideSpeed)) * 0.055 : 0;

  const breathY = Math.sin(t * 2.4) * 0.022 + strideBounce;
  const headNod =
    talkingIntensity > 0.1
      ? Math.sin(t * 9) * 0.04 * talkingIntensity
      : Math.sin(t * 1.8) * 0.018;
  const headTilt =
    pose === 'thinking'
      ? 0.11
      : pose === 'waving-cta' || pose === 'celebrating'
        ? -0.06 + Math.sin(t * 3.2) * 0.04
        : Math.sin(t * 1.4) * 0.028;

  // Chibi arm poses: in Three.js (-X = left arm, +X = right arm),
  // negative rotZ swings left arm (-X) OUTWARD; positive rotZ swings right arm (+X) OUTWARD!
  let leftArmRotX = 0.04 + Math.sin(t * 2.2) * 0.04;
  let leftArmRotZ = -0.32;
  let rightArmRotX = -0.06 + Math.sin(t * 2.7 + 1) * 0.05;
  let rightArmRotZ = 0.32;

  if (pose === 'standing-explain' || pose === 'pointing-board') {
    leftArmRotX = -0.45 + Math.sin(t * 4.5) * 0.16 * (0.4 + talkingIntensity);
    leftArmRotZ = -0.52;
    rightArmRotX = pose === 'pointing-board' ? -0.65 : -0.25 + Math.cos(t * 3.2) * 0.1;
    rightArmRotZ = pose === 'pointing-board' ? 1.35 : 0.42;
  } else if (pose === 'standing-excited' || pose === 'celebrating') {
    leftArmRotX = -0.25;
    leftArmRotZ = -2.25 + Math.sin(t * 6) * 0.18;
    rightArmRotX = -0.25;
    rightArmRotZ = 2.25 + Math.cos(t * 6) * 0.18;
  } else if (pose === 'waving-cta') {
    leftArmRotX = 0.05;
    leftArmRotZ = -0.32;
    rightArmRotX = -0.18;
    rightArmRotZ = 2.28 + Math.sin(t * 9.5) * 0.24;
  } else if (pose === 'thinking') {
    leftArmRotX = 0.04;
    leftArmRotZ = -0.28;
    rightArmRotX = -1.15;
    rightArmRotZ = -0.25;
  } else if (pose === 'shocked') {
    leftArmRotX = -0.35;
    leftArmRotZ = -1.85;
    rightArmRotX = -0.35;
    rightArmRotZ = 1.85;
  } else if (isWalking || isRunning) {
    leftArmRotX = -legSwing * 0.85;
    leftArmRotZ = -0.3;
    rightArmRotX = legSwing * 0.85;
    rightArmRotZ = 0.3;
  } else if (pose === 'sitting-desk') {
    leftArmRotX = -0.68 + Math.sin(t * 5) * 0.05;
    leftArmRotZ = -0.22;
    rightArmRotX = -0.68 + Math.cos(t * 5) * 0.05;
    rightArmRotZ = 0.22;
  } else if (pose === 'holding-tablet' || pose === 'holding-book') {
    leftArmRotX = -0.82;
    leftArmRotZ = 0.18;
    rightArmRotX = -0.82;
    rightArmRotZ = -0.18;
  }

  const isSpeakingOpen = talkingIntensity > 0.16 || pose === 'shocked' || expression === 'amazed';
  const showHappyArcEyes = expression === 'celebrating' as string;

  return (
    <group
      position={[position[0], position[1] + (isSitting ? -0.14 : 0), position[2]]}
      rotation={[0, finalRotY, 0]}
      scale={scale}
    >
      {/* Stubby Chibi Vinyl Lower Body & Legs */}
      <group position={[0, isSitting ? 0.42 : 0.4 + strideBounce * 0.5, isSitting ? 0.12 : 0]}>
        {/* Smooth Lower Hip / Shorts Base */}
        <mesh position={[0, 0.06, 0]} castShadow scale={[1.05, 0.68, 0.88]}>
          <sphereGeometry args={[0.34, 24, 18]} />
          <meshStandardMaterial color={limbColor} roughness={0.46} />
        </mesh>

        {/* Left Stubby Leg + Flat-Bottomed Vinyl Foot */}
        <group position={[-0.175, -0.02, 0]} rotation={[isSitting ? -Math.PI / 2.3 : legSwing, 0, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.138, 0.128, 0.3, 22]} />
            <meshStandardMaterial color={limbColor} roughness={0.46} />
          </mesh>
          <RoundedBox
            args={[0.265, 0.115, 0.33]}
            radius={0.052}
            smoothness={6}
            position={[0, -0.33, 0.035]}
            castShadow
          >
            <meshStandardMaterial color={limbColor} roughness={0.44} />
          </RoundedBox>
        </group>

        {/* Right Stubby Leg + Flat-Bottomed Vinyl Foot */}
        <group position={[0.175, -0.02, 0]} rotation={[isSitting ? -Math.PI / 2.3 : -legSwing, 0, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.138, 0.128, 0.3, 22]} />
            <meshStandardMaterial color={limbColor} roughness={0.46} />
          </mesh>
          <RoundedBox
            args={[0.265, 0.115, 0.33]}
            radius={0.052}
            smoothness={6}
            position={[0, -0.33, 0.035]}
            castShadow
          >
            <meshStandardMaterial color={limbColor} roughness={0.44} />
          </RoundedBox>
        </group>
      </group>

      {/* Chibi Upper Body + Arms + Oversized Rounded Screen Head */}
      <group position={[0, 0.44 + breathY, 0]}>
        {/* Flared Designer-Toy Matte T-Shirt / Tunic */}
        <mesh position={[0, 0.33, 0]} castShadow receiveShadow scale={[1.08, 1, 0.88]}>
          <cylinderGeometry args={[0.29, 0.41, 0.56, 28]} />
          <meshStandardMaterial color={shellColor} roughness={0.56} />
        </mesh>
        {/* Rounded Hem Lip at Bottom of Shirt */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.08, 0.88, 1]}>
          <torusGeometry args={[0.395, 0.026, 12, 28]} />
          <meshStandardMaterial color={shellColor} roughness={0.56} />
        </mesh>
        {/* Subtle Accent Collar Ring */}
        <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.04, 0.88, 1]}>
          <torusGeometry args={[0.25, 0.032, 12, 26]} />
          <meshStandardMaterial color={accentColor} roughness={0.42} />
        </mesh>

        {/* Optional Cozy Scarf for Storybook Persona (Sora) */}
        {config.accessory === 'scarf' && (
          <group position={[0, 0.61, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.94, 1]} castShadow>
              <torusGeometry args={[0.29, 0.06, 12, 26]} />
              <meshStandardMaterial color={config.accessoryColor} roughness={0.7} />
            </mesh>
            <RoundedBox
              args={[0.13, 0.24, 0.06]}
              radius={0.025}
              position={[0.16, -0.14, 0.28]}
              rotation={[0, 0, 0.14]}
              castShadow
            >
              <meshStandardMaterial color={config.accessoryColor} roughness={0.7} />
            </RoundedBox>
          </group>
        )}

        {/* Smooth Vinyl Neck */}
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.16, 18]} />
          <meshStandardMaterial color={limbColor} roughness={0.46} />
        </mesh>

        {/* Left Chibi Sleeve + Cream-White Vinyl Arm */}
        <group position={[-0.38, 0.52, 0]} rotation={[leftArmRotX, 0, leftArmRotZ]}>
          {/* Short T-Shirt Sleeve */}
          <mesh position={[0, -0.08, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.138, 0.19, 20]} />
            <meshStandardMaterial color={shellColor} roughness={0.56} />
          </mesh>
          {/* Smooth Vinyl Forearm & Plump Hand */}
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.2, 10, 18]} />
            <meshStandardMaterial color={limbColor} roughness={0.44} />
          </mesh>
          {/* Cute Little Thumb Nub */}
          <mesh position={[0.06, -0.34, 0.055]} rotation={[0.3, 0, -0.4]}>
            <capsuleGeometry args={[0.032, 0.04, 8, 12]} />
            <meshStandardMaterial color={limbColor} roughness={0.44} />
          </mesh>
        </group>

        {/* Right Chibi Sleeve + Cream-White Vinyl Arm */}
        <group position={[0.38, 0.52, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
          <mesh position={[0, -0.08, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.138, 0.19, 20]} />
            <meshStandardMaterial color={shellColor} roughness={0.56} />
          </mesh>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.2, 10, 18]} />
            <meshStandardMaterial color={limbColor} roughness={0.44} />
          </mesh>
          <mesh position={[-0.06, -0.34, 0.055]} rotation={[0.3, 0, 0.4]}>
            <capsuleGeometry args={[0.032, 0.04, 8, 12]} />
            <meshStandardMaterial color={limbColor} roughness={0.44} />
          </mesh>
        </group>

        {/* Iconic Oversized Rounded Screen-Mascot Head */}
        <group position={[0, 1.24, 0]} rotation={[headNod, 0, headTilt]}>
          {/* Main Matte Vinyl Outer Monitor/Hood Casing */}
          <RoundedBox
            args={[1.42, 1.06, 1.0]}
            radius={0.25}
            smoothness={10}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={shellColor} roughness={0.52} metalness={0.04} />
          </RoundedBox>

          {/* Subtle Back Panel Detail (visible in back & 3/4 turnaround POVs!) */}
          <RoundedBox
            args={[0.92, 0.62, 0.05]}
            radius={0.12}
            smoothness={6}
            position={[0, 0, -0.485]}
          >
            <meshStandardMaterial color={shellColor} roughness={0.64} />
          </RoundedBox>
          <mesh position={[0, -0.18, -0.512]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.015, 16]} />
            <meshStandardMaterial color={accentColor} roughness={0.4} />
          </mesh>

          {/* Clean Single Recessed Bezel + Glossy Creamy-White Face Screen */}
          <RoundedBox
            args={[1.15, 0.79, 0.12]}
            radius={0.19}
            smoothness={10}
            position={[0, 0, 0.454]}
            receiveShadow
          >
            <meshStandardMaterial color={screenColor} roughness={0.22} metalness={0.02} />
          </RoundedBox>

          {/* Soft Top Glass Specular Reflection Arc (like designer-toy screen sheen) */}
          <mesh position={[0, 0.24, 0.521]} scale={[2.4, 0.42, 0.08]}>
            <sphereGeometry args={[0.16, 20, 14]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.65} />
          </mesh>

          {/* Pastel Cheek Blush */}
          <mesh position={[-0.35, -0.11, 0.52]} scale={[1.35, 0.78, 0.12]}>
            <sphereGeometry args={[0.062, 14, 12]} />
            <meshBasicMaterial
              color={config.blushColor}
              transparent
              opacity={expression === 'happy' || expression === 'amazed' ? 0.55 : 0.3}
            />
          </mesh>
          <mesh position={[0.35, -0.11, 0.52]} scale={[1.35, 0.78, 0.12]}>
            <sphereGeometry args={[0.062, 14, 12]} />
            <meshBasicMaterial
              color={config.blushColor}
              transparent
              opacity={expression === 'happy' || expression === 'amazed' ? 0.55 : 0.3}
            />
          </mesh>

          {/* Minimalist Expressive Glossy Eyes */}
          {showHappyArcEyes ? (
            <>
              <mesh position={[-0.22, 0.01, 0.522]} rotation={[0, 0, 0.15]}>
                <torusGeometry args={[0.068, 0.02, 10, 20, Math.PI]} />
                <meshStandardMaterial color="#18181B" roughness={0.2} />
              </mesh>
              <mesh position={[0.22, 0.01, 0.522]} rotation={[0, 0, -0.15]}>
                <torusGeometry args={[0.068, 0.02, 10, 20, Math.PI]} />
                <meshStandardMaterial color="#18181B" roughness={0.2} />
              </mesh>
            </>
          ) : (
            <>
              {/* Left Glossy Oval Eye + Catchlights */}
              <group position={[-0.22, 0.01, 0.514]} scale={[1, Math.max(0.09, blink), 1]}>
                <mesh scale={[0.82, 1.18, 0.35]}>
                  <sphereGeometry args={[0.088, 22, 18]} />
                  <meshStandardMaterial color="#18181B" roughness={0.1} />
                </mesh>
                {/* Upper-left bright catchlight */}
                <mesh position={[-0.022, 0.036, 0.032]} scale={[0.9, 1.1, 0.5]}>
                  <sphereGeometry args={[0.024, 12, 12]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                {/* Tiny lower-right secondary catchlight */}
                <mesh position={[0.024, -0.034, 0.03]}>
                  <sphereGeometry args={[0.011, 10, 10]} />
                  <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
                </mesh>
              </group>

              {/* Right Glossy Oval Eye + Catchlights */}
              <group position={[0.22, 0.01, 0.514]} scale={[1, Math.max(0.09, blink), 1]}>
                <mesh scale={[0.82, 1.18, 0.35]}>
                  <sphereGeometry args={[0.088, 22, 18]} />
                  <meshStandardMaterial color="#18181B" roughness={0.1} />
                </mesh>
                <mesh position={[-0.022, 0.036, 0.032]} scale={[0.9, 1.1, 0.5]}>
                  <sphereGeometry args={[0.024, 12, 12]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                <mesh position={[0.024, -0.034, 0.03]}>
                  <sphereGeometry args={[0.011, 10, 10]} />
                  <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
                </mesh>
              </group>
            </>
          )}

          {/* Subtle Expressive Brows Only When Thinking / Serious / Amazed */}
          {(expression === 'thinking' || expression === 'serious' || expression === 'amazed') && (
            <>
              <mesh
                position={[-0.22, expression === 'amazed' ? 0.19 : 0.16, 0.522]}
                rotation={[
                  0,
                  0,
                  expression === 'serious'
                    ? -0.22 + Math.PI / 2
                    : expression === 'thinking'
                      ? 0.18 + Math.PI / 2
                      : Math.PI / 2,
                ]}
              >
                <capsuleGeometry args={[0.014, 0.08, 6, 10]} />
                <meshStandardMaterial color="#27272A" roughness={0.3} />
              </mesh>
              <mesh
                position={[0.22, expression === 'thinking' ? 0.19 : expression === 'amazed' ? 0.19 : 0.16, 0.522]}
                rotation={[
                  0,
                  0,
                  expression === 'serious'
                    ? 0.22 + Math.PI / 2
                    : expression === 'thinking'
                      ? -0.12 + Math.PI / 2
                      : Math.PI / 2,
                ]}
              >
                <capsuleGeometry args={[0.014, 0.08, 6, 10]} />
                <meshStandardMaterial color="#27272A" roughness={0.3} />
              </mesh>
            </>
          )}

          {/* Clean Minimalist Centered Smile / Friendly Lip-Sync Mouth */}
          {isSpeakingOpen ? (
            <group
              position={[0, -0.115, 0.516]}
              scale={[
                pose === 'shocked' ? 0.82 : 1.18 + talkingIntensity * 0.22,
                pose === 'shocked' ? 1.15 : 0.42 + talkingIntensity * 0.52,
                0.32,
              ]}
            >
              <mesh>
                <sphereGeometry args={[0.056, 16, 14]} />
                <meshStandardMaterial color="#27272A" roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.018, 0.022]} scale={[0.68, 0.44, 0.5]}>
                <sphereGeometry args={[0.046, 12, 10]} />
                <meshBasicMaterial color="#FB7185" />
              </mesh>
            </group>
          ) : (
            <mesh position={[0, -0.095, 0.52]} rotation={[0, 0, Math.PI * 1.12]}>
              <torusGeometry args={[0.068, 0.014, 10, 24, Math.PI * 0.76]} />
              <meshStandardMaterial color="#27272A" roughness={0.25} />
            </mesh>
          )}

          {/* Unique Per-Persona Top Crest Emblem (ATM Modification) */}
          <PersonaCrest
            crestType={crestType}
            crestColor={crestColor}
            accentColor={accentColor}
            shellColor={shellColor}
            t={t}
            talkingIntensity={talkingIntensity}
          />
        </group>
      </group>
    </group>
  );
};
