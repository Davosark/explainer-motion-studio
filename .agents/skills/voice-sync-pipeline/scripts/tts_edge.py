#!/usr/bin/env python3
"""
Generate expressive Indonesian AI Voice Over using Edge TTS (free, no API key),
splitting scenes into expressive phrases with dynamic rate/pitch modulation based on
scene expression (amazed, happy, thinking, serious) and punctuation (!, ?, —, ...),
capturing exact WordBoundary timestamps for captions.json, and auto-syncing scene timings.
"""

import argparse
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path


def ensure_ffmpeg_in_path() -> None:
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        return
    repo_root = Path(__file__).resolve().parents[4]
    remotion_dir = repo_root / "node_modules" / "@remotion"
    if remotion_dir.exists():
        for comp in sorted(remotion_dir.glob("compositor-*")):
            if (comp / "ffmpeg.exe").exists() or (comp / "ffmpeg").exists():
                os.environ["PATH"] = str(comp) + os.pathsep + os.environ.get("PATH", "")
                if shutil.which("ffmpeg") and shutil.which("ffprobe"):
                    return
    local_app = os.environ.get("LOCALAPPDATA")
    if local_app:
        winget_pkg = Path(local_app) / "Microsoft" / "WinGet" / "Packages"
        if winget_pkg.exists():
            for ff in winget_pkg.glob("Gyan.FFmpeg*/*/bin"):
                if (ff / "ffmpeg.exe").exists():
                    os.environ["PATH"] = str(ff) + os.pathsep + os.environ.get("PATH", "")
                    return


ensure_ffmpeg_in_path()

try:
    import edge_tts
except ImportError:
    print("ERROR: edge-tts is not installed. Run: pip install edge-tts", file=sys.stderr)
    sys.exit(1)


def parse_percent(val: str) -> int:
    m = re.search(r"([+-]?\d+)", val or "0")
    return int(m.group(1)) if m else 0


def fmt_percent(num: int) -> str:
    return f"{num:+d}%"


def parse_hz(val: str) -> int:
    m = re.search(r"([+-]?\d+)", val or "0")
    return int(m.group(1)) if m else 0


def fmt_hz(num: int) -> str:
    return f"{num:+d}Hz"


def get_audio_duration_sec(audio_path: Path) -> float:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())


def proportional_word_timings(text: str, start_offset: float, duration: float) -> list[dict]:
    words = [w for w in text.strip().split() if w]
    if not words:
        return []
    weights = [max(1, len(w)) for w in words]
    total_weight = sum(weights)
    cursor = start_offset
    out = []
    for w, wt in zip(words, weights):
        w_dur = duration * (wt / total_weight)
        out.append({
            "word": w,
            "start": round(cursor, 3),
            "end": round(cursor + max(0.06, w_dur - 0.02), 3),
        })
        cursor += w_dur
    return out


def split_expressive_phrases(text: str) -> list[tuple[str, float]]:
    """
    Split narration into natural spoken phrases at sentence/clause boundaries,
    returning [(phrase_text, pause_after_sec), ...].
    """
    raw = text.strip()
    # Split on sentence enders or em-dash / ellipsis while keeping punctuation
    parts = re.split(r"(?<=[.!?])\s+|(?<=—)\s+|\.\.\.\s*", raw)
    phrases: list[tuple[str, float]] = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if p.endswith("!") or p.endswith("?"):
            phrases.append((p, 0.14))
        elif p.endswith("."):
            phrases.append((p, 0.12))
        else:
            phrases.append((p, 0.09))
    return phrases if phrases else [(raw, 0.12)]


