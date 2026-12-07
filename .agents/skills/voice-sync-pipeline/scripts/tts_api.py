#!/usr/bin/env python3
"""
Expressive API-based Voice Over generator supporting MiniMax, Cartesia,
ElevenLabs, and OpenAI (gpt-4o-mini-tts). Automatically loads keys from .env if
present, synthesizes per scene with emotion matching storyboard expression,
merges with snappy pauses, and runs sync_manual_vo.py for exact caption alignment.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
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
                return


ensure_ffmpeg_in_path()


def load_dotenv(repo_root: Path) -> None:
    for env_name in ("API_KEY.env", ".env.local", ".env"):
        env_file = repo_root / env_name
        if not env_file.exists():
            continue
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def post_json(url: str, headers: dict, payload: dict) -> bytes:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return resp.read()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} from {url}: {body}") from e


def expression_to_instruction(expression: str) -> str:
    mapping = {
        "amazed": "Speak Indonesian naturally like an energetic creator, sounding genuinely surprised and emphatic.",
        "happy": "Speak Indonesian warmly, brightly, and conversationally with an inviting smile in your voice.",
        "thinking": "Speak Indonesian thoughtfully and inquisitively, as if inviting the viewer to pause and ponder.",
        "serious": "Speak Indonesian clearly, confidently, and punchily with firm emphasis on key numbers.",
        "neutral": "Speak Indonesian casually and naturally like a young storyteller talking to a friend.",
    }
    return mapping.get(expression, mapping["neutral"])


def expression_to_minimax_emotion(expression: str) -> str:
    return {
        "amazed": "surprised",
        "happy": "happy",
        "thinking": "neutral",
        "serious": "neutral",
        "neutral": "happy",
    }.get(expression, "happy")


def synth_elevenlabs(text: str, voice_id: str, out_path: Path) -> None:
    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError("Missing ELEVENLABS_API_KEY (set in environment, API_KEY.env, or .env).")
    resolved_voice = voice_id or "JBFqnCBsd6RMkjVDRZzb"
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{resolved_voice}"
    audio_bytes = post_json(
        url,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        payload={
            "text": text,
            "model_id": "eleven_v4",
            "language_code": "id",
            "apply_text_normalization": "on",
            "voice_settings": {
                "stability": 0.42,
                "similarity_boost": 0.78,
            },
        },
    )
    out_path.write_bytes(audio_bytes)


def synth_openai(text: str, voice_id: str, expression: str, out_path: Path) -> None:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY (set in environment or .env).")
    audio_bytes = post_json(
        "https://api.openai.com/v1/audio/speech",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        payload={
            "model": "gpt-4o-mini-tts",
            "input": text,
            "voice": voice_id or "coral",
            "instructions": expression_to_instruction(expression),
            "response_format": "mp3",
        },
    )
    out_path.write_bytes(audio_bytes)


def synth_cartesia(text: str, voice_id: str, out_path: Path) -> None:
    api_key = os.environ.get("CARTESIA_API_KEY")
    if not api_key:
        raise RuntimeError("Missing CARTESIA_API_KEY (set in environment or .env).")
    audio_bytes = post_json(
        "https://api.cartesia.ai/tts/bytes",
        headers={
            "X-API-Key": api_key,
            "Cartesia-Version": "2024-06-10",
            "Content-Type": "application/json",
        },
        payload={
            "model_id": "sonic-2",
            "transcript": text,
            "voice": {"mode": "id", "id": voice_id},
            "output_format": {
                "container": "mp3",
                "encoding": "mp3",
                "sample_rate": 44100,
            },
        },
    )
    out_path.write_bytes(audio_bytes)


def synth_minimax(text: str, voice_id: str, expression: str, out_path: Path) -> None:
    api_key = os.environ.get("MINIMAX_API_KEY")
    group_id = os.environ.get("MINIMAX_GROUP_ID", "")
    if not api_key:
        raise RuntimeError("Missing MINIMAX_API_KEY (set in environment or .env).")
    url = f"https://api.minimax.chat/v1/t2a_v2?GroupId={group_id}" if group_id else "https://api.minimax.chat/v1/t2a_v2"
    raw = post_json(
        url,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        payload={
            "model": "speech-02-hd",
            "text": text,
            "stream": False,
            "voice_setting": {
                "voice_id": voice_id,
                "speed": 1.04,
                "vol": 1.0,
                "pitch": 0,
                "emotion": expression_to_minimax_emotion(expression),
            },
            "audio_setting": {"sample_rate": 32000, "bitrate": 128000, "format": "mp3"},
        },
    )
    parsed = json.loads(raw.decode("utf-8"))
    hex_audio = parsed.get("data", {}).get("audio")
    if not hex_audio:
        raise RuntimeError(f"Unexpected MiniMax response: {parsed}")
    out_path.write_bytes(bytes.fromhex(hex_audio))


def main() -> None:
    parser = argparse.ArgumentParser(description="Expressive API TTS Voice Over Generator")
    parser.add_argument("--episode", required=True)
    parser.add_argument("--provider", required=True, choices=["elevenlabs", "openai", "cartesia", "minimax"])
    parser.add_argument("--voice-id", required=True)
    args = parser.parse_args()

    episode_dir = Path(args.episode).resolve()
    load_dotenv(episode_dir.parent.parent)
    storyboard = json.loads((episode_dir / "storyboard.json").read_text(encoding="utf-8"))

    voice_dir = episode_dir / "voice"
    tmp_dir = voice_dir / "_tmp_api"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    scene_files: list[Path] = []
    for idx, scene in enumerate(storyboard["scenes"]):
        text = (scene.get("narrationSpoken") or scene["narration"]).strip()
        expr = scene.get("expression", "neutral")
        seg = tmp_dir / f"scene_{idx+1:02d}.mp3"

        if args.provider == "elevenlabs":
            synth_elevenlabs(text, args.voice_id, seg)
        elif args.provider == "openai":
            synth_openai(text, args.voice_id, expr, seg)
        elif args.provider == "cartesia":
            synth_cartesia(text, args.voice_id, seg)
        elif args.provider == "minimax":
            synth_minimax(text, args.voice_id, expr, seg)
        scene_files.append(seg)

    # Concatenate scene audios with short 0.16s silence gap
    sil = tmp_dir / "sil.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.16", "-q:a", "4", str(sil)],
        check=True,
        capture_output=True,
    )
    concat_txt = tmp_dir / "concat.txt"
    lines = []
    for idx, sf in enumerate(scene_files):
        lines.append(f"file '{str(sf.resolve()).replace(chr(92), '/')}'")
        if idx < len(scene_files) - 1:
            lines.append(f"file '{str(sil.resolve()).replace(chr(92), '/')}'")
    concat_txt.write_text("\n".join(lines), encoding="utf-8")

    raw_mp3 = voice_dir / "api_raw.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-ar", "44100", "-ac", "1", "-b:a", "192k", str(raw_mp3)],
        check=True,
        capture_output=True,
    )

    sync_script = Path(__file__).with_name("sync_manual_vo.py")
    subprocess.run(
        [sys.executable, str(sync_script), "--episode", str(episode_dir), "--input", str(raw_mp3), "--mode", f"ai-{args.provider}"],
        check=True,
    )


if __name__ == "__main__":
    main()
