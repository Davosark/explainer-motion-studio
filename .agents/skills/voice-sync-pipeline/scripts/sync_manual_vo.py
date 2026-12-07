#!/usr/bin/env python3
"""
Process a manually uploaded Voice Over audio file (.mp3/.wav/.m4a), normalize
loudness via FFmpeg, generate word-level captions.json aligned to the approved
storyboard script, and auto-update storyboard scene startSec/endSec.

Uses faster-whisper if installed for word-level ASR timestamps mapped cleanly
to the exact approved Indonesian script words; otherwise falls back to FFmpeg
silence-detection + syllable-weighted alignment so it always works offline!
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def get_duration(audio_path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def detect_speech_intervals(audio_path: Path, total_dur: float) -> list[tuple[float, float]]:
    res = subprocess.run(
        [
            "ffmpeg",
            "-i",
            str(audio_path),
            "-af",
            "silencedetect=noise=-32dB:d=0.18",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
    )
    silences: list[tuple[float, float]] = []
    cur_start = None
    for line in res.stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        m_end = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m_start:
            cur_start = float(m_start.group(1))
        elif m_end and cur_start is not None:
            silences.append((cur_start, float(m_end.group(1))))
            cur_start = None

    speech: list[tuple[float, float]] = []
    cursor = 0.0
    for s_start, s_end in silences:
        if s_start - cursor > 0.06:
            speech.append((cursor, s_start))
        cursor = max(cursor, s_end)
    if total_dur - cursor > 0.06:
        speech.append((cursor, total_dur))

    return speech if speech else [(0.0, total_dur)]


def try_whisper_word_timestamps(audio_path: Path) -> list[dict] | None:
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return None

    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(audio_path), language="id", word_timestamps=True)
    words = []
    for seg in segments:
        if seg.words:
            for w in seg.words:
                words.append({
                    "word": w.word.strip(),
                    "start": float(w.start),
                    "end": float(w.end),
                })
    return words if words else None


def align_words_to_intervals(words: list[str], intervals: list[tuple[float, float]]) -> list[dict]:
    if not words:
        return []
    total_speech_sec = sum(e - s for s, e in intervals)
    weights = [max(1, len(re.sub(r"[^\w]", "", w)) or 1) for w in words]
    total_weight = sum(weights)

    # Flatten active intervals into proportional word spans
    captions: list[dict] = []
    interval_idx = 0
    interval_pos = intervals[0][0]

    for w, wt in zip(words, weights):
        target_dur = total_speech_sec * (wt / total_weight)
        w_start = interval_pos
        remaining = target_dur

        while remaining > 1e-6 and interval_idx < len(intervals):
            seg_start, seg_end = intervals[interval_idx]
            avail = seg_end - interval_pos
            if avail >= remaining:
                interval_pos += remaining
                remaining = 0.0
            else:
                remaining -= avail
                interval_idx += 1
                if interval_idx < len(intervals):
                    interval_pos = intervals[interval_idx][0]

        w_end = interval_pos
        if w_end <= w_start:
            w_end = w_start + 0.08
        captions.append({
            "word": w,
            "start": round(w_start, 3),
            "end": round(max(w_start + 0.05, w_end - 0.015), 3),
        })
    return captions


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync manual Voice Over with storyboard")
    parser.add_argument("--episode", required=True, help="Episode directory")
    parser.add_argument("--input", required=True, help="Path to manual audio file (.mp3/.wav/.m4a)")
    parser.add_argument("--mode", default="manual-upload", help="Voice mode label for metadata")
    args = parser.parse_args()

    episode_dir = Path(args.episode).resolve()
    input_audio = Path(args.input).resolve()
    if not input_audio.exists():
        raise FileNotFoundError(f"Input audio not found: {input_audio}")

    storyboard_path = episode_dir / "storyboard.json"
    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))

    voice_dir = episode_dir / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    final_vo = voice_dir / "vo.mp3"

    # Trim silence at start/end and normalize loudness (-16 LUFS)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(input_audio),
            "-af",
            "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-40dB,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar",
            "44100",
            "-ac",
            "1",
            "-b:a",
            "192k",
            str(final_vo),
        ],
        check=True,
        capture_output=True,
    )

    total_dur = get_duration(final_vo)
    scenes = storyboard.get("scenes", [])
    scene_word_lists = [[w for w in s["narration"].strip().split() if w] for s in scenes]
    all_script_words = [w for wl in scene_word_lists for w in wl]

    whisper_words = try_whisper_word_timestamps(final_vo)
    if whisper_words and len(whisper_words) >= max(3, int(len(all_script_words) * 0.5)):
        # Map detected ASR timestamps smoothly onto exact approved script words
        captions = []
        n_script = len(all_script_words)
        n_asr = len(whisper_words)
        for i, word in enumerate(all_script_words):
            asr_idx = min(n_asr - 1, int(round(i * (n_asr - 1) / max(1, n_script - 1))))
            t_start = whisper_words[asr_idx]["start"]
            t_end = whisper_words[asr_idx]["end"]
            captions.append({
                "word": word,
                "start": round(t_start, 3),
                "end": round(max(t_start + 0.06, t_end), 3),
            })
        alignment_method = "faster-whisper+script-map"
    else:
        intervals = detect_speech_intervals(final_vo, total_dur)
        captions = align_words_to_intervals(all_script_words, intervals)
        alignment_method = "ffmpeg-silencedetect+proportional"

    # Recompute scene startSec / endSec from word slice boundaries
    word_cursor = 0
    for idx, (scene, wl) in enumerate(zip(scenes, scene_word_lists)):
        if not wl:
            continue
        first_word = captions[word_cursor]
        last_word = captions[min(len(captions) - 1, word_cursor + len(wl) - 1)]
        scene["startSec"] = 0.0 if idx == 0 else round(first_word["start"], 3)
        if idx < len(scenes) - 1:
            next_first = captions[min(len(captions) - 1, word_cursor + len(wl))]
            scene["endSec"] = round((last_word["end"] + next_first["start"]) / 2.0, 3)
        else:
            scene["endSec"] = round(max(total_dur + 0.35, last_word["end"] + 0.4), 3)
        word_cursor += len(wl)

    # Ensure monotonic continuity
    for idx in range(1, len(scenes)):
        scenes[idx]["startSec"] = scenes[idx - 1]["endSec"]

    (voice_dir / "captions.json").write_text(
        json.dumps(captions, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    storyboard_path.write_text(
        json.dumps(storyboard, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    meta = {
        "mode": args.mode,
        "alignmentMethod": alignment_method,
        "durationSec": round(total_dur, 3),
        "wordCount": len(captions),
        "audioFile": "voice/vo.mp3",
    }
    (voice_dir / "voice_meta.json").write_text(
        json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(json.dumps(meta, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
