import type { CaptionWord, StoryboardScene } from '../types/schema';

/**
 * Returns true if the character should show an open/talking mouth at the given time.
 * Uses deterministic syllable-like modulation inside active caption word windows
 * so lip movement looks lively and synced even without raw PCM decoding.
 */
export function getTalkingIntensity(timeSec: number, captions: CaptionWord[]): number {
  const active = captions.find((c) => timeSec >= c.start - 0.03 && timeSec <= c.end + 0.03);
  if (!active) {
    return 0;
  }
  const duration = Math.max(0.08, active.end - active.start);
  const localT = (timeSec - active.start) / duration;
  // Multi-harmonic mouth pulse inside each word
  const pulse =
    0.55 +
    0.45 * Math.abs(Math.sin(localT * Math.PI * Math.max(1.5, active.word.length * 0.45)));
  return Math.min(1, Math.max(0.2, pulse));
}

export function getActiveScene(
  timeSec: number,
  scenes: StoryboardScene[]
): { scene: StoryboardScene; index: number; sceneLocalSec: number } {
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (timeSec >= s.startSec && timeSec < s.endSec) {
      return { scene: s, index: i, sceneLocalSec: timeSec - s.startSec };
    }
  }
  const lastIdx = Math.max(0, scenes.length - 1);
  const last = scenes[lastIdx];
  return {
    scene: last,
    index: lastIdx,
    sceneLocalSec: Math.max(0, timeSec - (last?.startSec ?? 0)),
  };
}

/**
 * Natural blinking curve: returns eyelid openness 1 (open) -> 0 (closed)
 */
export function getBlinkOpenness(frame: number, fps: number): number {
  const cycleFrames = Math.round(fps * 3.4);
  const mod = frame % cycleFrames;
  const blinkLen = Math.max(4, Math.round(fps * 0.14));
  if (mod < blinkLen) {
    const half = blinkLen / 2;
    return Math.abs(mod - half) / half;
  }
  return 1;
}
