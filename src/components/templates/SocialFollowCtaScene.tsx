import React from 'react';
import { spring } from 'remotion';
import { Sparkles, MessageCircle, Bookmark, Check, Bell } from 'lucide-react';
import type { AccountProfile, SocialCtaConfig } from '../../types/schema';

interface SocialFollowCtaSceneProps {
  socialCta?: SocialCtaConfig;
  account: AccountProfile;
  isDarkBackdrop?: boolean;
  has3dHost?: boolean;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const SocialFollowCtaScene: React.FC<SocialFollowCtaSceneProps> = ({
  socialCta,
  account,
  has3dHost = false,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!socialCta) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const t = localFrame / fps;

  const cardEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 165 },
  });

  const btnPop = spring({
    frame: Math.max(0, localFrame - 16),
    fps,
    config: { damping: 11, stiffness: 195 },
  });

  const pulse = 1 + Math.sin(t * 5.5) * 0.025;

  return (
    <div
      style={{
        position: 'absolute',
        top: has3dHost ? 205 : 225,
        left: 50,
        right: 50,
        bottom: 245,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: has3dHost ? 'flex-start' : 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: has3dHost ? 840 : 850,
          backgroundColor: '#FFFFFF',
          border: '4px solid #0F172A',
          borderRadius: 34,
          padding: has3dHost ? '24px 32px' : '36px 38px',
          boxShadow: '14px 18px 0px #0F172A, 0 28px 56px rgba(15, 23, 42, 0.2)',
          transform: `translateY(${(1 - cardEnter) * 44}px) scale(${(has3dHost ? 0.88 : 0.93) + (has3dHost ? 0.04 : 0.07) * cardEnter})`,
          transformOrigin: 'top center',
          opacity: cardEnter,
        }}
      >
        {/* Creator Identity Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 26,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                width: 86,
                height: 86,
                borderRadius: 24,
                backgroundColor: palette.badgeBg,
                color: palette.badgeText,
                border: '3.5px solid #0F172A',
                boxShadow: '5px 5px 0px #0F172A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 36,
                fontWeight: 900,
              }}
            >
              {account.logoMark}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 34, fontWeight: 900, color: '#0F172A' }}>
                  {account.displayName}
                </span>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: palette.accentPrimary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={18} color="#FFFFFF" strokeWidth={3.5} />
                </div>
              </div>
              <div style={{ fontSize: 23, fontWeight: 700, color: '#475569', marginTop: 2 }}>
                {account.handle}
              </div>
            </div>
          </div>

          {socialCta.badge && (
            <div
              style={{
                backgroundColor: '#FACC15',
                color: '#0F172A',
                border: '2.5px solid #0F172A',
                padding: '8px 18px',
                borderRadius: 999,
                fontSize: 18,
                fontWeight: 900,
              }}
            >
              {socialCta.badge}
            </div>
          )}
        </div>

        {/* Value Positioning Headline */}
        <div
          style={{
            fontSize: 42,
            fontWeight: 900,
            color: '#0F172A',
            lineHeight: 1.2,
            letterSpacing: '-0.025em',
            marginBottom: 24,
          }}
        >
          {socialCta.headline}
        </div>

        {/* Content Pillars Tags */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 28,
          }}
        >
          {socialCta.pillars.map((pillar, idx) => {
            const tagPop = spring({
              frame: Math.max(0, localFrame - 6 - idx * 5),
              fps,
              config: { damping: 13, stiffness: 190 },
            });
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: idx === 0 ? '#EFF6FF' : idx === 1 ? '#FEF3C7' : '#ECFDF5',
                  color: '#0F172A',
                  border: '2.5px solid #0F172A',
                  borderRadius: 16,
                  padding: '10px 18px',
                  fontSize: 22,
                  fontWeight: 800,
                  transform: `scale(${tagPop})`,
                  opacity: tagPop,
                }}
              >
                {pillar}
              </div>
            );
          })}
        </div>

        {/* Comment Prompt Box */}
        {socialCta.questionPrompt && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              backgroundColor: '#F8FAFC',
              border: '2.5px solid #CBD5E1',
              borderRadius: 22,
              padding: '18px 22px',
              marginBottom: 26,
            }}
          >
            <MessageCircle size={30} color={palette.accentPrimary} strokeWidth={2.6} />
            <span style={{ fontSize: 23, fontWeight: 800, color: '#1E293B', lineHeight: 1.35 }}>
              {socialCta.questionPrompt}
            </span>
          </div>
        )}

        {/* Primary Follow CTA Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              flex: 1,
              backgroundColor: palette.accentPrimary,
              color: '#FFFFFF',
              border: '3.5px solid #0F172A',
              borderRadius: 24,
              padding: '22px 28px',
              boxShadow: '7px 7px 0px #0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              fontSize: 31,
              fontWeight: 900,
              transform: `scale(${btnPop * pulse})`,
              opacity: btnPop,
            }}
          >
            <Sparkles size={28} strokeWidth={2.8} />
            <span>{socialCta.followButtonText}</span>
          </div>

          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: 22,
              backgroundColor: '#FACC15',
              border: '3.5px solid #0F172A',
              boxShadow: '5px 5px 0px #0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Bookmark size={34} color="#0F172A" strokeWidth={2.8} />
          </div>

          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: 22,
              backgroundColor: '#F1F5F9',
              border: '3.5px solid #0F172A',
              boxShadow: '5px 5px 0px #0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Bell size={34} color="#0F172A" strokeWidth={2.8} />
          </div>
        </div>

        {socialCta.subNote && (
          <div
            style={{
              textAlign: 'center',
              fontSize: 20,
              fontWeight: 800,
              color: '#64748B',
              marginTop: 20,
            }}
          >
            {socialCta.subNote}
          </div>
        )}
      </div>
    </div>
  );
};
