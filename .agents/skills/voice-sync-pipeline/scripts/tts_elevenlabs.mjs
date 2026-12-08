#!/usr/bin/env node
/**
 * ElevenLabs Expressive Voice Over Pipeline (Node.js SDK: @elevenlabs/elevenlabs-js)
 * - Supports MULTIPLE ElevenLabs API keys (per-account keys like ELEVENLABS_API_KEY_NALARMUDA,
 *   numbered pool ELEVENLABS_API_KEY_1..N, or comma-separated ELEVENLABS_API_KEYS)
 * - Pre-checks remaining character quota across keys & automatically fails over to the next key
 *   whenever a key runs out of quota or hits rate limits!
 * - Check all keys' remaining quota anytime:
 *     node .agents/skills/voice-sync-pipeline/scripts/tts_elevenlabs.mjs --check-quota
 */

import fs, { createWriteStream } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { loadEnvFiles, resolveApiKeyPool } from './env_loader.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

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

function resolvePythonBin() {
  const candidates = [];
  if (process.env.PYTHON) candidates.push(process.env.PYTHON);

  if (process.platform === 'win32') {
    candidates.push('python', 'py');
    const localAppData =
      process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    const winPyRoot = path.join(localAppData, 'Programs', 'Python');
    if (fs.existsSync(winPyRoot)) {
      const dirs = fs
        .readdirSync(winPyRoot)
        .filter((d) => d.toLowerCase().startsWith('python3'))
        .sort()
        .reverse();
      for (const d of dirs) {
        candidates.push(path.join(winPyRoot, d, 'python.exe'));
      }
    }
  } else {
    candidates.push('python3', 'python');
  }

  for (const bin of candidates) {
    const check = spawnSync(bin, ['--version'], { stdio: 'ignore' });
    if (check.status === 0) {
      return bin;
    }
  }
  return process.platform === 'win32' ? 'python' : 'python3';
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

async function inspectKeyQuota(entry) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const resp = await fetch('https://api.elevenlabs.io/v1/user/subscription', {
      headers: { 'xi-api-key': entry.key },
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) {
      return {
        ...entry,
        quotaKnown: false,
        remaining: null,
        limit: null,
        tier: `http_${resp.status}`,
      };
    }
    const data = await resp.json();
    const used = Number(data.character_count ?? 0);
    const limit = Number(data.character_limit ?? 0);
    const remaining = Math.max(0, limit - used);
    return {
      ...entry,
      quotaKnown: true,
      used,
      limit,
      remaining,
      tier: data.tier || 'free',
    };
  } catch {
    clearTimeout(timer);
    return {
      ...entry,
      quotaKnown: false,
      remaining: null,
      limit: null,
      tier: 'unknown',
    };
  }
}

function isVoiceNotFoundError(err) {
  const msg = String(err?.message || err?.body || err || '').toLowerCase();
  const status = err?.statusCode ?? err?.status;
  return status === 404 || msg.includes('voice_not_found') || msg.includes('voice not found');
}

async function synthesizeSceneWithFailover({
  orderedKeys,
  activeIdxRef,
  voiceId,
  fallbackVoiceId,
  requestOpts,
  outClip,
  sceneNum,
  totalScenes,
}) {
  const errors = [];
  for (let offset = 0; offset < orderedKeys.length; offset++) {
    const idx = (activeIdxRef.current + offset) % orderedKeys.length;
    const keyEntry = orderedKeys[idx];
    const client = new ElevenLabsClient({ apiKey: keyEntry.key });

    try {
      const audioStream = await client.textToSpeech.convert(voiceId, requestOpts);
      await pipeline(Readable.fromWeb(audioStream), createWriteStream(outClip));
      activeIdxRef.current = idx; // Stick with this working key for subsequent scenes
      return keyEntry;
    } catch (err) {
      // If a custom cloned voice doesn't exist on a failover account, try fallback premade voice on this key
      if (offset > 0 && voiceId !== fallbackVoiceId && isVoiceNotFoundError(err)) {
        try {
          console.warn(
            `  [Notice] Voice ${voiceId} tidak ada di ${keyEntry.label}, memakai fallback voice ${fallbackVoiceId}...`
          );
          const audioStream = await client.textToSpeech.convert(fallbackVoiceId, requestOpts);
          await pipeline(Readable.fromWeb(audioStream), createWriteStream(outClip));
          activeIdxRef.current = idx;
          return keyEntry;
        } catch (fallbackErr) {
          errors.push(`${keyEntry.label} (${keyEntry.masked}): ${fallbackErr?.message || fallbackErr}`);
        }
      } else {
        errors.push(`${keyEntry.label} (${keyEntry.masked}): ${err?.message || err}`);
      }

      if (offset < orderedKeys.length - 1) {
        const nextEntry = orderedKeys[(activeIdxRef.current + offset + 1) % orderedKeys.length];
        console.warn(
          `  [Failover Scene ${sceneNum}/${totalScenes}] ${keyEntry.label} (${keyEntry.masked}) limit/gagal -> beralih otomatis ke ${nextEntry.label} (${nextEntry.masked})...`
        );
      }
    }
  }

  throw new Error(
    `Semua (${orderedKeys.length}) API key ElevenLabs gagal atau habis kuota:\n  - ${errors.join('\n  - ')}`
  );
}

