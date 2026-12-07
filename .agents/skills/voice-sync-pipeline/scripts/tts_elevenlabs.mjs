#!/usr/bin/env node
/**
 * ElevenLabs Expressive Voice Over Pipeline (Node.js SDK: @elevenlabs/elevenlabs-js)
 * - Loads ELEVENLABS_API_KEY from API_KEY.env / .env into process.env before instantiating ElevenLabsClient
 * - Synthesizes per-scene narration using `eleven_v4` with Request Stitching (previousText / nextText)
 *   and scene expression-tuned stability/similarityBoost
 * - Aligns per-scene clips into voice/vo.mp3, voice/captions.json, voice/voice_meta.json, and storyboard.json
 */

import fs, { createWriteStream } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

function loadEnvFiles(rootDir) {
  for (const fileName of ['API_KEY.env', '.env.local', '.env']) {
    const envPath = path.join(rootDir, fileName);
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;
      const eqIdx = line.indexOf('=');
      const key = line.slice(0, eqIdx).trim();
      const val = line
        .slice(eqIdx + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (key && process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  }
}

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[key] = val;
    }
  }
  return args;
}

function voiceSettingsForExpression(expression, modelId) {
  const stabilityMap = {
    amazed: 0.32,
    happy: 0.38,
    thinking: 0.45,
    serious: 0.48,
    neutral: 0.45,
  };
  const stability = stabilityMap[expression] ?? 0.42;
  const similarityBoost = 0.78;

  // eleven_v4 & eleven_v4_turbo support stability and similarityBoost only (no style/speed)
  if (modelId.startsWith('eleven_v4')) {
    return { stability, similarityBoost };
  }
  return {
    stability,
    similarityBoost,
    style: 0.45,
    useSpeakerBoost: true,
  };
}

async function main() {
  loadEnvFiles(REPO_ROOT);

  if (!process.env.ELEVENLABS_API_KEY) {
    console.error(
      'ERROR: Missing ELEVENLABS_API_KEY. Place it in API_KEY.env or .env in the project root.'
    );
    process.exit(1);
  }

  const args = parseArgs(process.argv);
  if (args['list-voices'] === 'true') {
    const client = new ElevenLabsClient();
    const res = await client.voices.getAll();
    const premade = (res.voices ?? [])
      .filter((v) => v.category === 'premade' || v.category === 'cloned' || v.category === 'generated')
      .map((v) => ({
        voiceId: v.voiceId ?? v.voice_id,
        name: v.name,
        category: v.category,
      }));
    console.log(JSON.stringify(premade, null, 2));
    return;
  }

  const epInput = args.episode;
  if (!epInput) {
    console.error(
      'Usage: node tts_elevenlabs.mjs --episode <episodes/ep-id> [--voice-id JBFqnCBsd6RMkjVDRZzb] [--model eleven_v4]'
    );
    process.exit(1);
  }

  const episodeDir = path.resolve(REPO_ROOT, epInput);
  const storyboardPath = path.join(episodeDir, 'storyboard.json');
  if (!fs.existsSync(storyboardPath)) {
    console.error(`Missing storyboard.json in ${episodeDir}`);
    process.exit(1);
  }

  const storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf-8'));
  const accountPath = path.join(REPO_ROOT, 'accounts', storyboard.accountId, 'account.json');
  const account = fs.existsSync(accountPath)
    ? JSON.parse(fs.readFileSync(accountPath, 'utf-8'))
    : null;

  // Default to premade George (JBFqnCBsd6RMkjVDRZzb) which works across all ElevenLabs plans
  const defaultVoiceId =
    account?.voice?.provider === 'elevenlabs' && account?.voice?.voiceId
      ? account.voice.voiceId
      : 'JBFqnCBsd6RMkjVDRZzb';

  const voiceId = args['voice-id'] || defaultVoiceId;
  const modelId = args.model || 'eleven_v4';
  const languageCode = args.lang || 'id';

  const clipsDir = path.join(episodeDir, 'voice', 'clips');
  fs.mkdirSync(clipsDir, { recursive: true });
  for (const existing of fs.readdirSync(clipsDir)) {
    if (existing.endsWith('.mp3')) {
      fs.unlinkSync(path.join(clipsDir, existing));
    }
  }

  const client = new ElevenLabsClient();
  const scenes = storyboard.scenes || [];
  const texts = scenes.map((s) => (s.narrationSpoken || s.narration || '').trim());

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const text = texts[i];
    const previousText = i > 0 ? texts[i - 1] : undefined;
    const nextText = i < scenes.length - 1 ? texts[i + 1] : undefined;
    const outClip = path.join(clipsDir, `scene_${String(i + 1).padStart(2, '0')}.mp3`);

    console.log(
      `[ElevenLabs ${modelId}] Synthesizing scene ${i + 1}/${scenes.length} (${scene.expression || 'neutral'})...`
    );

    const requestOpts = {
      text,
      modelId,
      applyTextNormalization: 'on',
      voiceSettings: voiceSettingsForExpression(scene.expression || 'neutral', modelId),
    };
    if (modelId !== 'eleven_multilingual_v2') {
      requestOpts.languageCode = languageCode;
    }
    if (previousText) {
      requestOpts.previousText = previousText;
    }
    if (nextText) {
      requestOpts.nextText = nextText;
    }

    const audioStream = await client.textToSpeech.convert(voiceId, requestOpts);
    await pipeline(Readable.fromWeb(audioStream), createWriteStream(outClip));
  }

  const syncScript = path.join(__dirname, 'sync_manual_vo.py');
  const pythonCandidates = [
    process.env.PYTHON,
    'C:\\Users\\Admin\\AppData\\Local\\Programs\\Python\\Python315\\python.exe',
    'python',
  ].filter(Boolean);

  const pythonBin =
    pythonCandidates.find((p) => p === 'python' || fs.existsSync(p)) || 'python';

  console.log('Aligning per-scene ElevenLabs clips with storyboard & word-level captions...');
  execFileSync(
    pythonBin,
    [
      syncScript,
      '--episode',
      episodeDir,
      '--scene-clips',
      clipsDir,
      '--pause',
      args.pause || '0.16',
      '--mode',
      `ai-elevenlabs-${modelId}`,
    ],
    { cwd: REPO_ROOT, stdio: 'inherit' }
  );
}

main().catch((err) => {
  console.error('ElevenLabs TTS Error:', err?.message || err);
  process.exit(1);
});
