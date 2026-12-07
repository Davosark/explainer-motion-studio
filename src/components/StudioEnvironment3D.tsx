import React from 'react';
import type { CharacterPose, EnvironmentPreset, ThemePalette } from '../types/schema';

interface StudioEnvironment3DProps {
  preset: EnvironmentPreset;
  palette: ThemePalette;
  pose: CharacterPose;
  frame: number;
  fps: number;
}

export const StudioEnvironment3D: React.FC<StudioEnvironment3DProps> = ({
  preset,
  palette,
  pose,
  frame,
  fps,
}) => {
  const t = frame / fps;
  const showDesk = pose === 'sitting-desk' || pose === 'thinking';
  const showChair = pose === 'sitting-desk' || pose === 'sitting-popcorn';

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
        <planeGeometry args={[20, 18]} />
        <meshStandardMaterial color={palette.floorColor} roughness={0.9} />
      </mesh>

      {/* Back Studio Wall */}
      <mesh position={[0, 3.6, -2.8]} receiveShadow>
        <boxGeometry args={[16, 8.5, 0.2]} />
        <meshStandardMaterial color={palette.wallColor} roughness={0.85} />
      </mesh>

      {/* Decorative Vertical Acoustic / Tech Slats (like modern explainer studios) */}
      {[-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6].map((x, idx) => (
        <mesh key={idx} position={[x, 3.0, -2.65]} receiveShadow>
          <boxGeometry args={[0.14, 5.2, 0.08]} />
          <meshStandardMaterial
            color={palette.wallAccent}
            roughness={0.75}
            emissive={preset === 'cosmic-lab' || preset === 'cyber-workshop' ? palette.wallAccent : '#000000'}
            emissiveIntensity={preset === 'cosmic-lab' ? 0.12 : 0.04}
          />
        </mesh>
      ))}

      {/* Left Framed Art / Monitor */}
      <group position={[-1.25, 2.55, -2.55]}>
        <mesh>
          <boxGeometry args={[1.35, 0.95, 0.08]} />
          <meshStandardMaterial color={palette.deskColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[1.18, 0.78, 0.01]} />
          <meshStandardMaterial
            color={palette.accentPrimary}
            emissive={palette.accentPrimary}
            emissiveIntensity={0.22}
          />
        </mesh>
      </group>

      {/* Right Potted Plant / Cosmic Pillar */}
      <group position={[1.38, 0, -1.75]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.56, 0.7, 0.56]} />
          <meshStandardMaterial color={palette.deskColor} roughness={0.8} />
        </mesh>
        {preset === 'cosmic-lab' ? (
          <mesh position={[0, 1.05 + Math.sin(t * 2) * 0.06, 0]}>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial
              color={palette.accentPrimary}
              emissive={palette.accentPrimary}
              emissiveIntensity={0.5}
            />
          </mesh>
        ) : (
          <group position={[0, 0.95, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.62, 0.55, 0.62]} />
              <meshStandardMaterial color="#15803D" roughness={0.85} />
            </mesh>
            <mesh position={[0.14, 0.42, 0.06]} castShadow>
              <boxGeometry args={[0.45, 0.45, 0.45]} />
              <meshStandardMaterial color="#22C55E" roughness={0.85} />
            </mesh>
          </group>
        )}
      </group>

      {/* Left Warm Lamp / Ambient Light Pillar */}
      <group position={[-1.38, 0, -1.65]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.12, 2.2, 0.12]} />
          <meshStandardMaterial color="#475569" roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <boxGeometry args={[0.56, 0.48, 0.56]} />
          <meshStandardMaterial
            color="#FEF3C7"
            emissive={palette.accentSecondary}
            emissiveIntensity={0.7}
          />
        </mesh>
      </group>

      {/* Cozy Sofa / Chair when sitting */}
      {showChair && (
        <group position={[0, 0.32, -0.05]}>
          <mesh position={[0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.55, 0.95]} />
            <meshStandardMaterial color={palette.accentPrimary} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.42, -0.38]} castShadow>
            <boxGeometry args={[1.38, 0.72, 0.24]} />
            <meshStandardMaterial color={palette.accentPrimary} roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* Studio Desk when sitting at desk */}
      {showDesk && (
        <group position={[0, 0.62, 0.55]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.55, 0.12, 0.88]} />
            <meshStandardMaterial color={palette.deskColor} roughness={0.65} />
          </mesh>
          <mesh position={[-1.08, -0.22, 0]} castShadow>
            <boxGeometry args={[0.14, 0.85, 0.7]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
          <mesh position={[1.08, -0.22, 0]} castShadow>
            <boxGeometry args={[0.14, 0.85, 0.7]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};
