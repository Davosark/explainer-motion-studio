#!/usr/bin/env python3
"""
Generate clean, royalty-free studio SFX and subtle ambient BGM loops into public/sfx/
using pure Python standard library (wave, math, struct, random) + optional FFmpeg smoothing.
"""

import math
import random
import struct
import wave
from pathlib import Path

SR = 44100


def write_wav(path: Path, samples: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))


def gen_pop(path: Path) -> None:
    """Crisp soft bubble/marimba pop (130ms)"""
    dur = 0.14
    n = int(SR * dur)
    samples = []
    for i in range(n):
        t = i / SR
        # Pitch sweep upward quickly then settle
        freq = 360.0 + 480.0 * math.exp(-t * 45.0)
        env = math.sin(min(1.0, t / 0.008) * math.pi / 2.0) * math.exp(-t * 28.0)
        val = (0.75 * math.sin(2 * math.pi * freq * t) + 0.25 * math.sin(2 * math.pi * freq * 2.0 * t)) * env * 0.65
        samples.append(val)
    write_wav(path, samples)


def gen_ding(path: Path) -> None:
    """Warm pleasant two-harmonic chime/highlight ding (450ms)"""
    dur = 0.45
    n = int(SR * dur)
    samples = []
    for i in range(n):
        t = i / SR
        env1 = math.sin(min(1.0, t / 0.006) * math.pi / 2.0) * math.exp(-t * 9.5)
        env2 = math.sin(min(1.0, t / 0.006) * math.pi / 2.0) * math.exp(-t * 14.0)
        # C6 + G6 soft bell
        s1 = math.sin(2 * math.pi * 1046.5 * t) * env1
        s2 = math.sin(2 * math.pi * 1567.98 * t) * env2 * 0.45
        samples.append((s1 + s2) * 0.42)
    write_wav(path, samples)


def gen_whoosh(path: Path) -> None:
    """Smooth filtered air whoosh for scene transitions (260ms)"""
    dur = 0.26
    n = int(SR * dur)
    rng = random.Random(42)
    samples = []
    lp = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SR
        progress = t / dur
        env = math.sin(math.pi * progress) ** 1.6
        # Sweep low-pass alpha from muffled to airy and back
        alpha = 0.03 + 0.22 * math.sin(math.pi * progress)
        noise = rng.uniform(-1.0, 1.0)
        lp = lp + alpha * (noise - lp)
        lp2 = lp2 + alpha * (lp - lp2)
        # Subtle sub body
        body = math.sin(2 * math.pi * (110 + 90 * progress) * t) * 0.12
        samples.append((lp2 * 1.4 + body) * env * 0.55)
    write_wav(path, samples)


def gen_bgm_loop(path: Path, chords: list[list[float]], bpm: int, brightness: float) -> None:
    """Generate a seamless 8-bar soft lo-fi/marimba ambient chord + pluck loop."""
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4
    total_dur = bar_sec * len(chords)
    n = int(SR * total_dur)
    samples = [0.0] * n

    for bar_idx, chord in enumerate(chords):
        bar_start = bar_idx * bar_sec
        # Soft warm pad across the bar
        s_idx = int(bar_start * SR)
        e_idx = min(n, int((bar_start + bar_sec) * SR))
        for i in range(s_idx, e_idx):
            t_bar = (i - s_idx) / SR
            env_pad = math.sin(min(1.0, t_bar / 0.25) * math.pi / 2) * math.sin(
                min(1.0, (bar_sec - t_bar) / 0.25) * math.pi / 2
            )
            pad = 0.0
            for f in chord:
                pad += math.sin(2 * math.pi * f * (i / SR))
                pad += brightness * 0.25 * math.sin(2 * math.pi * (f * 2.0) * (i / SR))
            samples[i] += (pad / max(1, len(chord))) * env_pad * 0.22

        # Gentle rhythmic marimba arpeggio plucks on quarter/eighth beats
        steps = 8
        step_dur = bar_sec / steps
        for step in range(steps):
            note_f = chord[step % len(chord)] * (2.0 if step % 2 == 1 else 1.0)
            p_start = int((bar_start + step * step_dur) * SR)
            p_len = int(0.32 * SR)
            for j in range(p_len):
                idx = p_start + j
                if idx >= n:
                    break
                tj = j / SR
                p_env = math.sin(min(1.0, tj / 0.008) * math.pi / 2) * math.exp(-tj * 11.0)
                pluck = math.sin(2 * math.pi * note_f * tj) + brightness * 0.3 * math.sin(2 * math.pi * note_f * 2 * tj)
                samples[idx] += pluck * p_env * 0.16

    # Smooth loop boundary crossfade (30ms)
    fade_n = int(0.03 * SR)
    for k in range(fade_n):
        ratio = k / fade_n
        samples[k] *= ratio
        samples[n - 1 - k] *= ratio

    write_wav(path, samples)


def main() -> None:
    root = Path(__file__).resolve().parents[4]
    sfx_dir = root / "public" / "sfx"
    sfx_dir.mkdir(parents=True, exist_ok=True)

    gen_pop(sfx_dir / "pop.wav")
    gen_ding(sfx_dir / "ding.wav")
    gen_whoosh(sfx_dir / "whoosh.wav")

    # 5 tailored subtle ambient BGM beds per theme preset
    gen_bgm_loop(
        sfx_dir / "bgm-warm-studio.wav",
        chords=[[261.63, 329.63, 392.00], [220.00, 261.63, 329.63], [174.61, 220.00, 261.63], [196.00, 246.94, 293.66]],
        bpm=92,
        brightness=0.35,
    )
    gen_bgm_loop(
        sfx_dir / "bgm-cosmic-lab.wav",
        chords=[[220.00, 261.63, 329.63], [196.00, 246.94, 293.66], [174.61, 220.00, 261.63], [164.81, 246.94, 329.63]],
        bpm=84,
        brightness=0.55,
    )
    gen_bgm_loop(
        sfx_dir / "bgm-cyber-workshop.wav",
        chords=[[246.94, 293.66, 369.99], [220.00, 277.18, 329.63], [196.00, 246.94, 293.66], [220.00, 277.18, 329.63]],
        bpm=102,
        brightness=0.65,
    )
    gen_bgm_loop(
        sfx_dir / "bgm-storybook-library.wav",
        chords=[[261.63, 329.63, 392.00], [293.66, 349.23, 440.00], [220.00, 261.63, 329.63], [196.00, 246.94, 392.00]],
        bpm=78,
        brightness=0.25,
    )
    gen_bgm_loop(
        sfx_dir / "bgm-pop-minimal.wav",
        chords=[[293.66, 369.99, 440.00], [246.94, 293.66, 369.99], [196.00, 246.94, 293.66], [220.00, 277.18, 329.63]],
        bpm=108,
        brightness=0.6,
    )
    print(f"Generated SFX and BGM pack in {sfx_dir}")


if __name__ == "__main__":
    main()
