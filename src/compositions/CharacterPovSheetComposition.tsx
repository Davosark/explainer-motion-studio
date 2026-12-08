import React, { useEffect } from 'react';
import { AbsoluteFill } from 'remotion';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans';
import { ACCOUNT_PRESETS, getAccountPreset } from '../accounts/loader';
import { StylizedCharacter3D } from '../components/StylizedCharacter3D';
import type { CharacterExpression, CharacterPose, CharacterPov } from '../types/schema';

const { fontFamily } = loadFont('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

const SheetCameraRig: React.FC = () => {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0.85, 0);
  }, [camera]);
  return null;
};

const POV_SLOTS: Array<{
  label: string;
  pov: CharacterPov;
  pose: CharacterPose;
  expression: CharacterExpression;
  talk: number;
}> = [
  { label: '1. POV 3/4 Hero Kiri', pov: 'hero-3q-left', pose: 'waving-cta', expression: 'happy', talk: 0 },
  { label: '2. POV Depan (Front)', pov: 'front', pose: 'standing-explain', expression: 'happy', talk: 0.35 },
  { label: '3. POV 3/4 Kanan', pov: 'hero-3q-right', pose: 'thinking', expression: 'thinking', talk: 0 },
  { label: '4. POV Samping Kiri', pov: 'profile-left', pose: 'walking', expression: 'neutral', talk: 0 },
  { label: '5. POV Samping Kanan', pov: 'profile-right', pose: 'pointing-board', expression: 'serious', talk: 0.25 },
  { label: '6. POV Belakang (Back)', pov: 'back', pose: 'standing-explain', expression: 'neutral', talk: 0 },
];

const PERSONA_ORDER = [
  'nalarmuda',
  'faktadimensi',
  'anatomitechno',
  'suaradongengkita',
  'kapsulpintar',
] as const;

export type CharacterPovSheetProps = {
  focusAccountId?: string;
};

export const CharacterPovSheetComposition: React.FC<CharacterPovSheetProps> = ({
  focusAccountId = 'nalarmuda',
}) => {
  const focusAccount = getAccountPreset(focusAccountId);
  const personas = PERSONA_ORDER.map((id) => ACCOUNT_PRESETS[id] ?? getAccountPreset(id));

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #E8E0D5 0%, #DDD3C5 52%, #CFC3B3 100%)',
        fontFamily,
      }}
    >
      {/* Header Title Banner */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 36,
          right: 36,
          background: 'linear-gradient(90deg, #0F172A 0%, #1E3A5F 68%, #2563EB 100%)',
          color: '#FFFFFF',
          borderRadius: 20,
          padding: '16px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)',
          zIndex: 5,
        }}
      >
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>
            3D Designer-Toy Character Turnaround (Multi-POV) & 5 Account Personas
          </div>
          <div style={{ fontSize: 16, color: '#CBD5E1', marginTop: 2, fontWeight: 600 }}>
            Baris Atas: 6 Sudut Pandang POV {focusAccount.character.name} ({focusAccount.handle}) • Baris Bawah: 5 Persona Akun Konsisten (ATM Design)
          </div>
        </div>
        <div
          style={{
            backgroundColor: '#FACC15',
            color: '#0F172A',
            padding: '8px 18px',
            borderRadius: 999,
            fontSize: 15,
            fontWeight: 800,
          }}
        >
          STYLIZED-3D • MULTI-POV
        </div>
      </div>

      {/* Single ThreeCanvas rendering all 11 3D models cleanly in 1 WebGL context */}
      <ThreeCanvas
        width={1920}
        height={1280}
        shadows
        gl={{ alpha: true }}
        camera={{
          position: [0, 1.35, 13.8],
          fov: 32,
          near: 0.1,
          far: 100,
        }}
      >
        <SheetCameraRig />
        <ambientLight intensity={0.68} color="#FFFDF9" />
        <hemisphereLight args={['#FFFBEB', '#8D7B68', 0.48]} />
        <directionalLight
          position={[-5, 8, 6]}
          intensity={1.48}
          color="#FFF7ED"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[5, 4, 3]} intensity={0.55} color="#E0F2FE" />
        <directionalLight position={[0, 6, -5]} intensity={0.8} color="#FDE68A" />

        {/* TOP ROW: 6 Multi-POV Turnaround Angles of Focus Character (Bima Nalar) */}
        {POV_SLOTS.map((slot, idx) => {
          const x = -4.55 + idx * 1.82;
          const y = 0.82;
          return (
            <group key={slot.label} position={[x, y, 0]}>
              <mesh position={[0, -0.02, 0]} receiveShadow>
                <cylinderGeometry args={[0.62, 0.68, 0.08, 28]} />
                <meshStandardMaterial color="#FAF8F5" roughness={0.6} />
              </mesh>
              <StylizedCharacter3D
                config={focusAccount.character}
                pose={slot.pose}
                expression={slot.expression}
                talkingIntensity={slot.talk}
                frame={18}
                fps={30}
                pov={slot.pov}
                scale={0.82}
              />
            </group>
          );
        })}

        {/* BOTTOM ROW: All 5 Account Personas with their Unique Crests & Colorways */}
        {personas.map((acc, idx) => {
          const x = -4.08 + idx * 2.04;
          const y = -2.28;
          return (
            <group key={acc.id} position={[x, y, 0]}>
              <mesh position={[0, -0.02, 0]} receiveShadow>
                <cylinderGeometry args={[0.68, 0.74, 0.09, 28]} />
                <meshStandardMaterial color="#FAF8F5" roughness={0.55} />
              </mesh>
              <StylizedCharacter3D
                config={acc.character}
                pose={idx === 0 ? 'waving-cta' : idx === 2 ? 'thinking' : 'standing-explain'}
                expression={idx === 0 || idx === 4 ? 'happy' : 'neutral'}
                talkingIntensity={0}
                frame={22}
                fps={30}
                pov={acc.character.defaultPov ?? 'hero-3q-left'}
                scale={0.9}
              />
            </group>
          );
        })}
      </ThreeCanvas>

      {/* Top Row Labels */}
      <div
        style={{
          position: 'absolute',
          top: 602,
          left: 65,
          right: 65,
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 16,
          pointerEvents: 'none',
        }}
      >
        {POV_SLOTS.map((slot) => (
          <div
            key={slot.label}
            style={{
              backgroundColor: 'rgba(255,255,255,0.94)',
              border: '2.5px solid #0F172A',
              boxShadow: '4px 4px 0px #0F172A',
              borderRadius: 14,
              padding: '8px 10px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>{slot.label}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
              pov: "{slot.pov}"
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Row Persona Cards */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: 95,
          right: 95,
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 22,
          pointerEvents: 'none',
        }}
      >
        {personas.map((acc) => (
          <div
            key={acc.id}
            style={{
              backgroundColor: 'rgba(255,255,255,0.96)',
              border: '3px solid #0F172A',
              boxShadow: '5px 5px 0px #0F172A',
              borderRadius: 16,
              padding: '10px 14px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>
              {acc.character.name}
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: acc.palette.accentPrimary }}>
              {acc.handle} • {acc.character.crestType}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginTop: 2 }}>
              {acc.character.personaTitle ?? acc.niche}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
