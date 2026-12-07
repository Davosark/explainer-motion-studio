import React from 'react';
import { interpolate, spring } from 'remotion';
import { ShoppingBag, Sparkles, Zap, ArrowRight } from 'lucide-react';
import type { AccountProfile, PhoneMockupConfig } from '../../types/schema';

interface PhoneMockupSceneProps {
  phoneMockup?: PhoneMockupConfig;
  account: AccountProfile;
  isDarkBackdrop?: boolean;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const PhoneMockupScene: React.FC<PhoneMockupSceneProps> = ({
  phoneMockup,
  account,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!phoneMockup) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const t = localFrame / fps;

  const phoneEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 155, mass: 0.85 },
  });

  const promoPop = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 11, stiffness: 190 },
  });

  const notePop = spring({
    frame: Math.max(0, localFrame - 18),
    fps,
    config: { damping: 11, stiffness: 200 },
  });

  const tapPulse = 1 + Math.sin(t * 6) * 0.025;
  const floatY = Math.sin(t * 2.1) * 7;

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
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 770,
          transform: `translateY(${(1 - phoneEnter) * 60 + floatY}px) scale(${0.92 + 0.08 * phoneEnter})`,
          opacity: interpolate(localFrame, [0, 8], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        {/* Outer Sleek Smartphone Frame (Neo-Brutalist Hard Shadow) */}
        <div
          style={{
            backgroundColor: '#0F172A',
            borderRadius: 54,
            padding: 18,
            boxShadow: '14px 18px 0px #0F172A, 0 28px 60px rgba(15, 23, 42, 0.25)',
            border: '4px solid #1E293B',
          }}
        >
          {/* Inner Screen */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 40,
              padding: '22px 30px 32px 30px',
              overflow: 'hidden',
            }}
          >
            {/* Status Bar + Dynamic Island */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 22,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>19:42</span>
              <div
                style={{
                  width: 150,
                  height: 30,
                  borderRadius: 999,
                  backgroundColor: '#0F172A',
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 17, fontWeight: 800, color: '#0F172A' }}>5G</span>
                <div
                  style={{
                    width: 34,
                    height: 17,
                    borderRadius: 5,
                    border: '2px solid #0F172A',
                    padding: 2,
                  }}
                >
                  <div
                    style={{
                      width: '82%',
                      height: '100%',
                      backgroundColor: '#10B981',
                      borderRadius: 2,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* App Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 18,
                marginBottom: 22,
                borderBottom: '2px solid #E2E8F0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: `${palette.accentPrimary}18`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShoppingBag size={24} color={palette.accentPrimary} strokeWidth={2.5} />
                </div>
                <span style={{ fontSize: 24, fontWeight: 800, color: '#0F172A' }}>
                  {phoneMockup.appTitle}
                </span>
              </div>
              <span
                style={{
                  backgroundColor: '#F1F5F9',
                  color: '#475569',
                  fontSize: 17,
                  fontWeight: 800,
                  padding: '6px 14px',
                  borderRadius: 999,
                }}
              >
                {phoneMockup.appRightTag ?? '1 Barang'}
              </span>
            </div>

            {/* Product Summary Tile */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                backgroundColor: '#F8FAFC',
                border: '2.5px solid #E2E8F0',
                borderRadius: 24,
                padding: '18px 22px',
                marginBottom: 22,
              }}
            >
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 20,
                  background: `linear-gradient(135deg, ${palette.accentPrimary} 0%, #6366F1 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Zap size={42} color="#FFFFFF" strokeWidth={2.5} />
              </div>
              <div style={{ flex: 1 }}>
                {phoneMockup.itemCategory && (
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: palette.accentPrimary,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {phoneMockup.itemCategory}
                  </div>
                )}
                <div style={{ fontSize: 30, fontWeight: 900, color: '#0F172A', marginTop: 2 }}>
                  {phoneMockup.itemTitle}
                </div>
              </div>
            </div>

            {/* Option A: Cash Full Price (Feels Painful/Heavy) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC',
                border: '2.5px dashed #CBD5E1',
                borderRadius: 22,
                padding: '18px 24px',
                marginBottom: 20,
                opacity: 0.85,
              }}
            >
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#64748B' }}>
                  {phoneMockup.cashLabel}
                </div>
                {phoneMockup.cashSubtext && (
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#EF4444', marginTop: 4 }}>
                    {phoneMockup.cashSubtext}
                  </div>
                )}
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: '#475569',
                }}
              >
                {phoneMockup.cashPrice}
              </div>
            </div>

            {/* Option B: Tempting PayLater Daily Framing Card */}
            <div
              style={{
                backgroundColor: '#EFF6FF',
                border: `4px solid ${palette.accentPrimary}`,
                borderRadius: 28,
                padding: '22px 26px',
                boxShadow: '8px 8px 0px #0F172A',
                transform: `scale(${0.94 + 0.06 * promoPop})`,
                opacity: promoPop,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: palette.accentSecondary,
                  color: '#0F172A',
                  padding: '6px 16px',
                  borderRadius: 999,
                  fontSize: 18,
                  fontWeight: 900,
                  border: '2px solid #0F172A',
                  marginBottom: 12,
                }}
              >
                <Sparkles size={18} strokeWidth={2.8} />
                <span>{phoneMockup.promoBadge}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: palette.accentPrimary,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {phoneMockup.promoPrice}
                </span>
              </div>

              {phoneMockup.promoSubtext && (
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 700,
                    color: '#334155',
                    marginBottom: 20,
                  }}
                >
                  {phoneMockup.promoSubtext}
                </div>
              )}

              {/* Pulsing Checkout CTA Button */}
              <div
                style={{
                  backgroundColor: palette.accentPrimary,
                  color: '#FFFFFF',
                  borderRadius: 20,
                  padding: '18px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  fontSize: 27,
                  fontWeight: 900,
                  border: '3px solid #0F172A',
                  boxShadow: '5px 5px 0px #0F172A',
                  transform: `scale(${tapPulse})`,
                }}
              >
                <span>{phoneMockup.ctaButtonText}</span>
                <ArrowRight size={26} strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>

        {/* Floating Youth Brain Reaction Sticker */}
        {phoneMockup.floatingNote && (
          <div
            style={{
              position: 'absolute',
              bottom: -36,
              right: -12,
              backgroundColor: '#FACC15',
              color: '#0F172A',
              border: '3.5px solid #0F172A',
              borderRadius: 22,
              padding: '14px 24px',
              fontSize: 24,
              fontWeight: 900,
              boxShadow: '7px 7px 0px #0F172A',
              transform: `rotate(-3deg) scale(${notePop})`,
              opacity: notePop,
            }}
          >
            {phoneMockup.floatingNote}
          </div>
        )}
      </div>
    </div>
  );
};
