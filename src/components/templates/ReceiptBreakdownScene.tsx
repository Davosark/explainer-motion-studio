import React from 'react';
import { spring } from 'remotion';
import { Receipt, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { AccountProfile, ReceiptBreakdownConfig } from '../../types/schema';

interface ReceiptBreakdownSceneProps {
  receipt?: ReceiptBreakdownConfig;
  account: AccountProfile;
  isDarkBackdrop?: boolean;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

export const ReceiptBreakdownScene: React.FC<ReceiptBreakdownSceneProps> = ({
  receipt,
  account,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!receipt) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);

  const cardEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const meterProgress = spring({
    frame: Math.max(0, localFrame - 16),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const stampSlam = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.7 },
  });

  const pct = Math.min(100, Math.max(0, receipt.meterPercent ?? 37));
  const isSuccess = receipt.tone === 'success';
  const badgeBg = isSuccess ? '#DCFCE7' : '#FEE2E2';
  const badgeColor = isSuccess ? '#15803D' : '#B91C1C';
  const totalBg = isSuccess ? '#ECFDF5' : '#FEF2F2';
  const totalBorder = isSuccess ? '#10B981' : '#EF4444';
  const totalTextCol = isSuccess ? '#065F46' : '#991B1B';
  const totalNumCol = isSuccess ? '#059669' : '#DC2626';
  const barGradient = isSuccess
    ? 'linear-gradient(90deg, #34D399 0%, #10B981 65%, #059669 100%)'
    : 'linear-gradient(90deg, #F59E0B 0%, #EF4444 65%, #DC2626 100%)';

  return (
    <div
      style={{
        position: 'absolute',
        top: 225,
        left: 50,
        right: 50,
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
          maxWidth: 850,
          backgroundColor: '#FFFFFF',
          border: '4px solid #0F172A',
          borderRadius: 32,
          padding: '30px 36px 34px 36px',
          boxShadow: '14px 16px 0px #0F172A, 0 24px 50px rgba(15, 23, 42, 0.18)',
          transform: `translateY(${(1 - cardEnter) * 48}px) scale(${0.94 + 0.06 * cardEnter})`,
          opacity: cardEnter,
        }}
      >
        {/* Top Receipt Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: badgeBg,
              color: badgeColor,
              border: '2.5px solid #0F172A',
              padding: '6px 16px',
              borderRadius: 999,
              fontSize: 18,
              fontWeight: 900,
            }}
          >
            <Receipt size={20} strokeWidth={2.6} />
            <span>{receipt.headerBadge ?? 'STRUK TAGIHAN BULANAN'}</span>
          </div>
          <span style={{ fontSize: 19, fontWeight: 800, color: '#64748B' }}>
            {receipt.receiptCode ?? '#REALITY-CHECK'}
          </span>
        </div>

        <div style={{ fontSize: 38, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.02em' }}>
          {receipt.title}
        </div>
        {receipt.subtitle && (
          <div style={{ fontSize: 22, fontWeight: 700, color: '#475569', marginTop: 4 }}>
            {receipt.subtitle}
          </div>
        )}

        {/* Line Items */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            marginTop: 24,
            marginBottom: 24,
          }}
        >
          {receipt.items.map((item, idx) => {
            const rowSpring = spring({
              frame: Math.max(0, localFrame - 6 - idx * 6),
              fps,
              config: { damping: 14, stiffness: 180 },
            });
            const accent = item.color ?? palette.accentPrimary;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#F8FAFC',
                  border: '2.5px solid #E2E8F0',
                  borderRadius: 20,
                  padding: '16px 22px',
                  transform: `translateX(${(1 - rowSpring) * 28}px)`,
                  opacity: rowSpring,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: accent,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 19,
                      fontWeight: 900,
                      border: '2px solid #0F172A',
                    }}
                  >
                    0{idx + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: 25, fontWeight: 800, color: '#0F172A' }}>
                      {item.label}
                    </div>
                    {item.tag && (
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#64748B' }}>
                        {item.tag}
                      </div>
                    )}
                  </div>
                </div>

                <span style={{ fontSize: 29, fontWeight: 900, color: '#0F172A' }}>
                  {item.amount}
                </span>
              </div>
            );
          })}
        </div>

        {/* Dashed Perforation Divider */}
        <div
          style={{
            borderTop: '3.5px dashed #94A3B8',
            margin: '18px 0 20px 0',
          }}
        />

        {/* Big Total Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: totalBg,
            border: `3px solid ${totalBorder}`,
            borderRadius: 22,
            padding: '18px 24px',
            marginBottom: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isSuccess ? (
              <ShieldCheck size={30} color={totalNumCol} strokeWidth={2.8} />
            ) : (
              <AlertTriangle size={30} color={totalNumCol} strokeWidth={2.8} />
            )}
            <span style={{ fontSize: 26, fontWeight: 900, color: totalTextCol }}>
              {receipt.totalLabel}
            </span>
          </div>
          <span
            style={{
              fontSize: 38,
              fontWeight: 900,
              color: totalNumCol,
              letterSpacing: '-0.02em',
            }}
          >
            {receipt.totalAmount}
          </span>
        </div>

        {/* Salary Drain / Target Gauge Bar */}
        {receipt.meterPercent !== undefined && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                fontSize: 21,
                fontWeight: 800,
                color: '#0F172A',
              }}
            >
              <span>{receipt.meterLabel ?? 'Porsi Gaji Terkunci'}</span>
              <span style={{ color: totalNumCol, fontWeight: 900 }}>
                {receipt.meterRightLabel ?? `${pct}% Gaji!`}
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 32,
                backgroundColor: '#E2E8F0',
                borderRadius: 999,
                border: '2.5px solid #0F172A',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct * meterProgress}%`,
                  height: '100%',
                  background: barGradient,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        )}

        {/* Neo-Brutalist Rubber Stamp */}
        {receipt.stampText && (
          <div
            style={{
              position: 'absolute',
              top: -22,
              right: 24,
              backgroundColor: '#FACC15',
              color: '#0F172A',
              border: '3.5px solid #0F172A',
              borderRadius: 16,
              padding: '8px 20px',
              fontSize: 21,
              fontWeight: 900,
              letterSpacing: '0.04em',
              boxShadow: '5px 5px 0px #0F172A',
              transform: `rotate(4deg) scale(${stampSlam})`,
              opacity: stampSlam,
            }}
          >
            {receipt.stampText}
          </div>
        )}
      </div>
    </div>
  );
};
