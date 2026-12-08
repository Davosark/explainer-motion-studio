import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function getCandidateEnvPaths(rootDir, explicitFile) {
  const homeDir = os.homedir();
  const candidates = [];
  if (explicitFile) candidates.push(path.resolve(explicitFile));
  if (process.env.MOTION_ENV_FILE) candidates.push(path.resolve(process.env.MOTION_ENV_FILE));

  // 1. Project root
  for (const name of ['API_KEY.env', '.env.local', '.env']) {
    candidates.push(path.join(rootDir, name));
  }
  // 2. Parent directory of project (shared workspace folder across repos)
  candidates.push(path.join(path.dirname(rootDir), 'API_KEY.env'));
  // 3. Global per-computer user home locations
  if (homeDir) {
    candidates.push(path.join(homeDir, '.motion-studio', 'API_KEY.env'));
    candidates.push(path.join(homeDir, '.config', 'motion-studio', 'API_KEY.env'));
    candidates.push(path.join(homeDir, 'API_KEY.env'));
  }
  return [...new Set(candidates)];
}

export function loadEnvFiles(rootDir, explicitFile) {
  const loadedFrom = [];
  for (const envPath of getCandidateEnvPaths(rootDir, explicitFile)) {
    if (!fs.existsSync(envPath)) continue;
    loadedFrom.push(envPath);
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
      if (key && val && !process.env[key]) {
        process.env[key] = val;
      }
    }
  }
  return loadedFrom;
}

export function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return '****';
  return `${key.slice(0, 5)}...${key.slice(-3)}`;
}

/**
 * Collects all configured API keys for a provider (e.g. 'ELEVENLABS') in priority order:
 *   1. customEnvVar (from account.json voice.apiKeyEnv, if any)
 *   2. <PREFIX>_API_KEY_<ACCOUNT_ID_UPPER> (dedicated key per social media account)
 *   3. <PREFIX>_API_KEY (primary key)
 *   4. <PREFIX>_API_KEY_1, <PREFIX>_API_KEY_2, ... (numbered pool keys)
 *   5. <PREFIX>_API_KEYS (comma-separated list of keys)
 *   6. Any other <PREFIX>_API_KEY_<SUFFIX> keys as extra fallback pool
 * Deduplicates by exact key value while preserving priority order.
 */
export function resolveApiKeyPool(providerPrefix, accountId = '', customEnvVar = '') {
  const prefix = providerPrefix.toUpperCase();
  const pool = [];
  const seen = new Set();

  const pushKey = (label, rawVal) => {
    const val = (rawVal || '').trim().replace(/^['"]|['"]$/g, '');
    if (!val || seen.has(val)) return;
    seen.add(val);
    pool.push({
      label,
      key: val,
      masked: maskKey(val),
    });
  };

  // 1. Explicit env var name from account.json
  if (customEnvVar && process.env[customEnvVar]) {
    pushKey(customEnvVar, process.env[customEnvVar]);
  }

  // 2. Account-specific key: e.g. ELEVENLABS_API_KEY_NALARMUDA
  if (accountId) {
    const cleanAcc = accountId.toUpperCase().replace(/[^A-Z0-9]/g, '_');
    const accVar = `${prefix}_API_KEY_${cleanAcc}`;
    if (process.env[accVar]) {
      pushKey(accVar, process.env[accVar]);
    }
  }

  // 3. Base single key: ELEVENLABS_API_KEY
  const baseVar = `${prefix}_API_KEY`;
  if (process.env[baseVar]) {
    pushKey(baseVar, process.env[baseVar]);
  }

  // 4. Numbered keys: ELEVENLABS_API_KEY_1, ELEVENLABS_API_KEY_2, ...
  const numberedRegex = new RegExp(`^${prefix}_API_KEY_(\\d+)$`);
  const numberedVars = Object.keys(process.env)
    .map((k) => {
      const m = k.match(numberedRegex);
      return m ? { name: k, num: Number(m[1]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.num - b.num);

  for (const item of numberedVars) {
    pushKey(item.name, process.env[item.name]);
  }

  // 5. Comma-separated list: ELEVENLABS_API_KEYS=key1,key2,key3
  const listVar = `${prefix}_API_KEYS`;
  if (process.env[listVar]) {
    const parts = process.env[listVar].split(/[,\s;]+/).filter(Boolean);
    parts.forEach((val, idx) => pushKey(`${listVar}[#${idx + 1}]`, val));
  }

  // 6. Any remaining named keys (e.g. ELEVENLABS_API_KEY_BACKUP or other accounts' keys as last-resort failover)
  const namedPrefix = `${prefix}_API_KEY_`;
  const extraVars = Object.keys(process.env)
    .filter((k) => k.startsWith(namedPrefix) && !numberedRegex.test(k))
    .sort();
  for (const k of extraVars) {
    pushKey(k, process.env[k]);
  }

  return pool;
}
