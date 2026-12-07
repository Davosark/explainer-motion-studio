#!/usr/bin/env python3
"""
Generate Indonesian AI Voice Over using Edge TTS (free, no API key required),
capture exact WordBoundary timestamps for karaoke captions, concatenate scene
audios with clean pauses, and auto-sync storyboard scene timings.
"""

import argparse
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

try:
    import edge_tts
except ImportError:
    print("ERROR: edge-tts is not installed. Run: pip install edge-tts", file=sys.stderr)
    sys.exit(1)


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


async def synth_scene(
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

    duration = get_audio_duration_sec(out_mp3)
    if not word_events:
        word_events = proportional_word_timings(text, 0.0, duration)
    return word_events, duration


def concat_with_pauses(scene_files: list[Path], final_mp3: Path, pause_sec: float) -> None:
    if len(scene_files) == 1:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(scene_files[0]), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", str(final_mp3)],
            check=True,
            capture_output=True,
        )
        return

    tmp_dir = final_mp3.parent / "_tmp_tts"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    silence_mp3 = tmp_dir / "silence.mp3"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=r=24000:cl=mono",
            "-t",
            str(pause_sec),
            "-q:a",
            "4",
            str(silence_mp3),
        ],
        check=True,
        capture_output=True,
    )

    concat_list = tmp_dir / "concat.txt"
    lines = []
    for idx, sf in enumerate(scene_files):
        safe_sf = str(sf.resolve()).replace("\\", "/")
        lines.append(f"file '{safe_sf}'")
        if idx < len(scene_files) - 1:
            safe_sil = str(silence_mp3.resolve()).replace("\\", "/")
            lines.append(f"file '{safe_sil}'")
    concat_list.write_text("\n".join(lines), encoding="utf-8")

    raw_merged = tmp_dir / "merged_raw.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(raw_merged)],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_merged), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", str(final_mp3)],
        check=True,
        capture_output=True,
    )


async def run_pipeline(episode_dir: Path, voice_override: str | None, rate_override: str | None, pitch_override: str | None, pause_sec: float) -> None:
    storyboard_path = episode_dir / "storyboard.json"
    if not storyboard_path.exists():
        raise FileNotFoundError(f"Storyboard not found: {storyboard_path}")

    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))
    account_id = storyboard["accountId"]
    repo_root = episode_dir.parent.parent
    account_path = repo_root / "accounts" / account_id / "account.json"
    account = json.loads(account_path.read_text(encoding="utf-8"))

    voice = voice_override or account["voice"].get("voiceId", "id-ID-ArdiNeural")
    rate = rate_override or account["voice"].get("rate", "+5%")
    pitch = pitch_override or account["voice"].get("pitch", "+0Hz")

    voice_dir = episode_dir / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = voice_dir / "_tmp_tts"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    scenes = storyboard.get("scenes", [])
    if not scenes:
        raise ValueError("Storyboard has no scenes.")

    scene_files: list[Path] = []
    all_captions: list[dict] = []
    cursor_sec = 0.0

    for idx, scene in enumerate(scenes):
        narration = scene["narration"].strip()
        scene_mp3 = tmp_dir / f"scene_{idx+1:02d}.mp3"
        events, dur = await synth_scene(narration, voice, rate, pitch, scene_mp3)
        scene_files.append(scene_mp3)

        # Shift captions by current timeline cursor
        for ev in events:
            all_captions.append({
                "word": ev["word"],
                "start": round(cursor_sec + ev["start"], 3),
                "end": round(cursor_sec + ev["end"], 3),
            })

        scene["startSec"] = round(cursor_sec, 3)
        end_cursor = cursor_sec + dur + (pause_sec if idx < len(scenes) - 1 else 0.45)
        scene["endSec"] = round(end_cursor, 3)
        cursor_sec = end_cursor

    final_vo = voice_dir / "vo.mp3"
    concat_with_pauses(scene_files, final_vo, pause_sec)

    captions_path = voice_dir / "captions.json"
    captions_path.write_text(json.dumps(all_captions, indent=2, ensure_ascii=False), encoding="utf-8")

    # Update storyboard with exact synced durations
    storyboard_path.write_text(json.dumps(storyboard, indent=2, ensure_ascii=False), encoding="utf-8")

    meta = {
        "mode": "ai-edge-tts",
        "voiceId": voice,
        "rate": rate,
        "pitch": pitch,
        "durationSec": round(cursor_sec, 3),
        "wordCount": len(all_captions),
        "audioFile": "voice/vo.mp3",
    }
    (voice_dir / "voice_meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(meta, indent=2, ensure_ascii=False))


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Edge TTS Voice Over & Sync Captions")
    parser.add_argument("--episode", required=True, help="Path to episode directory, e.g. episodes/ep-001")
    parser.add_argument("--voice", default=None, help="Override Edge TTS voice ID")
    parser.add_argument("--rate", default=None, help="Override speaking rate, e.g. +6%")
    parser.add_argument("--pitch", default=None, help="Override pitch, e.g. +2Hz")
    parser.add_argument("--pause", type=float, default=0.28, help="Pause seconds between scenes")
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
