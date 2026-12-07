export type EnvironmentPreset =
  | 'cosmic-lab'
  | 'warm-studio'
  | 'cyber-workshop'
  | 'storybook-library'
  | 'pop-minimal';

export type CharacterPose =
  | 'sitting-desk'
  | 'standing-explain'
  | 'standing-excited'
  | 'sitting-popcorn'
  | 'holding-tablet'
  | 'holding-book'
  | 'thinking'
  | 'waving-cta';

export type CharacterExpression =
  | 'neutral'
  | 'happy'
  | 'amazed'
  | 'thinking'
  | 'serious';

export type SceneCardType =
  | 'title-hook'
  | 'comparison'
  | 'checklist'
  | 'stat-highlight'
  | 'steps-installer'
  | 'bar-chart-3d'
  | 'quote-moral'
  | 'cta-follow';

export type ScenePropType =
  | 'none'
  | 'laptop'
  | 'tablet'
  | 'tv-screen'
  | 'bar-chart'
  | 'book'
  | 'atom'
  | 'chip-blueprint'
  | 'lantern'
  | 'capsule-icons';

export interface CharacterConfig {
  name: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'spiky' | 'neat' | 'tech-cut' | 'wavy-bob' | 'casual-cap';
  outfitColor: string;
  outfitAccent: string;
  pantsColor: string;
  shoeColor: string;
  eyeColor: string;
  facialHair: 'none' | 'goatee-mustache' | 'light-stubble';
  glasses: 'none' | 'round' | 'square' | 'visor';
  accessory: 'none' | 'headset' | 'scarf' | 'lanyard' | 'cap';
  accessoryColor: string;
  blushColor: string;
}

export interface ThemePalette {
  bgPrimary: string;
  bgSecondary: string;
  wallColor: string;
  wallAccent: string;
  deskColor: string;
  floorColor: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  captionBg: string;
  captionText: string;
  captionHighlightBg: string;
  captionHighlightText: string;
  badgeBg: string;
  badgeText: string;
}

export interface VoicePreset {
  provider: 'edge-tts' | 'minimax' | 'cartesia' | 'elevenlabs' | 'openai';
  voiceId: string;
  rate: string; // e.g., "+5%", "-2%"
  pitch: string; // e.g., "+2Hz", "+0Hz"
  styleNotes: string;
}

export interface AccountProfile {
  id: string;
  handle: string; // e.g. "@faktadimensi"
  displayName: string;
  niche: string;
  logoMark: string; // Short 1-2 letter badge or SVG icon key
  environment: EnvironmentPreset;
  toneOfVoice: string;
  hookFormula: string;
  ctaFormula: string;
  palette: ThemePalette;
  character: CharacterConfig;
  voice: VoicePreset;
}

export interface CaptionWord {
  word: string;
  start: number; // seconds
  end: number; // seconds
}

export interface SceneCardItem {
  label: string;
  value?: string;
  status?: 'check' | 'cross' | 'info' | 'highlight';
  color?: string;
}

export interface SceneCardData {
  type: SceneCardType;
  kicker?: string;
  title: string;
  subtitle?: string;
  badgeRight?: string;
  items?: SceneCardItem[];
}

export interface StoryboardScene {
  id: string;
  topicPill: string; // Top-center pill text e.g. "ANALISIS FAKTA"
  topicBadge?: string; // Right side of top pill e.g. "60 DETIK"
  startSec: number;
  endSec: number;
  narration: string;
  pose: CharacterPose;
  expression: CharacterExpression;
  prop: ScenePropType;
  cameraPreset?: 'center' | 'left-focus' | 'close-up' | 'wide';
  card?: SceneCardData;
}

export interface EpisodeStoryboard {
  episodeId: string;
  accountId: string;
  title: string;
  hook: string;
  cta: string;
  fps: number;
  width: number;
  height: number;
  bgmMood?: 'curious' | 'upbeat' | 'tech' | 'warm' | 'pop';
  scenes: StoryboardScene[];
}

export type ExplainerCompositionProps = {
  account: AccountProfile;
  storyboard: EpisodeStoryboard;
  captions: CaptionWord[];
  audioSrc: string | null;
  bgmSrc: string | null;
};
