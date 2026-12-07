import React from 'react';
import { interpolate, spring } from 'remotion';
import { Check, X, Sparkles, ArrowRight } from 'lucide-react';
import type { AccountProfile, SceneCardData } from '../types/schema';

interface FloatingCardsOverlayProps {
  card?: SceneCardData;
  account: AccountProfile;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const FloatingCardsOverlay: React.FC<FloatingCardsOverlayProps> = ({
  card,
  account,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!card) {
    return null;
  }

  const sceneStartFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - sceneStartFrame);
  const { palette } = account;

  const enterScale = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });
  const enterOpacity = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Title hook banner (compact top-upper card so character stays front and center!)
  if (card.type === 'title-hook') {
    return (
      <div
        style={{
          position: 'absolute',
          top: 215,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'center',
          opacity: enterOpacity,
          transform: `scale(${0.92 + 0.08 * enterScale})`,
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            backgroundColor: palette.cardBg,
            border: `2px solid ${palette.cardBorder}`,
            borderRadius: 24,
            padding: '18px 26px',
            boxShadow: '0 20px 44px rgba(15, 23, 42, 0.16)',
            textAlign: 'center',
            width: '100%',
            maxWidth: 820,
          }}
        >
          {card.kicker && (
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: palette.accentPrimary,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 8,
              }}
            >
              {card.kicker}
            </div>
          )}
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: palette.textPrimary,
              lineHeight: 1.18,
              letterSpacing: '-0.02em',
            }}
          >
            {card.title}
          </div>
          {card.subtitle && (
            <div
              style={{
                marginTop: 12,
                display: 'inline-block',
                backgroundColor: palette.accentSecondary,
                color: '#0F172A',
                fontSize: 30,
                fontWeight: 900,
                padding: '6px 20px',
                borderRadius: 14,
              }}
            >
              {card.subtitle}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Mac-window / Checklist / Steps / Comparison Card positioned cleanly in upper-middle zone
  return (
    <div
      style={{
        position: 'absolute',
        top: 215,
        left: 48,
        right: 48,
        display: 'flex',
        justifyContent: 'center',
        opacity: enterOpacity,
        transform: `scale(${0.92 + 0.08 * enterScale})`,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div
        style={{
          backgroundColor: palette.cardBg,
          border: `2px solid ${palette.cardBorder}`,
          borderRadius: 24,
          padding: '16px 22px',
          boxShadow: '0 22px 48px rgba(15, 23, 42, 0.18)',
          width: '100%',
          maxWidth: 860,
        }}
      >
        {/* Window header bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
            paddingBottom: 14,
            borderBottom: `1px solid ${palette.cardBorder}44`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981' }} />
            <span
              style={{
                marginLeft: 10,
                fontSize: 22,
                fontWeight: 800,
                color: palette.textPrimary,
              }}
            >
              {card.title}
            </span>
          </div>
          {card.badgeRight && (
            <span
              style={{
                backgroundColor: palette.accentPrimary,
                color: '#FFFFFF',
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {card.badgeRight}
            </span>
          )}
        </div>

        {card.subtitle && (
          <div
            style={{
              fontSize: 25,
              fontWeight: 700,
              color: palette.textSecondary,
              marginBottom: 16,
            }}
          >
            {card.subtitle}
          </div>
        )}

        {/* Items list */}
        {card.items && card.items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {card.items.map((item, idx) => {
              const itemSpring = spring({
                frame: Math.max(0, localFrame - idx * 6),
                fps,
                config: { damping: 14, stiffness: 200 },
              });

              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor:
                      item.status === 'highlight'
                        ? `${palette.accentPrimary}18`
                        : 'rgba(148, 163, 184, 0.12)',
                    border:
                      item.status === 'highlight'
                        ? `2px solid ${palette.accentPrimary}`
                        : '1px solid rgba(148, 163, 184, 0.25)',
                    borderRadius: 18,
                    padding: '14px 20px',
                    transform: `translateY(${(1 - itemSpring) * 16}px)`,
                    opacity: itemSpring,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    {item.status === 'check' && (
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: '#10B981',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Check size={20} strokeWidth={3} />
                      </div>
                    )}
                    {item.status === 'cross' && (
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: '#EF4444',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <X size={20} strokeWidth={3} />
                      </div>
                    )}
                    {item.status === 'highlight' && (
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: palette.accentPrimary,
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Sparkles size={18} />
                      </div>
                    )}
                    {(!item.status || item.status === 'info') && (
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: palette.accentSecondary,
                          color: '#0F172A',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <ArrowRight size={18} strokeWidth={3} />
                      </div>
                    )}
                    <span
                      style={{
                        fontSize: 26,
                        fontWeight: 700,
                        color: palette.textPrimary,
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                  {item.value && (
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: item.color ?? palette.accentPrimary,
                      }}
                    >
                      {item.value}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
