#!/usr/bin/env python3
"""
Optional API-based Voice Over generator supporting MiniMax, Cartesia, ElevenLabs,
and OpenAI TTS. Reads API keys from environment variables, generates voice/vo.mp3,
and passes it to sync_manual_vo.py for exact script alignment & captions.json.
"""

import argparse
import json
import os
import subprocess
import sys
import urllib.request
import urllib.error
from pathlib import Path


def post_json(url: str, headers: dict, payload: dict) -> bytes:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return resp.read()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} from {url}: {body}") from e


def synth_elevenlabs(text: str, voice_id: str, out_path: Path) -> None:
    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError("Missing ELEVENLABS_API_KEY environment variable.")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    audio_bytes = post_json(
        url,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        payload={
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.78},
        },
    )
    out_path.write_bytes(audio_bytes)


def synth_openai(text: str, voice_id: str, out_path: Path) -> None:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY environment variable.")
    audio_bytes = post_json(
        "https://api.openai.com/v1/audio/speech",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        payload={
            "model": "gpt-4o-mini-tts",
            "input": text,
            "voice": voice_id or "alloy",
            "response_format": "mp3",
        },
    )
    out_path.write_bytes(audio_bytes)


def synth_cartesia(text: str, voice_id: str, out_path: Path) -> None:
    api_key = os.environ.get("CARTESIA_API_KEY")
    if not api_key:
        raise RuntimeError("Missing CARTESIA_API_KEY environment variable.")
    audio_bytes = post_json(
        "https://api.cartesia.ai/tts/bytes",
        headers={
            "X-API-Key": api_key,
            "Cartesia-Version": "2024-06-10",
            "Content-Type": "application/json",
        },
        payload={
            "model_id": "sonic-multilingual",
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


def synth_minimax(text: str, voice_id: str, out_path: Path) -> None:
    api_key = os.environ.get("MINIMAX_API_KEY")
    group_id = os.environ.get("MINIMAX_GROUP_ID", "")
    if not api_key:
        raise RuntimeError("Missing MINIMAX_API_KEY environment variable.")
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
            "voice_setting": {"voice_id": voice_id, "speed": 1.0, "vol": 1.0, "pitch": 0},
            "audio_setting": {"sample_rate": 32000, "bitrate": 128000, "format": "mp3"},
        },
    )
    parsed = json.loads(raw.decode("utf-8"))
    hex_audio = parsed.get("data", {}).get("audio")
    if not hex_audio:
        raise RuntimeError(f"Unexpected MiniMax response: {parsed}")
    out_path.write_bytes(bytes.fromhex(hex_audio))


def main() -> None:
    parser = argparse.ArgumentParser(description="API TTS Voice Over Generator")
    parser.add_argument("--episode", required=True)
    parser.add_argument("--provider", required=True, choices=["elevenlabs", "openai", "cartesia", "minimax"])
    parser.add_argument("--voice-id", required=True)
    args = parser.parse_args()

    episode_dir = Path(args.episode).resolve()
    storyboard = json.loads((episode_dir / "storyboard.json").read_text(encoding="utf-8"))
    full_script = " ... ".join(s["narration"].strip() for s in storyboard["scenes"])

    voice_dir = episode_dir / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    raw_mp3 = voice_dir / "api_raw.mp3"

    if args.provider == "elevenlabs":
        synth_elevenlabs(full_script, args.voice_id, raw_mp3)
    elif args.provider == "openai":
        synth_openai(full_script, args.voice_id, raw_mp3)
    elif args.provider == "cartesia":
        synth_cartesia(full_script, args.voice_id, raw_mp3)
    elif args.provider == "minimax":
        synth_minimax(full_script, args.voice_id, raw_mp3)

    sync_script = Path(__file__).with_name("sync_manual_vo.py")
    subprocess.run(
        [sys.executable, str(sync_script), "--episode", str(episode_dir), "--input", str(raw_mp3), "--mode", f"ai-{args.provider}"],
        check=True,
    )


if __name__ == "__main__":
    main()
