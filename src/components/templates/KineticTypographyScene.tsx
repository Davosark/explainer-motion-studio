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
        top: 225,
        left: 52,
        right: 52,
        bottom: 245,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 860,
          backgroundColor: isDarkBackdrop ? 'rgba(15, 23, 42, 0.92)' : '#FFFFFF',
          border: '4px solid #0F172A',
          borderRadius: 36,
          padding: '42px 38px',
          boxShadow: '14px 18px 0px #0F172A, 0 26px 54px rgba(15, 23, 42, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Floating Hero Icon */}
        <div
          style={{
            width: 118,
            height: 118,
            borderRadius: 30,
            backgroundColor: palette.accentPrimary,
            border: '3.5px solid #0F172A',
            boxShadow: '6px 6px 0px #0F172A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 26,
            transform: `scale(${iconEnter}) translateY(${Math.sin(t * 2.5) * 6}px)`,
          }}
        >
          <IconComp size={60} color="#FFFFFF" strokeWidth={2.6} />
        </div>

        {kinetic.kicker && (
          <div
            style={{
              backgroundColor: '#FEF3C7',
              color: '#0F172A',
              border: '2.5px solid #0F172A',
              borderRadius: 999,
              padding: '7px 20px',
              fontSize: 19,
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: 22,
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
                  fontSize: 54,
                  fontWeight: 900,
                  lineHeight: 1.14,
                  letterSpacing: '-0.03em',
                  color: isHighlight ? '#0F172A' : headingColor,
                  backgroundColor: isHighlight ? palette.accentSecondary : 'transparent',
                  border: isHighlight ? '3px solid #0F172A' : 'none',
                  boxShadow: isHighlight ? '5px 5px 0px #0F172A' : 'none',
                  padding: isHighlight ? '10px 26px' : '0px',
                  borderRadius: isHighlight ? 20 : 0,
                  alignSelf: 'center',
                  transform: `translateY(${(1 - lineSpring) * 30}px) scale(${0.92 + 0.08 * lineSpring})`,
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
              marginTop: 26,
              fontSize: 24,
              fontWeight: 800,
              color: isDarkBackdrop ? subColor : '#334155',
              backgroundColor: isDarkBackdrop ? 'rgba(255,255,255,0.06)' : '#F8FAFC',
              border: '2px solid #CBD5E1',
              borderRadius: 18,
              padding: '16px 24px',
              maxWidth: 760,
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
    </div>
  );
};