async function main() {
  const args = parseArgs(process.argv);
  loadEnvFiles(REPO_ROOT, args['env-file']);

  // Load episode & account metadata early if provided so account-specific key gets top priority
  let episodeDir = null;
  let storyboard = null;
  let account = null;
  if (args.episode) {
    episodeDir = path.resolve(REPO_ROOT, args.episode);
    const storyboardPath = path.join(episodeDir, 'storyboard.json');
    if (!fs.existsSync(storyboardPath)) {
      console.error(`Missing storyboard.json in ${episodeDir}`);
      process.exit(1);
    }
    storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf-8'));
    const accountPath = path.join(REPO_ROOT, 'accounts', storyboard.accountId, 'account.json');
    if (fs.existsSync(accountPath)) {
      account = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));
    }
  }

  const keyPool = resolveApiKeyPool(
    'ELEVENLABS',
    storyboard?.accountId || args.account || '',
    account?.voice?.apiKeyEnv || ''
  );

  if (keyPool.length === 0) {
    console.error(
      [
        'ERROR: Tidak ada API key ElevenLabs yang ditemukan.',
        'Anda bisa mengisi 1 atau BANYAK API key di API_KEY.env:',
        '  ELEVENLABS_API_KEY_1=sk_...',
        '  ELEVENLABS_API_KEY_2=sk_...',
        '  ELEVENLABS_API_KEY_NALARMUDA=sk_...   (opsional khusus per akun)',
        'Lokasi file yang didukung:',
        `  1. Project root : ${path.join(REPO_ROOT, 'API_KEY.env')}`,
        `  2. Parent dir   : ${path.join(path.dirname(REPO_ROOT), 'API_KEY.env')}`,
        `  3. Global PC    : ${path.join(os.homedir(), '.motion-studio', 'API_KEY.env')}`,
      ].join('\n')
    );
    process.exit(1);
  }

  // Quota check mode across all configured ElevenLabs keys
  if (args['check-quota'] === 'true') {
    console.log(`Mengecek sisa kuota karakter untuk ${keyPool.length} API key ElevenLabs...\n`);
    const inspected = await Promise.all(keyPool.map(inspectKeyQuota));
    let totalRemaining = 0;
    for (const item of inspected) {
      if (item.quotaKnown) {
        totalRemaining += item.remaining;
        console.log(
          `  • ${item.label.padEnd(32)} (${item.masked}) | Tier: ${String(item.tier).padEnd(8)} | Sisa: ${item.remaining.toLocaleString('id-ID')} / ${item.limit.toLocaleString('id-ID')} karakter`
        );
      } else {
        console.log(
          `  • ${item.label.padEnd(32)} (${item.masked}) | Kuota tidak terbaca (${item.tier} / scoped TTS key)`
        );
      }
    }
    console.log(`\nTotal gabungan kuota terdeteksi: ${totalRemaining.toLocaleString('id-ID')} karakter`);
    return;
  }

  if (args['list-voices'] === 'true') {
    const client = new ElevenLabsClient({ apiKey: keyPool[0].key });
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

  if (!episodeDir || !storyboard) {
    console.error(
      'Usage:\n' +
        '  node tts_elevenlabs.mjs --episode <episodes/ep-id> [--voice-id JBFqnCBsd6RMkjVDRZzb] [--model eleven_v4]\n' +
        '  node tts_elevenlabs.mjs --check-quota'
    );
    process.exit(1);
  }

  const fallbackVoiceId = process.env.ELEVENLABS_FALLBACK_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';
  const defaultVoiceId =
    account?.voice?.provider === 'elevenlabs' && account?.voice?.voiceId
      ? account.voice.voiceId
      : process.env.ELEVENLABS_VOICE_ID || fallbackVoiceId;

  const voiceId = args['voice-id'] || defaultVoiceId;
  const modelId = args.model || process.env.ELEVENLABS_MODEL_ID || 'eleven_v4';
  const languageCode = args.lang || 'id';

  const scenes = storyboard.scenes || [];
  const texts = scenes.map((s) => (s.narrationSpoken || s.narration || '').trim());
  const totalCharsNeeded = texts.reduce((sum, t) => sum + t.length, 0);

  // Pre-sort pool intelligently: keep priority order among keys that have enough quota for the whole episode,
  // while demoting nearly-empty keys so we don't hit quota mid-episode unnecessarily.
  let orderedKeys = keyPool;
  if (keyPool.length > 1) {
    const inspected = await Promise.all(keyPool.map(inspectKeyQuota));
    const enoughFull = inspected.filter((k) => !k.quotaKnown || k.remaining >= totalCharsNeeded);
    const partial = inspected
      .filter((k) => k.quotaKnown && k.remaining < totalCharsNeeded && k.remaining >= 30)
      .sort((a, b) => b.remaining - a.remaining);
    const exhausted = inspected.filter((k) => k.quotaKnown && k.remaining < 30);
    orderedKeys = [...enoughFull, ...partial, ...exhausted];
  }

  console.log(
    `[ElevenLabs Multi-Key Pool] ${orderedKeys.length} key siap | Kebutuhan naskah: ~${totalCharsNeeded} karakter | Key utama: ${orderedKeys[0].label} (${orderedKeys[0].masked})`
  );

  const clipsDir = path.join(episodeDir, 'voice', 'clips');
  fs.mkdirSync(clipsDir, { recursive: true });
  for (const existing of fs.readdirSync(clipsDir)) {
    if (existing.endsWith('.mp3')) {
      fs.unlinkSync(path.join(clipsDir, existing));
    }
  }

  const activeIdxRef = { current: 0 };
  const usedLabels = new Set();

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const text = texts[i];
    const previousText = i > 0 ? texts[i - 1] : undefined;
    const nextText = i < scenes.length - 1 ? texts[i + 1] : undefined;
    const outClip = path.join(clipsDir, `scene_${String(i + 1).padStart(2, '0')}.mp3`);

    const requestOpts = {
      text,
      modelId,
      applyTextNormalization: 'on',
      voiceSettings: voiceSettingsForExpression(scene.expression || 'neutral', modelId),
    };
    if (modelId !== 'eleven_multilingual_v2') {
      requestOpts.languageCode = languageCode;
    }
    if (previousText) requestOpts.previousText = previousText;
    if (nextText) requestOpts.nextText = nextText;

    console.log(
      `[ElevenLabs ${modelId}] Synthesizing scene ${i + 1}/${scenes.length} (${scene.expression || 'neutral'})...`
    );

    const usedEntry = await synthesizeSceneWithFailover({
      orderedKeys,
      activeIdxRef,
      voiceId,
      fallbackVoiceId,
      requestOpts,
      outClip,
      sceneNum: i + 1,
      totalScenes: scenes.length,
    });
    usedLabels.add(`${usedEntry.label} (${usedEntry.masked})`);
  }

  console.log(`[ElevenLabs Done] Key terpakai: ${[...usedLabels].join(', ')}`);

  const syncScript = path.join(__dirname, 'sync_manual_vo.py');
  const pythonBin = resolvePythonBin();

  console.log(`Aligning per-scene ElevenLabs clips using ${pythonBin}...`);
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

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectRun) {
  main().catch((err) => {
    console.error('ElevenLabs TTS Error:', err?.message || err);
    process.exit(1);
  });
}
