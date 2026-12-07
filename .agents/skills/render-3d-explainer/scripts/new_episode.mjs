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
const accountId = args.account;
const idea = args.idea || '';
const slug =
  args.id ||
  `${accountId || 'ep'}-${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 6)}`;

if (!accountId) {
  console.error('Usage: node new_episode.mjs --account <account_id> --idea "<Ide>" [--id <episode_id>]');
  process.exit(1);
}

const root = process.cwd();
const accountPath = path.join(root, 'accounts', accountId, 'account.json');
if (!fs.existsSync(accountPath)) {
  console.error(`Account not found: ${accountPath}`);
  process.exit(1);
}

const epDir = path.join(root, 'episodes', slug);
fs.mkdirSync(path.join(epDir, 'voice'), { recursive: true });
fs.mkdirSync(path.join(epDir, 'output'), { recursive: true });

const brief = {
  episodeId: slug,
  accountId,
  idea,
  createdAt: new Date().toISOString(),
  checkpoints: {
    ide: 'done',
    naskahStoryboard: 'pending',
    voiceOver: 'pending',
    render3d: 'pending',
  },
};

fs.writeFileSync(path.join(epDir, 'brief.json'), JSON.stringify(brief, null, 2), 'utf-8');
console.log(JSON.stringify({ episodeDir: epDir, episodeId: slug, accountId }, null, 2));