def compute_phrase_prosody(
    phrase: str,
    expression: str,
    base_rate: int,
    base_pitch: int,
) -> tuple[str, str]:
    """Modulate rate and pitch dynamically per scene expression and phrase punctuation."""
    rate_delta = 0
    pitch_delta = 0

    if expression == "amazed":
        rate_delta += 5
        pitch_delta += 5
    elif expression == "happy":
        rate_delta += 3
        pitch_delta += 4
    elif expression == "thinking":
        rate_delta -= 4
        pitch_delta -= 2
    elif expression == "serious":
        rate_delta -= 2
        pitch_delta -= 3

    if phrase.endswith("!"):
        rate_delta += 4
        pitch_delta += 4
    elif phrase.endswith("?"):
        rate_delta += 2
        pitch_delta += 5
    elif "..." in phrase or "—" in phrase:
        rate_delta -= 3
        pitch_delta -= 1

    final_rate = max(-25, min(35, base_rate + rate_delta))
    final_pitch = max(-15, min(20, base_pitch + pitch_delta))
    return fmt_percent(final_rate), fmt_hz(final_pitch)


async def synth_phrase(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    out_mp3: Path,
) -> tuple[list[dict], float]:
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        pitch=pitch,
        boundary="WordBoundary",
    )
    word_events: list[dict] = []
    with open(out_mp3, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_sec = chunk["offset"] / 10_000_000.0
                dur_sec = chunk["duration"] / 10_000_000.0
                word_events.append({
                    "word": chunk["text"],
                    "start": round(start_sec, 3),
                    "end": round(start_sec + dur_sec, 3),
                })

    # Trim dead leading/trailing silence from Edge TTS chunk so pacing stays snappy
    trimmed_mp3 = out_mp3.with_name(out_mp3.stem + "_trim.mp3")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(out_mp3),
            "-af",
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-45dB",
            str(trimmed_mp3),
        ],
        check=True,
        capture_output=True,
    )
    raw_dur = get_audio_duration_sec(out_mp3)
    trim_dur = get_audio_duration_sec(trimmed_mp3)
    trim_shift = max(0.0, raw_dur - trim_dur)
    trimmed_mp3.replace(out_mp3)

    if not word_events:
        word_events = proportional_word_timings(text, 0.0, trim_dur)
    else:
        for ev in word_events:
            ev["start"] = round(max(0.0, ev["start"] - trim_shift), 3)
            ev["end"] = round(max(ev["start"] + 0.05, ev["end"] - trim_shift), 3)

    return word_events, trim_dur


def concat_segments_with_pauses(
    segments: list[tuple[Path, float]],
    final_mp3: Path,
) -> None:
    tmp_dir = final_mp3.parent / "_tmp_tts"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    concat_list = tmp_dir / "concat.txt"
    lines: list[str] = []

    for idx, (seg_path, pause_after) in enumerate(segments):
        safe_sf = str(seg_path.resolve()).replace("\\", "/")
        lines.append(f"file '{safe_sf}'")
        if idx < len(segments) - 1 and pause_after > 0.02:
            sil_path = tmp_dir / f"sil_{idx:03d}.mp3"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-f",
                    "lavfi",
                    "-i",
                    "anullsrc=r=24000:cl=mono",
                    "-t",
                    f"{pause_after:.3f}",
                    "-q:a",
                    "4",
                    str(sil_path),
                ],
                check=True,
                capture_output=True,
            )
            safe_sil = str(sil_path.resolve()).replace("\\", "/")
            lines.append(f"file '{safe_sil}'")

    concat_list.write_text("\n".join(lines), encoding="utf-8")
    raw_merged = tmp_dir / "merged_raw.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(raw_merged)],
        check=True,
        capture_output=True,
    )
    # Warm broadcast EQ + loudness normalization
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_merged),
            "-af",
            "highpass=f=85,equalizer=f=3200:t=q:w=1.4:g=2.5,loudnorm=I=-15:TP=-1.5:LRA=9",
            "-ar",
            "44100",
            "-b:a",
            "192k",
            str(final_mp3),
        ],
        check=True,
        capture_output=True,
    )


