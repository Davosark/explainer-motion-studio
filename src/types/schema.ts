export type EnvironmentPreset =
  | 'cosmic-lab'
  | 'warm-studio'
  | 'cyber-workshop'
  | 'storybook-library'
  | 'pop-minimal';

export type CharacterMode = 'voxel' | 'stylized-3d' | 'stickman' | 'none';

export type SceneTemplate =
  | 'host-explainer'
  | 'hardware-diagram'
  | 'storybook-scene'
  | 'stickman-skit'
  | 'kinetic-typography'
  | 'data-infographic'
  | 'timeline-steps'
  | 'split-comparison'
  | 'phone-ui-mockup'
  | 'receipt-breakdown'
  | 'social-cta-card';

export type SceneLocation =
  | 'studio'
  | 'story-room'
  | 'forest'
  | 'village'
  | 'palace'
  | 'night-sky'
  | 'space'
  | 'ocean'
  | 'cyber-grid'
  | 'minimal-stage'
  | 'editorial-grid'
  | 'dark-spotlight';

export type CharacterPov =
  | 'front'
  | 'hero-3q-left'
  | 'hero-3q-right'
  | 'profile-left'
  | 'profile-right'
  | 'back'
  | 'close-up';

export type PersonaCrestType =
  | 'idea-bulb'
  | 'planet-orbit'
  | 'cyber-antenna'
  | 'story-sprout'
  | 'lightning-capsule';

export type CharacterPose =
  | 'sitting-desk'
  | 'standing-explain'
  | 'standing-excited'
  | 'sitting-popcorn'
  | 'holding-tablet'
  | 'holding-book'
  | 'thinking'
  | 'waving-cta'
  | 'walking'
  | 'running'
  | 'pointing-board'
  | 'shocked'
  | 'celebrating';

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

export type DiagramPreset = 'ram-flow' | 'ai-pipeline' | 'system-flow' | 'custom-nodes';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  icon?: 'cpu' | 'ram' | 'ssd' | 'database' | 'server' | 'user' | 'sparkles' | 'bolt' | 'globe' | 'box';
  color?: string;
  highlight?: boolean;
  progress?: number; // 0..100 fill bar inside node
}

export interface DiagramConfig {
  preset: DiagramPreset;
  title: string;
  subtitle?: string;
  nodes?: DiagramNode[];
  speedLabel?: string;
  activeFlowText?: string;
}

export interface InfographicItem {
  label: string;
  value: number;
  displayValue: string;
  color?: string;
}

export interface InfographicConfig {
  chartType: 'bars' | 'rings' | 'metric-hero';
  title: string;
  subtitle?: string;
  unit?: string;
  items: InfographicItem[];
}

export interface TimelineStep {
  stepLabel: string;
  title: string;
  detail?: string;
  highlight?: boolean;
}

export interface TimelineConfig {
  title: string;
  steps: TimelineStep[];
}

export interface SplitComparisonConfig {
  title: string;
  leftTitle: string;
  leftStatus?: 'bad' | 'good' | 'neutral';
  leftPoints: string[];
  rightTitle: string;
  rightStatus?: 'bad' | 'good' | 'neutral';
  rightPoints: string[];
}

export interface KineticConfig {
  kicker?: string;
  lines: string[];
  highlightWord?: string;
  subtext?: string;
  icon?: 'bolt' | 'brain' | 'cpu' | 'sparkles' | 'book' | 'rocket' | 'shield' | 'flame';
}

export interface StickmanSkitConfig {
  mode: 'solo' | 'duo';
  prop?: 'whiteboard' | 'thought-bubble' | 'laptop' | 'book' | 'trophy' | 'none';
  boardTitle?: string;
  boardPoints?: string[];
  bubbleText?: string;
  partnerPose?: CharacterPose;
  partnerBubble?: string;
}

export interface StorySceneConfig {
  chapterLabel?: string;
  captionTitle: string;
  narrativeBeat?: string;
  weather?: 'none' | 'fireflies' | 'stars' | 'rain' | 'sparkles' | 'petals';
  mood?: 'bright' | 'sunset' | 'night' | 'mystic';
}

export interface PhoneMockupConfig {
  appTitle: string;
  appRightTag?: string;
  itemTitle: string;
  itemCategory?: string;
  cashLabel: string;
  cashPrice: string;
  cashSubtext?: string;
  promoBadge: string;
  promoPrice: string;
  promoSubtext?: string;
  ctaButtonText: string;
  floatingNote?: string;
}

export interface ReceiptLineItem {
  label: string;
  tag?: string;
  amount: string;
  color?: string;
}

export interface ReceiptBreakdownConfig {
  headerBadge?: string;
  receiptCode?: string;
  tone?: 'danger' | 'success';
  title: string;
  subtitle?: string;
  items: ReceiptLineItem[];
  totalLabel: string;
  totalAmount: string;
  meterPercent?: number;
  meterLabel?: string;
  meterRightLabel?: string;
  stampText?: string;
}

export interface SocialCtaConfig {
  badge?: string;
  headline: string;
  pillars: string[];
  questionPrompt?: string;
  followButtonText: string;
  subNote?: string;
}

export interface CharacterConfig {
  name: string;
  personaTitle?: string;
  defaultPov?: CharacterPov;
  crestType?: PersonaCrestType;
  crestColor?: string;
  shellColor?: string;
  screenColor?: string;
  limbColor?: string;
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
  rate: string;
  pitch: string;
  styleNotes: string;
}

export interface AccountProfile {
  id: string;
  handle: string;
  displayName: string;
  niche: string;
  logoMark: string;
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
  start: number;
  end: number;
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
  topicPill: string;
  topicBadge?: string;
  startSec: number;
  endSec: number;
  narration: string;
  narrationSpoken?: string;
  template?: SceneTemplate; // Defaults to 'host-explainer'
  characterMode?: CharacterMode; // Overrides storyboard.characterMode
  characterPlacement?: 'center' | 'corner-left' | 'corner-right'; // Position when paired with UI templates
  characterPov?: CharacterPov; // Multi-POV angle override per scene
  location?: SceneLocation; // Dynamic world/backdrop per scene
  pose: CharacterPose;
  expression: CharacterExpression;
  prop: ScenePropType;
  cameraPreset?: 'center' | 'left-focus' | 'close-up' | 'wide';
  card?: SceneCardData;
  diagram?: DiagramConfig;
  infographic?: InfographicConfig;
  timeline?: TimelineConfig;
  comparison?: SplitComparisonConfig;
  kinetic?: KineticConfig;
  stickmanSkit?: StickmanSkitConfig;
  story?: StorySceneConfig;
  phoneMockup?: PhoneMockupConfig;
  receipt?: ReceiptBreakdownConfig;
  socialCta?: SocialCtaConfig;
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
  characterMode?: CharacterMode; // Default cast mode for episode ('voxel'|'stickman'|'none')
  defaultTemplate?: SceneTemplate;
  bgmMood?: 'curious' | 'upbeat' | 'tech' | 'warm' | 'pop';
  sfxEnabled?: boolean;
  bgmEnabled?: boolean;
  scenes: StoryboardScene[];
}

export type ExplainerCompositionProps = {
  account: AccountProfile;
  storyboard: EpisodeStoryboard;
  captions: CaptionWord[];
  audioSrc: string | null;
  bgmSrc: string | null;
};
