#!/usr/bin/env python3
"""
Process a manually uploaded Voice Over audio file (.mp3/.wav/.m4a) OR a directory
of per-scene clips (scene_01.mp3, scene_02.mp3, ...), normalize loudness via FFmpeg,
generate word-level captions.json aligned to the approved storyboard script, and
auto-update storyboard scene startSec/endSec.

Uses faster-whisper if installed for word-level ASR timestamps mapped cleanly
to the exact approved Indonesian script words; otherwise falls back to FFmpeg
silence-detection + syllable-weighted alignment so it always works offline!
"""

import argparse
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


def detect_speech_intervals(
    audio_path: Path,
    total_dur: float,
    noise_db: str = "-32dB",
    min_silence_dur: str = "0.16",
) -> list[tuple[float, float]]:
    res = subprocess.run(
        [
            "ffmpeg",
            "-i",
            str(audio_path),
            "-af",
            f"silencedetect=noise={noise_db}:d={min_silence_dur}",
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
        if s_start - cursor > 0.05:
            speech.append((cursor, s_start))
        cursor = max(cursor, s_end)
    if total_dur - cursor > 0.05:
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


def align_clip_to_words(clip_path: Path, words: list[str]) -> tuple[list[dict], float, str]:
    dur = get_duration(clip_path)
    whisper_words = try_whisper_word_timestamps(clip_path)
    if whisper_words and len(whisper_words) >= max(3, int(len(words) * 0.5)):
        captions = []
        n_script = len(words)
        n_asr = len(whisper_words)
        for i, word in enumerate(words):
            asr_idx = min(n_asr - 1, int(round(i * (n_asr - 1) / max(1, n_script - 1))))
            t_start = whisper_words[asr_idx]["start"]
            t_end = whisper_words[asr_idx]["end"]
            captions.append({
                "word": word,
                "start": round(t_start, 3),
                "end": round(max(t_start + 0.06, t_end), 3),
            })
        return captions, dur, "faster-whisper+script-map"

    intervals = detect_speech_intervals(clip_path, dur)
    return align_words_to_intervals(words, intervals), dur, "ffmpeg-silencedetect+proportional"


def process_scene_clips(
    episode_dir: Path,
    clips_dir: Path,
    pause_sec: float,
    mode_label: str,
) -> None:
    storyboard_path = episode_dir / "storyboard.json"
    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))
    scenes = storyboard.get("scenes", [])

    clip_files = sorted(
        [p for p in clips_dir.iterdir() if p.is_file() and p.suffix.lower() in {".mp3", ".wav", ".m4a", ".ogg"}]
    )
    if len(clip_files) != len(scenes):
        raise ValueError(
            f"Expected {len(scenes)} scene audio clips in {clips_dir}, found {len(clip_files)}."
        )

    voice_dir = episode_dir / "voice"
    tmp_dir = voice_dir / "_tmp_manual"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    trimmed_clips: list[Path] = []
    all_captions: list[dict] = []
    cursor_sec = 0.0
    alignment_method = "ffmpeg-silencedetect+proportional"

    for idx, (scene, src_clip) in enumerate(zip(scenes, clip_files)):
        clean_clip = tmp_dir / f"clean_scene_{idx+1:02d}.mp3"
        raw_dur = get_duration(src_clip)
        speech_bounds = detect_speech_intervals(
            src_clip, raw_dur, noise_db="-40dB", min_silence_dur="0.06"
        )
        trim_start = max(0.0, speech_bounds[0][0] - 0.03)
        trim_end = min(raw_dur, speech_bounds[-1][1] + 0.06)
        if trim_end <= trim_start + 0.08:
            trim_start, trim_end = 0.0, raw_dur

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-ss",
                f"{trim_start:.3f}",
                "-to",
                f"{trim_end:.3f}",
                "-i",
                str(src_clip),
                "-af",
                "loudnorm=I=-15:TP=-1.5:LRA=9",
                "-ar",
                "44100",
                "-ac",
                "1",
                "-b:a",
                "192k",
                str(clean_clip),
            ],
            check=True,
            capture_output=True,
        )
        trimmed_clips.append(clean_clip)

        words = [w for w in scene["narration"].strip().split() if w]
        scene_caps, clip_dur, alignment_method = align_clip_to_words(clean_clip, words)

        for cap in scene_caps:
            all_captions.append({
                "word": cap["word"],
                "start": round(cursor_sec + cap["start"], 3),
                "end": round(cursor_sec + cap["end"], 3),
            })

        gap = pause_sec if idx < len(scenes) - 1 else 0.35
        scene["startSec"] = round(cursor_sec, 3)
        scene["endSec"] = round(cursor_sec + clip_dur + gap, 3)
        cursor_sec = scene["endSec"]

    # Concatenate cleaned scene clips with crisp pause
    sil_mp3 = tmp_dir / "pause.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{pause_sec:.3f}", "-q:a", "4", str(sil_mp3)],
        check=True,
        capture_output=True,
    )
    concat_txt = tmp_dir / "concat.txt"
    lines = []
    for idx, cf in enumerate(trimmed_clips):
        lines.append(f"file '{str(cf.resolve()).replace(chr(92), '/')}'")
        if idx < len(trimmed_clips) - 1:
            lines.append(f"file '{str(sil_mp3.resolve()).replace(chr(92), '/')}'")
    concat_txt.write_text("\n".join(lines), encoding="utf-8")

    final_vo = voice_dir / "vo.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-ar", "44100", "-ac", "1", "-b:a", "192k", str(final_vo)],
        check=True,
        capture_output=True,
    )

    total_dur = get_duration(final_vo)
    if scenes:
        scenes[-1]["endSec"] = round(max(scenes[-1]["endSec"], total_dur + 0.25), 3)

    (voice_dir / "captions.json").write_text(
        json.dumps(all_captions, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    storyboard_path.write_text(
        json.dumps(storyboard, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    meta = {
        "mode": mode_label,
        "alignmentMethod": f"per-scene-clips+{alignment_method}",
        "clipCount": len(trimmed_clips),
        "durationSec": round(total_dur, 3),
        "wordCount": len(all_captions),
        "audioFile": "voice/vo.mp3",
    }
    (voice_dir / "voice_meta.json").write_text(
        json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(json.dumps(meta, indent=2, ensure_ascii=False))


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync manual Voice Over with storyboard")
    parser.add_argument("--episode", required=True, help="Episode directory")
    parser.add_argument("--input", default=None, help="Path to single manual audio file (.mp3/.wav/.m4a)")
    parser.add_argument("--scene-clips", default=None, help="Directory with scene_01..scene_N audio clips")
    parser.add_argument("--pause", type=float, default=0.18, help="Pause seconds between scene clips")
    parser.add_argument("--mode", default="manual-upload", help="Voice mode label for metadata")
    args = parser.parse_args()

    episode_dir = Path(args.episode).resolve()
    if args.scene_clips:
        process_scene_clips(episode_dir, Path(args.scene_clips).resolve(), args.pause, args.mode)
        return

    if not args.input:
        raise ValueError("Provide either --input <audio_file> or --scene-clips <folder>")

    input_audio = Path(args.input).resolve()
    if not input_audio.exists():
        raise FileNotFoundError(f"Input audio not found: {input_audio}")

    storyboard_path = episode_dir / "storyboard.json"
    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))

    voice_dir = episode_dir / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    final_vo = voice_dir / "vo.mp3"

    raw_input_dur = get_duration(input_audio)
    in_bounds = detect_speech_intervals(
        input_audio, raw_input_dur, noise_db="-40dB", min_silence_dur="0.06"
    )
    in_trim_start = max(0.0, in_bounds[0][0] - 0.04)

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            f"{in_trim_start:.3f}",
            "-i",
            str(input_audio),
            "-af",
            "loudnorm=I=-15:TP=-1.5:LRA=9",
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

    captions, _, alignment_method = align_clip_to_words(final_vo, all_script_words)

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
