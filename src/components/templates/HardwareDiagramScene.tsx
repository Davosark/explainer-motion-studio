import React from 'react';
import { interpolate, spring } from 'remotion';
import {
  Cpu,
  HardDrive,
  MemoryStick,
  Database,
  Server,
  User,
  Sparkles,
  Zap,
  Globe,
  Box,
} from 'lucide-react';
import type { AccountProfile, DiagramConfig, DiagramNode } from '../../types/schema';

interface HardwareDiagramSceneProps {
  diagram?: DiagramConfig;
  account: AccountProfile;
  sceneStartSec: number;
  frame: number;
  fps: number;
}

const NODE_ICONS = {
  cpu: Cpu,
  ram: MemoryStick,
  ssd: HardDrive,
  database: Database,
  server: Server,
  user: User,
  sparkles: Sparkles,
  bolt: Zap,
  globe: Globe,
  box: Box,
};

export const HardwareDiagramScene: React.FC<HardwareDiagramSceneProps> = ({
  diagram,
  account,
  sceneStartSec,
  frame,
  fps,
}) => {
  if (!diagram) {
    return null;
  }

  const { palette } = account;
  const startFrame = Math.round(sceneStartSec * fps);
  const localFrame = Math.max(0, frame - startFrame);
  const t = localFrame / fps;

  const containerEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  // Dedicated rich RAM <-> CPU <-> SSD interactive flow simulation
  if (diagram.preset === 'ram-flow') {
    const cpuPulse = 0.85 + 0.15 * Math.sin(t * 7);
    const ramFillCount = Math.min(8, 2 + Math.floor((t * 2.2) % 7));
    const packet1 = (t * 0.65) % 1; // SSD -> RAM (medium speed)
    const packet2 = (t * 1.45) % 1; // RAM -> CPU (blazing fast!)

    return (
      <div
        style={{
          position: 'absolute',
          top: 215,
          left: 48,
          right: 48,
          bottom: 240,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: interpolate(localFrame, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
          transform: `scale(${0.94 + 0.06 * containerEnter})`,
        }}
      >
        {/* Header Badge */}
        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: `2px solid ${palette.accentPrimary}`,
            borderRadius: 24,
            padding: '18px 28px',
            marginBottom: 28,
            textAlign: 'center',
            width: '100%',
            maxWidth: 880,
            boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{ fontSize: 36, fontWeight: 900, color: '#F8FAFC' }}>{diagram.title}</div>
          {diagram.subtitle && (
            <div style={{ fontSize: 22, fontWeight: 600, color: '#94A3B8', marginTop: 6 }}>
              {diagram.subtitle}
            </div>
          )}
        </div>

        {/* 3-Stage Vertical Hardware Architecture Diagram */}
        <div
          style={{
            width: '100%',
            maxWidth: 860,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0,
          }}
        >
          {/* TIER 1: CPU CORE */}
          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(15, 23, 42, 0.94)',
              border: `3px solid ${palette.accentPrimary}`,
              borderRadius: 26,
              padding: '24px 30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: `0 0 ${24 * cpuPulse}px ${palette.accentPrimary}55`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 20,
                  backgroundColor: `${palette.accentPrimary}28`,
                  border: `2px solid ${palette.accentPrimary}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${cpuPulse})`,
                }}
              >
                <Cpu size={44} color={palette.accentPrimary} />
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF' }}>
                  CPU (Otak Prosesor)
                </div>
                <div style={{ fontSize: 20, fontWeight: 600, color: '#94A3B8', marginTop: 4 }}>
                  Eksekusi instruksi super cepat (nanodetik)
                </div>
              </div>
            </div>
            <div
              style={{
                backgroundColor: palette.accentPrimary,
                color: '#0F172A',
                fontSize: 18,
                fontWeight: 900,
                padding: '8px 16px',
                borderRadius: 999,
              }}
            >
              ACTIVE
            </div>
          </div>

          {/* BUS: CPU <-> RAM (Ultra-fast bidirectional packets) */}
          <div
            style={{
              position: 'relative',
              width: 120,
              height: 110,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <div style={{ width: 6, height: '100%', backgroundColor: `${palette.accentSecondary}55` }} />
            {/* Moving Data Packet Up */}
            <div
              style={{
                position: 'absolute',
                left: 38,
                top: `${(1 - packet2) * 85}%`,
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: palette.accentSecondary,
                boxShadow: `0 0 14px ${palette.accentSecondary}`,
              }}
            />
            {/* Moving Data Packet Down */}
            <div
              style={{
                position: 'absolute',
                right: 38,
                top: `${packet2 * 85}%`,
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: palette.accentPrimary,
                boxShadow: `0 0 14px ${palette.accentPrimary}`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 95,
                whiteSpace: 'nowrap',
                backgroundColor: palette.accentSecondary,
                color: '#0F172A',
                padding: '6px 14px',
                borderRadius: 12,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {diagram.speedLabel ?? '⚡ Akses Kilat (~100 GB/s)'}
            </div>
          </div>

          {/* TIER 2: RAM (Memory Banks filling up!) */}
          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(15, 23, 42, 0.96)',
              border: `3px solid ${palette.accentSecondary}`,
              borderRadius: 26,
              padding: '26px 30px',
              boxShadow: `0 0 32px ${palette.accentSecondary}35`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 18,
                    backgroundColor: `${palette.accentSecondary}28`,
                    border: `2px solid ${palette.accentSecondary}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MemoryStick size={40} color={palette.accentSecondary} />
                </div>
                <div>
                  <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF' }}>
                    RAM (Meja Kerja Sementara)
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 600, color: '#CBD5E1', marginTop: 4 }}>
                    {diagram.activeFlowText ?? 'Menampung aplikasi & data yang sedang dibuka'}
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: palette.accentSecondary,
                }}
              >
                {ramFillCount * 2} GB / 16 GB
              </span>
            </div>

            {/* 8 Animated Memory Cell Blocks */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 10 }}>
              {[...Array(8)].map((_, idx) => {
                const filled = idx < ramFillCount;
                return (
                  <div
                    key={idx}
                    style={{
                      height: 44,
                      borderRadius: 10,
                      backgroundColor: filled
                        ? palette.accentSecondary
                        : 'rgba(148, 163, 184, 0.16)',
                      border: `2px solid ${filled ? '#FFFFFF' : 'rgba(148, 163, 184, 0.35)'}`,
                      boxShadow: filled ? `0 0 12px ${palette.accentSecondary}88` : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* BUS: RAM <- SSD (Slower initial load) */}
          <div
            style={{
              position: 'relative',
              width: 120,
              height: 100,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <div style={{ width: 6, height: '100%', backgroundColor: 'rgba(148, 163, 184, 0.45)' }} />
            <div
              style={{
                position: 'absolute',
                top: `${(1 - packet1) * 85}%`,
                width: 18,
                height: 18,
                borderRadius: 4,
                backgroundColor: '#38BDF8',
                boxShadow: '0 0 12px #38BDF8',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 95,
                whiteSpace: 'nowrap',
                backgroundColor: 'rgba(30, 41, 59, 0.92)',
                border: '1px solid #475569',
                color: '#E2E8F0',
                padding: '6px 14px',
                borderRadius: 12,
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              Muat Data dari Penyimpanan
            </div>
          </div>

          {/* TIER 3: STORAGE (SSD / HDD) */}
          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(15, 23, 42, 0.88)',
              border: '2px solid #475569',
              borderRadius: 26,
              padding: '22px 30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  backgroundColor: 'rgba(148, 163, 184, 0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <HardDrive size={36} color="#94A3B8" />
              </div>
              <div>
                <div style={{ fontSize: 27, fontWeight: 900, color: '#E2E8F0' }}>
                  SSD / Storage (Gudang Permanen)
                </div>
                <div style={{ fontSize: 19, fontWeight: 600, color: '#94A3B8', marginTop: 4 }}>
                  Data tetap tersimpan meski daya mati (lebih lambat)
                </div>
              </div>
            </div>
            <span style={{ fontSize: 20, fontWeight: 800, color: '#94A3B8' }}>512 GB</span>
          </div>
        </div>
      </div>
    );
  }

  // Generic Custom Nodes / AI Pipeline / System Flow Diagram
  const nodes: DiagramNode[] = diagram.nodes ?? [
    { id: '1', label: 'Input Data', sublabel: 'Sumber awal', icon: 'database' },
    { id: '2', label: 'Proses Utama', sublabel: 'Transformasi cepat', icon: 'cpu', highlight: true },
    { id: '3', label: 'Output Hasil', sublabel: 'Siap digunakan', icon: 'sparkles' },
  ];

  const pulsePos = (t * 0.9) % 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 215,
        left: 48,
        right: 48,
        bottom: 240,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          backgroundColor: palette.cardBg,
          border: `2px solid ${palette.cardBorder}`,
          borderRadius: 24,
          padding: '18px 28px',
          marginBottom: 28,
          textAlign: 'center',
          width: '100%',
          maxWidth: 860,
          boxShadow: '0 16px 36px rgba(15, 23, 42, 0.16)',
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 900, color: palette.textPrimary }}>{diagram.title}</div>
        {diagram.subtitle && (
          <div style={{ fontSize: 21, fontWeight: 600, color: palette.textSecondary, marginTop: 6 }}>
            {diagram.subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 840,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {nodes.map((node, idx) => {
          const IconComp = NODE_ICONS[node.icon ?? 'box'] ?? Box;
          const nodeEnter = spring({
            frame: Math.max(0, localFrame - idx * 8),
            fps,
            config: { damping: 14, stiffness: 180 },
          });
          const nodeColor = node.color ?? (node.highlight ? palette.accentSecondary : palette.accentPrimary);

          return (
            <React.Fragment key={node.id}>
              <div
                style={{
                  width: '100%',
                  backgroundColor: palette.cardBg,
                  border: `3px solid ${node.highlight ? nodeColor : palette.cardBorder}`,
                  borderRadius: 24,
                  padding: '22px 28px',
                  boxShadow: node.highlight
                    ? `0 16px 36px ${nodeColor}44`
                    : '0 12px 28px rgba(15, 23, 42, 0.14)',
                  transform: `translateY(${(1 - nodeEnter) * 26}px) scale(${0.95 + 0.05 * nodeEnter})`,
                  opacity: nodeEnter,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        backgroundColor: `${nodeColor}22`,
                        border: `2px solid ${nodeColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconComp size={34} color={nodeColor} />
                    </div>
                    <div>
                      <div style={{ fontSize: 27, fontWeight: 900, color: palette.textPrimary }}>
                        {node.label}
                      </div>
                      {node.sublabel && (
                        <div style={{ fontSize: 20, fontWeight: 600, color: palette.textSecondary, marginTop: 3 }}>
                          {node.sublabel}
                        </div>
                      )}
                    </div>
                  </div>
                  {typeof node.progress === 'number' && (
                    <span style={{ fontSize: 22, fontWeight: 900, color: nodeColor }}>
                      {Math.round(node.progress * nodeEnter)}%
                    </span>
                  )}
                </div>

                {typeof node.progress === 'number' && (
                  <div
                    style={{
                      marginTop: 14,
                      height: 12,
                      borderRadius: 999,
                      backgroundColor: 'rgba(148, 163, 184, 0.2)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${node.progress * nodeEnter}%`,
                        height: '100%',
                        backgroundColor: nodeColor,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                )}
              </div>

              {idx < nodes.length - 1 && (
                <div
                  style={{
                    position: 'relative',
                    width: 60,
                    height: 64,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <div style={{ width: 5, height: '100%', backgroundColor: `${palette.accentPrimary}55` }} />
                  <div
                    style={{
                      position: 'absolute',
                      top: `${pulsePos * 75}%`,
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      backgroundColor: palette.accentSecondary,
                      boxShadow: `0 0 12px ${palette.accentSecondary}`,
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
