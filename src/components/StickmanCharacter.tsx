import React from 'react';
import type { CharacterExpression, CharacterPose, ThemePalette } from '../types/schema';
import { getBlinkOpenness } from '../utils/sync';

interface StickmanCharacterProps {
  pose: CharacterPose;
  expression: CharacterExpression;
  talkingIntensity: number;
  frame: number;
  fps: number;
  palette: ThemePalette;
  scale?: number;
  mirrored?: boolean;
  strokeColor?: string;
  accentColor?: string;
}

export const StickmanCharacter: React.FC<StickmanCharacterProps> = ({
  pose,
  expression,
  talkingIntensity,
  frame,
  fps,
  palette,
  scale = 1,
  mirrored = false,
  strokeColor,
  accentColor,
}) => {
  const t = frame / fps;
  const blink = getBlinkOpenness(frame, fps);
  const ink = strokeColor ?? '#0F172A';
  const accent = accentColor ?? palette.accentPrimary;

  const isWalking = pose === 'walking';
  const isRunning = pose === 'running';
  const isSitting = pose === 'sitting-desk' || pose === 'sitting-popcorn';

  const strideSpeed = isRunning ? 10 : isWalking ? 6 : 2.2;
  const strideAmp = isRunning ? 34 : isWalking ? 22 : 0;
  const bounceY = isRunning
    ? Math.abs(Math.sin(t * strideSpeed)) * -14
    : isWalking
      ? Math.abs(Math.sin(t * strideSpeed)) * -7
      : Math.sin(t * 2.6) * 3;

  const headBob =
    talkingIntensity > 0.1
      ? Math.sin(t * 10) * 2.5 * talkingIntensity
      : Math.sin(t * 2) * 1.5;

  // Joint coordinates in 320x460 local viewBox (center X = 160)
  const hipX = 160;
  const hipY = isSitting ? 295 : 275 + bounceY;
  const shoulderX = 160;
  const shoulderY = hipY - 98;
  const headX = 160 + (pose === 'thinking' ? 6 : 0);
  const headY = shoulderY - 54 + headBob;

  // Leg kinematics
  const legSwing = Math.sin(t * strideSpeed) * strideAmp;
  const leftFootX = isSitting ? 198 : hipX - 24 + legSwing;
  const leftFootY = isSitting ? 380 : 410 + (isWalking || isRunning ? Math.max(0, -legSwing * 0.35) : 0);
  const leftKneeX = isSitting ? 210 : (hipX + leftFootX) / 2 + (isRunning ? 12 : 4);
  const leftKneeY = isSitting ? 305 : (hipY + leftFootY) / 2 - (isWalking || isRunning ? 8 : 0);

  const rightFootX = isSitting ? 226 : hipX + 24 - legSwing;
  const rightFootY = isSitting ? 380 : 410 + (isWalking || isRunning ? Math.max(0, legSwing * 0.35) : 0);
  const rightKneeX = isSitting ? 236 : (hipX + rightFootX) / 2 + (isRunning ? 12 : -4);
  const rightKneeY = isSitting ? 305 : (hipY + rightFootY) / 2 - (isWalking || isRunning ? 8 : 0);

  // Arm kinematics
  let lElbow: [number, number] = [122, shoulderY + 38];
  let lHand: [number, number] = [108, shoulderY + 82];
  let rElbow: [number, number] = [198, shoulderY + 38];
  let rHand: [number, number] = [212, shoulderY + 82];

  if (pose === 'standing-explain') {
    lElbow = [118, shoulderY + 34];
    lHand = [98, shoulderY + 68];
    rElbow = [206, shoulderY + 24];
    rHand = [248, shoulderY - 6 + Math.sin(t * 5) * 10 * (0.4 + talkingIntensity)];
  } else if (pose === 'pointing-board') {
    lElbow = [120, shoulderY + 42];
    lHand = [112, shoulderY + 84];
    rElbow = [214, shoulderY + 8];
    rHand = [272, shoulderY - 24 + Math.sin(t * 4) * 6];
  } else if (pose === 'standing-excited' || pose === 'celebrating') {
    lElbow = [114, shoulderY - 12];
    lHand = [96, shoulderY - 56 + Math.sin(t * 7) * 8];
    rElbow = [206, shoulderY - 12];
    rHand = [224, shoulderY - 56 + Math.cos(t * 7) * 8];
  } else if (pose === 'waving-cta') {
    lElbow = [120, shoulderY + 42];
    lHand = [110, shoulderY + 80];
    rElbow = [214, shoulderY - 6];
    rHand = [234 + Math.sin(t * 10) * 18, shoulderY - 58];
  } else if (pose === 'thinking') {
    lElbow = [118, shoulderY + 40];
    lHand = [142, shoulderY + 62];
    rElbow = [204, shoulderY + 18];
    rHand = [182, headY + 36];
  } else if (pose === 'shocked') {
    lElbow = [116, shoulderY + 4];
    lHand = [128, headY + 10];
    rElbow = [204, shoulderY + 4];
    rHand = [192, headY + 10];
  } else if (pose === 'holding-book' || pose === 'holding-tablet') {
    lElbow = [128, shoulderY + 40];
    lHand = [152, shoulderY + 48];
    rElbow = [192, shoulderY + 40];
    rHand = [174, shoulderY + 48];
  } else if (pose === 'sitting-desk') {
    lElbow = [182, shoulderY + 44];
    lHand = [222, shoulderY + 44];
    rElbow = [196, shoulderY + 44];
    rHand = [236, shoulderY + 44];
  } else if (isWalking || isRunning) {
    const armSwing = Math.sin(t * strideSpeed) * (isRunning ? 42 : 24);
    lElbow = [shoulderX - 18 - armSwing * 0.5, shoulderY + 38];
    lHand = [shoulderX - 24 - armSwing, shoulderY + 72 - Math.abs(armSwing) * 0.3];
    rElbow = [shoulderX + 18 + armSwing * 0.5, shoulderY + 38];
    rHand = [shoulderX + 24 + armSwing, shoulderY + 72 - Math.abs(armSwing) * 0.3];
  }

  const showHappyEyes = expression === 'happy' || pose === 'waving-cta' || pose === 'celebrating';
  const mouthOpen = 3 + talkingIntensity * 11;

  return (
    <svg
      width={320 * scale}
      height={460 * scale}
      viewBox="0 0 320 460"
      style={{
        transform: mirrored ? 'scaleX(-1)' : undefined,
        overflow: 'visible',
        filter: 'drop-shadow(0 12px 22px rgba(15, 23, 42, 0.16))',
      }}
    >
      {/* Ground Shadow */}
      <ellipse
        cx={160}
        cy={422}
        rx={isRunning ? 42 : 52}
        ry={10}
        fill="rgba(15, 23, 42, 0.18)"
      />

      {/* Legs */}
      <polyline
        points={`${hipX},${hipY} ${leftKneeX},${leftKneeY} ${leftFootX},${leftFootY}`}
        fill="none"
        stroke={ink}
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={`${hipX},${hipY} ${rightKneeX},${rightKneeY} ${rightFootX},${rightFootY}`}
        fill="none"
        stroke={ink}
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Shoes accent */}
      <ellipse cx={leftFootX + 6} cy={leftFootY} rx={12} ry={6} fill={accent} stroke={ink} strokeWidth={4} />
      <ellipse cx={rightFootX + 6} cy={rightFootY} rx={12} ry={6} fill={accent} stroke={ink} strokeWidth={4} />

      {/* Torso */}
      <line
        x1={shoulderX}
        y1={shoulderY}
        x2={hipX}
        y2={hipY}
        stroke={ink}
        strokeWidth={12}
        strokeLinecap="round"
      />

      {/* Stylish Accent Tie / Scarf / Badge on Torso */}
      <polygon
        points={`${shoulderX},${shoulderY + 8} ${shoulderX - 8},${shoulderY + 34} ${shoulderX},${shoulderY + 52} ${shoulderX + 8},${shoulderY + 34}`}
        fill={accent}
      />

      {/* Left Arm */}
      <polyline
        points={`${shoulderX},${shoulderY + 6} ${lElbow[0]},${lElbow[1]} ${lHand[0]},${lHand[1]}`}
        fill="none"
        stroke={ink}
        strokeWidth={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lHand[0]} cy={lHand[1]} r={7} fill="#FFFFFF" stroke={ink} strokeWidth={4} />

      {/* Right Arm */}
      <polyline
        points={`${shoulderX},${shoulderY + 6} ${rElbow[0]},${rElbow[1]} ${rHand[0]},${rHand[1]}`}
        fill="none"
        stroke={ink}
        strokeWidth={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={rHand[0]} cy={rHand[1]} r={7} fill="#FFFFFF" stroke={ink} strokeWidth={4} />

      {/* Optional Held Book / Tablet */}
      {pose === 'holding-book' && (
        <rect
          x={145}
          y={shoulderY + 28}
          width={44}
          height={32}
          rx={4}
          fill={palette.accentSecondary}
          stroke={ink}
          strokeWidth={4}
        />
      )}
      {pose === 'holding-tablet' && (
        <rect
          x={142}
          y={shoulderY + 24}
          width={48}
          height={34}
          rx={5}
          fill={accent}
          stroke={ink}
          strokeWidth={4}
        />
      )}

      {/* Expressive Head */}
      <circle cx={headX} cy={headY} r={44} fill="#FFFFFF" stroke={ink} strokeWidth={9} />

      {/* Rosy cheeks */}
      <ellipse cx={headX - 24} cy={headY + 10} rx={7} ry={4} fill="#FDA4AF" opacity={0.75} />
      <ellipse cx={headX + 24} cy={headY + 10} rx={7} ry={4} fill="#FDA4AF" opacity={0.75} />

      {/* Eyes */}
      {showHappyEyes ? (
        <>
          <path
            d={`M ${headX - 22} ${headY - 2} Q ${headX - 14} ${headY - 12} ${headX - 6} ${headY - 2}`}
            fill="none"
            stroke={ink}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${headX + 6} ${headY - 2} Q ${headX + 14} ${headY - 12} ${headX + 22} ${headY - 2}`}
            fill="none"
            stroke={ink}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <ellipse
            cx={headX - 14}
            cy={headY - 4}
            rx={expression === 'amazed' || pose === 'shocked' ? 6.5 : 5}
            ry={Math.max(1, (expression === 'amazed' || pose === 'shocked' ? 8 : 6.5) * blink)}
            fill={ink}
          />
          <ellipse
            cx={headX + 14}
            cy={headY - 4}
            rx={expression === 'amazed' || pose === 'shocked' ? 6.5 : 5}
            ry={Math.max(1, (expression === 'amazed' || pose === 'shocked' ? 8 : 6.5) * blink)}
            fill={ink}
          />
        </>
      )}

      {/* Eyebrows */}
      <line
        x1={headX - 22}
        y1={headY - (expression === 'amazed' ? 19 : 15)}
        x2={headX - 6}
        y2={headY - (expression === 'serious' ? 12 : 16)}
        stroke={ink}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <line
        x1={headX + 6}
        y1={headY - (expression === 'serious' ? 12 : 16)}
        x2={headX + 22}
        y2={headY - (expression === 'amazed' ? 19 : 15)}
        stroke={ink}
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Lip-synced Mouth */}
      {talkingIntensity > 0.12 || expression === 'amazed' || pose === 'shocked' ? (
        <ellipse
          cx={headX}
          cy={headY + 17}
          rx={9}
          ry={pose === 'shocked' ? 10 : mouthOpen}
          fill="#450A0A"
          stroke={ink}
          strokeWidth={3.5}
        />
      ) : (
        <path
          d={`M ${headX - 11} ${headY + 16} Q ${headX} ${headY + 24} ${headX + 11} ${headY + 16}`}
          fill="none"
          stroke={ink}
          strokeWidth={4}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
