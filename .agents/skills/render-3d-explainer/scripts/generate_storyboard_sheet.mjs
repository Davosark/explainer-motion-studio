#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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
const epInput = args.episode;
if (!epInput) {
  console.error('Usage: node generate_storyboard_sheet.mjs --episode <episodes/ep-id>');
  process.exit(1);
}

const root = process.cwd();
const epDir = path.resolve(root, epInput);
const storyboardPath = path.join(epDir, 'storyboard.json');
if (!fs.existsSync(storyboardPath)) {
  console.error(`Missing storyboard.json in ${epDir}`);
  process.exit(1);
}

const storyboard = JSON.parse(fs.readFileSync(storyboardPath, 'utf-8'));
const accountPath = path.join(root, 'accounts', storyboard.accountId, 'account.json');
const account = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));
const fps = storyboard.fps || 30;

const activePublicDir = path.join(root, 'public', '_active');
fs.mkdirSync(activePublicDir, { recursive: true });
const outDir = path.join(epDir, 'output');
fs.mkdirSync(outDir, { recursive: true });

// Write temporary render props for scene stills (no audio needed for storyboard sheet)
const renderPropsPath = path.join(epDir, 'render_props.json');
fs.writeFileSync(
  renderPropsPath,
  JSON.stringify(
    {
      account,
      storyboard,
      captions: [],
      audioSrc: null,
      bgmSrc: null,
    },
    null,
    2
  ),
  'utf-8'
);

const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const sceneThumbPaths = [];

for (let i = 0; i < storyboard.scenes.length; i++) {
  const sc = storyboard.scenes[i];
  const dur = Math.max(0.5, sc.endSec - sc.startSec);
  const sampleSec = sc.startSec + Math.min(1.4, dur * 0.55);
  const frameNum = Math.max(0, Math.round(sampleSec * fps));
  const thumbFileName = `sb_scene_${i + 1}.png`;
  const thumbAbsPath = path.join(activePublicDir, thumbFileName);

  console.log(`Rendering storyboard panel ${i + 1}/${storyboard.scenes.length} (frame ${frameNum})...`);
  execFileSync(
    npxBin,
    [
      'remotion',
      'still',
      'src/index.ts',
      'ExplainerComposition',
      thumbAbsPath,
      `--frame=${frameNum}`,
      `--props=${renderPropsPath}`,
    ],
    { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
  );
  sceneThumbPaths.push(`_active/${thumbFileName}`);
}

const sheetPropsPath = path.join(epDir, 'storyboard_sheet_props.json');
fs.writeFileSync(
  sheetPropsPath,
  JSON.stringify(
    {
      account,
      storyboard,
      sceneThumbPaths,
    },
    null,
    2
  ),
  'utf-8'
);

const sheetOutPath = path.join(outDir, 'storyboard_sheet.png');
console.log(`Compositing visual Storyboard Sheet -> ${sheetOutPath}`);
execFileSync(
  npxBin,
  [
    'remotion',
    'still',
    'src/index.ts',
    'StoryboardSheet',
    sheetOutPath,
    '--frame=0',
    `--props=${sheetPropsPath}`,
  ],
  { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
);

console.log(`DONE: ${sheetOutPath}`);
