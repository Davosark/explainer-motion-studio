import { interpolate, spring } from 'remotion';

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export function popSpring(frame: number, fps: number, delayFrames = 0): number {
  return spring({
    frame: frame - delayFrames,
    fps,
    config: {
      damping: 14,
      stiffness: 170,
      mass: 0.75,
    },
  });
}

export function smoothEntrance(
  frame: number,
  startFrame: number,
  durationFrames = 14
): number {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}
