import React from 'react';
import { spring } from 'remotion';
import {
  Zap,
  Brain,
  Cpu,
  Sparkles,
  BookOpen,
  Rocket,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import type { AccountProfile, KineticConfig } from '../../types/schema';

interface KineticTypographySceneProps {
  kinetic?: KineticConfig;
  account: AccountProfile;
  isDarkBackdrop?: boolean;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

const KINETIC_ICONS = {
  bolt: Zap,
  brain: Brain,
  cpu: Cpu,
  sparkles: Sparkles,
  book: BookOpen,
  rocket: Rocket,
  shield: ShieldCheck,
  flame: Flame,
};

export const KineticTypographyScene: React.FC<KineticTypographySceneProps> = ({
  kinetic,
  account,
  isDarkBackdrop = false,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!kinetic) {
    return null;
  }

  const { palette } = account;
  const headingColor = isDarkBackdrop ? '#F8FAFC' : palette.textPrimary;
  const subColor = isDarkBackdrop ? '#CBD5E1' : palette.textSecondary;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const t = localFrame / fps;

  const iconEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  const IconComp = KINETIC_ICONS[kinetic.icon ?? 'sparkles'] ?? Sparkles;

  return (
    <div
      style={{
        position: 'absolute',
        top: 230,
        left: 54,
        right: 54,
        bottom: 260,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      {/* Floating Hero Icon */}
      <div
        style={{
          width: 132,
          height: 132,
          borderRadius: 36,
          backgroundColor: palette.accentPrimary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 34,
          boxShadow: `0 18px 42px ${palette.accentPrimary}55`,
          transform: `scale(${iconEnter}) translateY(${Math.sin(t * 2.5) * 8}px)`,
        }}
      >
        <IconComp size={68} color="#FFFFFF" strokeWidth={2.5} />
      </div>

      {kinetic.kicker && (
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: palette.accentSecondary,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            marginBottom: 16,
          }}
        >
          {kinetic.kicker}
        </div>
      )}

      {/* Staggered Kinetic Headline Lines */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: '100%' }}>
        {kinetic.lines.map((line, idx) => {
          const lineSpring = spring({
            frame: Math.max(0, localFrame - idx * 6),
            fps,
            config: { damping: 13, stiffness: 185 },
          });
          const isHighlight =
            kinetic.highlightWord &&
            line.toLowerCase().includes(kinetic.highlightWord.toLowerCase());

          return (
            <div
              key={idx}
              style={{
                fontSize: 64,
                fontWeight: 900,
                lineHeight: 1.12,
                letterSpacing: '-0.03em',
                color: isHighlight ? '#0F172A' : headingColor,
                backgroundColor: isHighlight ? palette.accentSecondary : 'transparent',
                padding: isHighlight ? '10px 26px' : '0px',
                borderRadius: isHighlight ? 22 : 0,
                alignSelf: 'center',
                transform: `translateY(${(1 - lineSpring) * 34}px) scale(${0.92 + 0.08 * lineSpring})`,
                opacity: lineSpring,
              }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {kinetic.subtext && (
        <div
          style={{
            marginTop: 28,
            fontSize: 27,
            fontWeight: 700,
            color: subColor,
            maxWidth: 780,
            lineHeight: 1.4,
            opacity: spring({
              frame: Math.max(0, localFrame - kinetic.lines.length * 6),
              fps,
            }),
          }}
        >
          {kinetic.subtext}
        </div>
      )}
    </div>
  );
};
