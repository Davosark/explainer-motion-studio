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
const previewOnly = args['preview-only'] === 'true';
const framesArg = args.frames ? args.frames.split(',').map((n) => Number(n.trim())) : [15, 90];

if (!epInput) {
  console.error('Usage: node render_episode.mjs --episode <episodes/ep-id> [--preview-only] [--frames 15,90]');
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
if (!fs.existsSync(accountPath)) {
  console.error(`Missing account.json for "${storyboard.accountId}" at ${accountPath}`);
  process.exit(1);
}
const account = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));

const captionsPath = path.join(epDir, 'voice', 'captions.json');
const captions = fs.existsSync(captionsPath)
  ? JSON.parse(fs.readFileSync(captionsPath, 'utf-8'))
  : [];

// Stage active audio into public/_active/ so Remotion staticFile() serves it reliably
const activePublicDir = path.join(root, 'public', '_active');
fs.mkdirSync(activePublicDir, { recursive: true });

// Ensure SFX/BGM pack exists in public/sfx/
const sfxDir = path.join(root, 'public', 'sfx');
if (!fs.existsSync(path.join(sfxDir, 'pop.wav'))) {
  const pyBin = process.platform === 'win32' ? 'python' : 'python3';
  const genScript = path.join(root, '.agents', 'skills', 'render-3d-explainer', 'scripts', 'generate_sfx_pack.py');
  if (fs.existsSync(genScript)) {
    execFileSync(pyBin, [genScript], { cwd: root, stdio: 'inherit' });
  }
}

let audioSrc = null;
const voMp3 = path.join(epDir, 'voice', 'vo.mp3');
const voWav = path.join(epDir, 'voice', 'vo.wav');
if (fs.existsSync(voMp3)) {
  fs.copyFileSync(voMp3, path.join(activePublicDir, 'vo.mp3'));
  audioSrc = '_active/vo.mp3';
} else if (fs.existsSync(voWav)) {
  fs.copyFileSync(voWav, path.join(activePublicDir, 'vo.wav'));
  audioSrc = '_active/vo.wav';
}

let bgmSrc = null;
const customBgm = path.join(epDir, 'voice', 'bgm.mp3');
if (fs.existsSync(customBgm)) {
  fs.copyFileSync(customBgm, path.join(activePublicDir, 'bgm.mp3'));
  bgmSrc = '_active/bgm.mp3';
}

const renderProps = {
  account,
  storyboard,
  captions,
  audioSrc,
  bgmSrc,
};

const propsPath = path.join(epDir, 'render_props.json');
fs.writeFileSync(propsPath, JSON.stringify(renderProps, null, 2), 'utf-8');

const outDir = path.join(epDir, 'output');
fs.mkdirSync(outDir, { recursive: true });

const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

if (previewOnly) {
  for (const frameNum of framesArg) {
    const outPng = path.join(outDir, `preview_frame_${frameNum}.png`);
    console.log(`Rendering preview still frame ${frameNum} -> ${outPng}`);
    execFileSync(
      npxBin,
      [
        'remotion',
        'still',
        'src/index.ts',
        'ExplainerComposition',
        outPng,
        `--frame=${frameNum}`,
        `--props=${propsPath}`,
      ],
      { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
    );
  }
} else {
  const outMp4 = path.join(outDir, `${storyboard.episodeId || 'final'}.mp4`);
  console.log(`Rendering 3D Explainer MP4 -> ${outMp4}`);
  execFileSync(
    npxBin,
    [
      'remotion',
      'render',
      'src/index.ts',
      'ExplainerComposition',
      outMp4,
      `--props=${propsPath}`,
      '--codec=h264',
    ],
    { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
  );

  // Update brief checkpoint status if present
  const briefPath = path.join(epDir, 'brief.json');
  if (fs.existsSync(briefPath)) {
    const brief = JSON.parse(fs.readFileSync(briefPath, 'utf-8'));
    brief.checkpoints = { ...(brief.checkpoints || {}), render3d: 'done' };
    brief.outputVideo = path.relative(root, outMp4);
    fs.writeFileSync(briefPath, JSON.stringify(brief, null, 2), 'utf-8');
  }
  console.log(`DONE: ${outMp4}`);
}