async def run_pipeline(
    episode_dir: Path,
    voice_override: str | None,
    rate_override: str | None,
    pitch_override: str | None,
    pause_sec: float,
) -> None:
    storyboard_path = episode_dir / "storyboard.json"
    if not storyboard_path.exists():
        raise FileNotFoundError(f"Storyboard not found: {storyboard_path}")

    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))
    account_id = storyboard["accountId"]
    repo_root = episode_dir.parent.parent
    account_path = repo_root / "accounts" / account_id / "account.json"
    account = json.loads(account_path.read_text(encoding="utf-8"))

    voice = voice_override or account["voice"].get("voiceId", "id-ID-ArdiNeural")
    base_rate = parse_percent(rate_override or account["voice"].get("rate", "+6%"))
    base_pitch = parse_hz(pitch_override or account["voice"].get("pitch", "+1Hz"))

    voice_dir = episode_dir / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = voice_dir / "_tmp_tts"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    scenes = storyboard.get("scenes", [])
    if not scenes:
        raise ValueError("Storyboard has no scenes.")

    segments: list[tuple[Path, float]] = []
    all_captions: list[dict] = []
    cursor_sec = 0.0

    for s_idx, scene in enumerate(scenes):
        narration = (scene.get("narrationSpoken") or scene["narration"]).strip()
        expression = scene.get("expression", "neutral")
        phrases = split_expressive_phrases(narration)

        scene_start = cursor_sec
        for p_idx, (phrase_text, intra_pause) in enumerate(phrases):
            p_rate, p_pitch = compute_phrase_prosody(phrase_text, expression, base_rate, base_pitch)
            seg_mp3 = tmp_dir / f"s{s_idx+1:02d}_p{p_idx+1:02d}.mp3"
            events, dur = await synth_phrase(phrase_text, voice, p_rate, p_pitch, seg_mp3)

            for ev in events:
                all_captions.append({
                    "word": ev["word"],
                    "start": round(cursor_sec + ev["start"], 3),
                    "end": round(cursor_sec + ev["end"], 3),
                })

            is_last_phrase_of_scene = p_idx == len(phrases) - 1
            is_last_scene = s_idx == len(scenes) - 1
            gap = (
                0.35
                if (is_last_phrase_of_scene and is_last_scene)
                else (pause_sec if is_last_phrase_of_scene else intra_pause)
            )
            segments.append((seg_mp3, gap))
            cursor_sec += dur + gap

        scene["startSec"] = round(scene_start, 3)
        scene["endSec"] = round(cursor_sec, 3)

    final_vo = voice_dir / "vo.mp3"
    concat_segments_with_pauses(segments, final_vo)
    actual_dur = get_audio_duration_sec(final_vo)
    if scenes:
        scenes[-1]["endSec"] = round(max(scenes[-1]["endSec"], actual_dur + 0.25), 3)

    captions_path = voice_dir / "captions.json"
    captions_path.write_text(json.dumps(all_captions, indent=2, ensure_ascii=False), encoding="utf-8")
    storyboard_path.write_text(json.dumps(storyboard, indent=2, ensure_ascii=False), encoding="utf-8")

    meta = {
        "mode": "ai-edge-tts-expressive",
        "voiceId": voice,
        "baseRate": fmt_percent(base_rate),
        "basePitch": fmt_hz(base_pitch),
        "durationSec": round(actual_dur, 3),
        "wordCount": len(all_captions),
        "audioFile": "voice/vo.mp3",
    }
    (voice_dir / "voice_meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(meta, indent=2, ensure_ascii=False))


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate expressive Edge TTS Voice Over & Sync Captions")
    parser.add_argument("--episode", required=True, help="Path to episode directory, e.g. episodes/ep-001")
    parser.add_argument("--voice", default=None, help="Override Edge TTS voice ID")
    parser.add_argument("--rate", default=None, help="Override base speaking rate, e.g. +6%")
    parser.add_argument("--pitch", default=None, help="Override base pitch, e.g. +2Hz")
    parser.add_argument("--pause", type=float, default=0.18, help="Pause seconds between scenes")
    args = parser.parse_args()

    asyncio.run(
        run_pipeline(
            Path(args.episode).resolve(),
            args.voice,
            args.rate,
            args.pitch,
            args.pause,
        )
    )


if __name__ == "__main__":
    main()
