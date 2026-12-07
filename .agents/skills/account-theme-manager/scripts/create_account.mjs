#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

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

const args = parseArgs(process.argv);
const id = (args.id || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
if (!id) {
  console.error('Usage: node create_account.mjs --id <account_id> --name "<Display Name>" --niche "<Niche>" [--env warm-studio|cosmic-lab|cyber-workshop|storybook-library|pop-minimal] [--voice id-ID-ArdiNeural|id-ID-GadisNeural]');
  process.exit(1);
}

const root = process.cwd();
const accDir = path.join(root, 'accounts', id);
fs.mkdirSync(path.join(accDir, 'assets'), { recursive: true });

const displayName = args.name || id;
const handle = args.handle || `@${id}`;
const niche = args.niche || 'Edukasi & Explainer Motion Grafik';
const envPreset = args.env || 'warm-studio';
const voiceId = args.voice || 'id-ID-ArdiNeural';
const logoMark = args.logo || id.slice(0, 2).toUpperCase();

const accountJson = {
  id,
  handle,
  displayName,
  niche,
  logoMark,
  environment: envPreset,
  toneOfVoice: args.tone || 'Informatif, hangat, ringkas, mudah dipahami dalam 60 detik.',
  hookFormula: 'Pertanyaan tajam atau fakta mengejutkan dalam 3 detik pertama.',
  ctaFormula: `Simpan video ini & follow ${displayName} untuk insight berikutnya!`,
  palette: {
    bgPrimary: args.bgPrimary || '#F5F2EB',
    bgSecondary: args.bgSecondary || '#EAE4D7',
    wallColor: '#ECE6DA',
    wallAccent: args.accent || '#2563EB',
    deskColor: '#D6B28D',
    floorColor: '#DDD6C7',
    cardBg: 'rgba(255, 255, 255, 0.96)',
    cardBorder: args.accent || '#2563EB',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accentPrimary: args.accent || '#2563EB',
    accentSecondary: args.accentSecondary || '#F59E0B',
    captionBg: '#FFFFFF',
    captionText: '#0F172A',
    captionHighlightBg: '#FACC15',
    captionHighlightText: '#0F172A',
    badgeBg: args.accent || '#2563EB',
    badgeText: '#FFFFFF',
  },
  character: {
    name: args.charName || displayName,
    skinColor: '#F3C19D',
    hairColor: '#1E1B2E',
    hairStyle: args.hairStyle || 'neat',
    outfitColor: args.outfitColor || '#1E3A5F',
    outfitAccent: args.accent || '#38BDF8',
    pantsColor: '#334155',
    shoeColor: '#2DD4BF',
    eyeColor: '#111827',
    facialHair: args.facialHair || 'none',
    glasses: args.glasses || 'none',
    accessory: args.accessory || 'none',
    accessoryColor: args.accentSecondary || '#F59E0B',
    blushColor: '#FDA4AF',
  },
  voice: {
    provider: 'edge-tts',
    voiceId,
    rate: '+5%',
    pitch: '+0Hz',
    styleNotes: 'Jelas, natural, dan bertempo pas untuk video vertikal.',
  },
};

fs.writeFileSync(path.join(accDir, 'account.json'), JSON.stringify(accountJson, null, 2), 'utf-8');

// Update accounts/registry.json
const registryPath = path.join(root, 'accounts', 'registry.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf-8'));
const existingIdx = registry.accounts.findIndex((a) => a.id === id);
const entry = {
  id,
  handle,
  displayName,
  niche,
  configPath: `accounts/${id}/account.json`,
};
if (existingIdx >= 0) {
  registry.accounts[existingIdx] = entry;
} else {
  registry.accounts.push(entry);
}
fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2), 'utf-8');

// Regenerate src/accounts/loader.ts so Remotion statically bundles all accounts
const imports = registry.accounts
  .map((a) => `import ${a.id.replace(/[^a-zA-Z0-9_]/g, '_')} from '../../${a.configPath}';`)
  .join('\n');
const entries = registry.accounts
  .map((a) => `  '${a.id}': ${a.id.replace(/[^a-zA-Z0-9_]/g, '_')} as AccountProfile,`)
  .join('\n');

const loaderCode = `import type { AccountProfile } from '../types/schema';
${imports}

export const ACCOUNT_PRESETS: Record<string, AccountProfile> = {
${entries}
};

export function getAccountPreset(accountId: string): AccountProfile {
  return ACCOUNT_PRESETS[accountId] ?? Object.values(ACCOUNT_PRESETS)[0];
}
`;
fs.writeFileSync(path.join(root, 'src', 'accounts', 'loader.ts'), loaderCode, 'utf-8');
console.log(`Account "${id}" (${handle}) saved and registered successfully.`);
