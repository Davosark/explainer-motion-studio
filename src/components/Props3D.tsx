import React from 'react';
import type { ScenePropType, ThemePalette } from '../types/schema';

interface Props3DProps {
  prop: ScenePropType;
  palette: ThemePalette;
  frame: number;
  fps: number;
  sceneStartSec: number;
}

export const Props3D: React.FC<Props3DProps> = ({
  prop,
  palette,
  frame,
  fps,
  sceneStartSec,
}) => {
  const t = frame / fps;
  const localT = Math.max(0, t - sceneStartSec);
  const pop = Math.min(1, localT / 0.35);
  const easeOut = 1 - Math.pow(1 - pop, 3);
  const floatY = Math.sin(t * 2.2) * 0.06;

  if (prop === 'none') {
    return null;
  }

  if (prop === 'laptop') {
    return (
      <group position={[0.68, 0.88, 0.48]} rotation={[0, -0.35, 0]} scale={easeOut * 0.85}>
        {/* Laptop Base */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <boxGeometry args={[0.72, 0.04, 0.5]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.35} />
        </mesh>
        {/* Laptop Screen */}
        <group position={[0, 0.04, -0.24]} rotation={[-0.22, 0, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.72, 0.48, 0.035]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.24, 0.02]}>
            <boxGeometry args={[0.64, 0.4, 0.01]} />
            <meshStandardMaterial
              color={palette.accentPrimary}
              emissive={palette.accentPrimary}
              emissiveIntensity={0.55}
            />
          </mesh>
        </group>
      </group>
    );
  }

  if (prop === 'tv-screen') {
    return (
      <group position={[0.72, 1.18 + floatY * 0.5, -0.05]} rotation={[0, -0.28, 0]} scale={easeOut * 0.82}>
        {/* Stand */}
        <mesh position={[0, -0.58, 0]} castShadow>
          <boxGeometry args={[0.85, 0.28, 0.42]} />
          <meshStandardMaterial color={palette.deskColor} roughness={0.7} />
        </mesh>
        {/* Frame */}
        <mesh castShadow>
          <boxGeometry args={[1.15, 0.85, 0.1]} />
          <meshStandardMaterial color="#0F172A" roughness={0.4} />
        </mesh>
        {/* Glowing Display */}
        <mesh position={[0, 0, 0.055]}>
          <boxGeometry args={[1.02, 0.72, 0.01]} />
          <meshStandardMaterial
            color={palette.accentPrimary}
            emissive={palette.accentPrimary}
            emissiveIntensity={0.45}
          />
        </mesh>
        {/* Mini UI Bars inside display */}
        <mesh position={[-0.22, 0.12, 0.065]}>
          <boxGeometry args={[0.42, 0.14, 0.01]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[-0.1, -0.1, 0.065]}>
          <boxGeometry args={[0.66, 0.12, 0.01]} />
          <meshStandardMaterial color={palette.accentSecondary} />
        </mesh>
      </group>
    );
  }

  if (prop === 'bar-chart') {
    const h1 = 0.4 + 0.35 * easeOut;
    const h2 = 0.4 + 0.72 * easeOut;
    const h3 = 0.4 + 0.95 * easeOut;
    return (
      <group position={[0.72, 0.45, 0.15]} rotation={[0, -0.25, 0]} scale={0.82}>
        {/* Pedestal */}
        <mesh position={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[1.35, 0.16, 0.65]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
        </mesh>
        <mesh position={[-0.38, h1 / 2, 0]} castShadow>
          <boxGeometry args={[0.26, h1, 0.26]} />
          <meshStandardMaterial color={palette.accentSecondary} roughness={0.5} />
        </mesh>
        <mesh position={[0, h2 / 2, 0]} castShadow>
          <boxGeometry args={[0.26, h2, 0.26]} />
          <meshStandardMaterial color={palette.accentPrimary} roughness={0.5} />
        </mesh>
        <mesh position={[0.38, h3 / 2, 0]} castShadow>
          <boxGeometry args={[0.26, h3, 0.26]} />
          <meshStandardMaterial color="#10B981" roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (prop === 'atom') {
    return (
      <group position={[0.75, 1.4 + floatY, 0.1]} scale={easeOut * 0.85}>
        <mesh>
          <boxGeometry args={[0.26, 0.26, 0.26]} />
          <meshStandardMaterial
            color={palette.accentSecondary}
            emissive={palette.accentSecondary}
            emissiveIntensity={0.6}
          />
        </mesh>
        <group rotation={[t * 1.1, t * 0.8, 0]}>
          <mesh>
            <torusGeometry args={[0.52, 0.035, 8, 28]} />
            <meshStandardMaterial
              color={palette.accentPrimary}
              emissive={palette.accentPrimary}
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
        <group rotation={[-t * 0.9, t * 1.2, Math.PI / 3]}>
          <mesh>
            <torusGeometry args={[0.52, 0.035, 8, 28]} />
            <meshStandardMaterial
              color={palette.accentSecondary}
              emissive={palette.accentSecondary}
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
      </group>
    );
  }

  if (prop === 'chip-blueprint') {
    return (
      <group position={[0.75, 1.35 + floatY, 0.15]} rotation={[0.2, -0.35 + Math.sin(t) * 0.1, 0]} scale={easeOut * 0.85}>
        <mesh castShadow>
          <boxGeometry args={[0.78, 0.78, 0.12]} />
          <meshStandardMaterial color="#0F172A" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[0.42, 0.42, 0.04]} />
          <meshStandardMaterial
            color={palette.accentPrimary}
            emissive={palette.accentPrimary}
            emissiveIntensity={0.65}
          />
        </mesh>
        {[-0.25, 0, 0.25].map((offset, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[offset, 0.45, 0]}>
              <boxGeometry args={[0.08, 0.14, 0.06]} />
              <meshStandardMaterial color={palette.accentSecondary} />
            </mesh>
            <mesh position={[offset, -0.45, 0]}>
              <boxGeometry args={[0.08, 0.14, 0.06]} />
              <meshStandardMaterial color={palette.accentSecondary} />
            </mesh>
          </React.Fragment>
        ))}
      </group>
    );
  }

  if (prop === 'lantern') {
    return (
      <group position={[0.75, 1.28 + floatY, 0.1]} scale={easeOut * 0.85}>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.38, 0.1, 0.38]} />
          <meshStandardMaterial color="#78350F" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.3, 0.48, 0.3]} />
          <meshStandardMaterial
            color="#FDE68A"
            emissive="#F59E0B"
            emissiveIntensity={0.85}
          />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <boxGeometry args={[0.38, 0.1, 0.38]} />
          <meshStandardMaterial color="#78350F" />
        </mesh>
      </group>
    );
  }

  if (prop === 'capsule-icons') {
    return (
      <group position={[0.75, 1.35 + floatY, 0.12]} rotation={[0.15, t * 0.6, 0.2]} scale={easeOut * 0.85}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.42, 0.36, 0.42]} />
          <meshStandardMaterial color={palette.accentPrimary} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <boxGeometry args={[0.42, 0.36, 0.42]} />
          <meshStandardMaterial color={palette.accentSecondary} roughness={0.35} />
        </mesh>
      </group>
    );
  }

  // Fallback book/tablet stack
  return (
    <group position={[0.98, 0.95 + floatY * 0.4, 0.25]} scale={easeOut}>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.56, 0.14, 0.42]} />
        <meshStandardMaterial color={palette.accentPrimary} />
      </mesh>
      <mesh position={[0.04, 0.14, 0]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.52, 0.12, 0.38]} />
        <meshStandardMaterial color={palette.accentSecondary} />
      </mesh>
    </group>
  );
};
