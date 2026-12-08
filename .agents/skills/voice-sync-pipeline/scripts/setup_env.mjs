#!/usr/bin/env node
/**
 * Cross-computer API_KEY.env setup & multi-key diagnostic helper.
 * Usage:
 *   npm run setup-env                 -> Creates ./API_KEY.env from API_KEY.env.example if missing & shows status
 *   npm run setup-env -- --global     -> Creates ~/.motion-studio/API_KEY.env (shared across all folders on this PC!)
 *   npm run setup-env -- --check      -> Prints which env files & multi-key pools are detected (masked)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCandidateEnvPaths, loadEnvFiles, resolveApiKeyPool } from './env_loader.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../');

const args = new Set(process.argv.slice(2));
const isGlobal = args.has('--global');
const isCheckOnly = args.has('--check');

const examplePath = path.join(REPO_ROOT, 'API_KEY.env.example');
const targetPath = isGlobal
  ? path.join(os.homedir(), '.motion-studio', 'API_KEY.env')
  : path.join(REPO_ROOT, 'API_KEY.env');

if (!isCheckOnly) {
  const existingPaths = getCandidateEnvPaths(REPO_ROOT).filter((p) => fs.existsSync(p));
  if (fs.existsSync(targetPath)) {
    console.log(`[OK] Env file already exists at: ${targetPath}`);
  } else if (!isGlobal && existingPaths.length > 0) {
    console.log(`[OK] Detected existing shared API_KEY.env at: ${existingPaths[0]}`);
  } else {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    const template = fs.existsSync(examplePath)
      ? fs.readFileSync(examplePath, 'utf-8')
      : 'ELEVENLABS_API_KEY_1=\nELEVENLABS_API_KEY_2=\nMINIMAX_API_KEY=\nOPENAI_API_KEY=\nCARTESIA_API_KEY=\n';
    fs.writeFileSync(targetPath, template, 'utf-8');
    console.log(`[CREATED] ${targetPath}`);
    console.log('Silakan buka file tersebut dan isi 1 atau beberapa API key Anda (aman, tidak akan ikut ter-push ke GitHub).');
  }
}

const loaded = loadEnvFiles(REPO_ROOT);
console.log('\n=== Status Deteksi API_KEY.env & Multi-Key Pool ===');
console.log(
  loaded.length > 0
    ? `File aktif terbaca:\n${loaded.map((p) => `  - ${p}`).join('\n')}`
    : 'Belum ada file API_KEY.env / .env yang ditemukan.'
);

for (const provider of ['ELEVENLABS', 'MINIMAX', 'OPENAI', 'CARTESIA']) {
  const pool = resolveApiKeyPool(provider);
  if (pool.length === 0) {
    console.log(`  • ${provider.padEnd(12)} : 0 key (kosong)`);
  } else {
    const summary = pool.map((p) => `${p.label}=${p.masked}`).join(', ');
    console.log(`  • ${provider.padEnd(12)} : ${pool.length} key siap rotasi/failover [${summary}]`);
  }
}
