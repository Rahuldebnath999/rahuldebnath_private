import type { LilyPose } from '../utils/lilyGeometry';

export interface FlowerPalette {
  /** Pale lime-cream throat characteristic of real oriental lilies! */
  throat: string;
  /** Vibrant rose/magenta heart stripe */
  deep: string;
  /** Core petal pink tone */
  base: string;
  /** Soft luminous blush midtone */
  mid: string;
  /** Pale petal pink outer zone */
  light: string;
  /** Crisp creamy-white ruffled edge rim */
  highlight: string;
  /** Warm golden-cinnamon stamen anther */
  stamen: string;
  /** Soft atmospheric glow */
  glow: string;
}

export interface LeafConfig {
  id: string;
  originX: number;
  originY: number;
  length: number;
  width: number;
  angle: number;
  closedAngleOffset: number;
  curve: number;
  layer: 'back' | 'front';
  delay: number;
  shade: 'forest' | 'emerald' | 'sage' | 'olive';
  seed: number;
}

export interface LilyBudConfig {
  id: string;
  x: number;
  y: number;
  length: number;
  halfWidth: number;
  angle: number;
  delay: number;
  swayAmp: number;
  swayDuration: number;
}

export interface FlowerConfig {
  id: string;
  name: string;
  colorLabel: string;
  pose: LilyPose;
  palette: FlowerPalette;
  headX: number;
  headY: number;
  stemBaseX: number;
  stemBaseY: number;
  stemC1X: number;
  stemC1Y: number;
  stemC2X: number;
  stemC2Y: number;
  scale: number;
  tilt: number;
  faceScaleY: number;
  zOrder: number;
  stemDelay: number;
  bloomDelay: number;
  languageIds: string[];
  leaves: LeafConfig[];
  swayAmp: number;
  swayDuration: number;
  swayPhase: number;
}

export const LEAF_PALETTES = {
  forest: {
    deep: '#10291c',
    base: '#1b4730',
    mid: '#2d6a49',
    light: '#4d9069',
    edge: '#76b990',
  },
  emerald: {
    deep: '#0f2f26',
    base: '#1a5644',
    mid: '#2d7d64',
    light: '#52a78b',
    edge: '#82cbb2',
  },
  sage: {
    deep: '#1d2d24',
    base: '#314f3d',
    mid: '#4d735c',
    light: '#749f83',
    edge: '#9ec4aa',
  },
  olive: {
    deep: '#202b17',
    base: '#374c24',
    mid: '#526f37',
    light: '#7a9a58',
    edge: '#a6c283',
  },
} as const;

export const STEM_PALETTE = {
  deep: '#1d4630',
  mid: '#3b7a57',
  light: '#6fae88',
} as const;

/**
 * Slender unopened oriental lily buds standing proudly around the crown
 * — matching the iconic silhouette of the reference bouquet photo!
 */
export const CROWN_LILY_BUDS: LilyBudConfig[] = [
  {
    id: 'bud-top-left',
    x: 462,
    y: 196,
    length: 112,
    halfWidth: 11.5,
    angle: -11,
    delay: 1.85,
    swayAmp: 3.2,
    swayDuration: 5.4,
  },
  {
    id: 'bud-top-right',
    x: 576,
    y: 234,
    length: 98,
    halfWidth: 11.0,
    angle: 26,
    delay: 2.05,
    swayAmp: 2.8,
    swayDuration: 5.9,
  },
];

/**
 * 9 lush Oriental Pink Lilies echoing the user's reference bouquet:
 * - Signature pale lime-cream throat -> vibrant rose-pink center -> creamy white edges!
 * - Subtle rose, blush, pearl-pink, stargazer magenta, and orchid-pink depth variation.
 * - Full 74-language coverage (all 22 Scheduled Indian + 52 International).
 */
export const BOUQUET_FLOWERS: FlowerConfig[] = [
  // ── 1. TOP CROWN BLUSH-PEARL LILY (graceful upward chalice!) ─────────────
  {
    id: 'lily-crown',
    name: 'Crown',
    colorLabel: 'Blush Pearl Oriental Lily',
    pose: 'cupUp',
    palette: {
      throat: '#dde6b5',
      deep: '#c4497a',
      base: '#de78a2',
      mid: '#f0aac6',
      light: '#fae0ec',
      highlight: '#fff9fc',
      stamen: '#d9a441',
      glow: 'rgba(246, 178, 208, 0.24)',
    },
    headX: 488,
    headY: 214,
    stemBaseX: 500,
    stemBaseY: 598,
    stemC1X: 504,
    stemC1Y: 470,
    stemC2X: 492,
    stemC2Y: 330,
    scale: 1.0,
    tilt: -5,
    faceScaleY: 0.90,
    zOrder: 5,
    stemDelay: 0.2,
    bloomDelay: 2.35,
    languageIds: [
      'hi', 'bn', 'en', 'ur', 'ta', 'ja', 'fr', 'ar', 'sa', 'es', 'it', 'ko',
    ],
    swayAmp: 2.4,
    swayDuration: 6.2,
    swayPhase: 0,
    leaves: [
      {
        id: 'fern-l1',
        originX: 438,
        originY: 446,
        length: 148,
        width: 14,
        angle: -34,
        closedAngleOffset: 12,
        curve: -16,
        layer: 'back',
        delay: 1.05,
        shade: 'forest',
        seed: 1,
      },
      {
        id: 'fern-r1',
        originX: 562,
        originY: 446,
        length: 148,
        width: 14,
        angle: 34,
        closedAngleOffset: -12,
        curve: 16,
        layer: 'back',
        delay: 1.15,
        shade: 'emerald',
        seed: 2,
      },
    ],
  },

  // ── 2. UPPER-LEFT PALE PINK LILY ─────────────────────────────────────────
  {
    id: 'lily-upper-left',
    name: 'Pearl',
    colorLabel: 'Soft Pearl-Pink Lily',
    pose: 'sideSweep',
    palette: {
      throat: '#dce4b6',
      deep: '#be4676',
      base: '#df7da8',
      mid: '#f2b2ce',
      light: '#fbe2ee',
      highlight: '#fff9fc',
      stamen: '#d49d38',
      glow: 'rgba(244, 182, 212, 0.22)',
    },
    headX: 372,
    headY: 282,
    stemBaseX: 486,
    stemBaseY: 598,
    stemC1X: 468,
    stemC1Y: 470,
    stemC2X: 412,
    stemC2Y: 365,
    scale: 0.94,
    tilt: -26,
    faceScaleY: 0.88,
    zOrder: 3,
    stemDelay: 0.34,
    bloomDelay: 2.8,
    languageIds: [
      'as', 'mr', 'ne', 'ru', 'de', 'he', 'zh-Hant', 'fi', 'no', 'is', 'kn',
    ],
    swayAmp: 2.8,
    swayDuration: 6.7,
    swayPhase: 0.9,
    leaves: [
      {
        id: 'fern-l2',
        originX: 408,
        originY: 452,
        length: 132,
        width: 13,
        angle: -54,
        closedAngleOffset: 14,
        curve: -18,
        layer: 'back',
        delay: 1.25,
        shade: 'olive',
        seed: 3,
      },
    ],
  },

  // ── 3. UPPER-RIGHT BLUSH ROSE LILY ───────────────────────────────────────
  {
    id: 'lily-upper-right',
    name: 'Blush',
    colorLabel: 'Blush Rose Oriental Lily',
    pose: 'sideSweep',
    palette: {
      throat: '#dfe6b4',
      deep: '#c94078',
      base: '#e270a0',
      mid: '#f3adc9',
      light: '#fce0ed',
      highlight: '#fff9fc',
      stamen: '#d89f3c',
      glow: 'rgba(246, 168, 204, 0.23)',
    },
    headX: 626,
    headY: 286,
    stemBaseX: 514,
    stemBaseY: 598,
    stemC1X: 532,
    stemC1Y: 470,
    stemC2X: 588,
    stemC2Y: 368,
    scale: 0.95,
    tilt: 26,
    faceScaleY: 0.88,
    zOrder: 3,
    stemDelay: 0.42,
    bloomDelay: 3.15,
    languageIds: [
      'gu', 'pa', 'zh-Hans', 'th', 'tr', 'el', 'nl', 'sv', 'da', 'ms', 'or',
    ],
    swayAmp: 2.7,
    swayDuration: 6.4,
    swayPhase: 1.6,
    leaves: [
      {
        id: 'fern-r2',
        originX: 592,
        originY: 452,
        length: 132,
        width: 13,
        angle: 54,
        closedAngleOffset: -14,
        curve: 18,
        layer: 'back',
        delay: 1.32,
        shade: 'forest',
        seed: 4,
      },
    ],
  },

  // ── 4. CENTER HERO STARGAZER ROSE LILY (vibrant deep rose heart!) ────────
  {
    id: 'lily-hero-center',
    name: 'Stargazer',
    colorLabel: 'Stargazer Rose Lily',
    pose: 'openFace',
    palette: {
      throat: '#dde6b0',
      deep: '#be265e',
      base: '#db4b82',
      mid: '#f08bb2',
      light: '#fbd4e4',
      highlight: '#fff7fa',
      stamen: '#e0aa42',
      glow: 'rgba(232, 84, 142, 0.28)',
    },
    headX: 486,
    headY: 326,
    stemBaseX: 498,
    stemBaseY: 602,
    stemC1X: 500,
    stemC1Y: 495,
    stemC2X: 490,
    stemC2Y: 410,
    scale: 1.12,
    tilt: -8,
    faceScaleY: 0.96,
    zOrder: 8,
    stemDelay: 0.28,
    bloomDelay: 2.6,
    languageIds: [
      'ks', 'mai', 'ml', 'pl', 'uk', 'ro', 'cs', 'sk', 'sl', 'bg', 'id',
    ],
    swayAmp: 2.2,
    swayDuration: 5.8,
    swayPhase: 2.2,
    leaves: [
      {
        id: 'fern-m1',
        originX: 468,
        originY: 432,
        length: 122,
        width: 12,
        angle: -18,
        closedAngleOffset: 10,
        curve: -10,
        layer: 'back',
        delay: 1.12,
        shade: 'sage',
        seed: 9,
      },
      {
        id: 'fern-m2',
        originX: 534,
        originY: 430,
        length: 120,
        width: 12,
        angle: 16,
        closedAngleOffset: -10,
        curve: 10,
        layer: 'back',
        delay: 1.2,
        shade: 'olive',
        seed: 10,
      },
    ],
  },

  // ── 5. MID-LEFT FLAMINGO PINK LILY ───────────────────────────────────────
  {
    id: 'lily-mid-left',
    name: 'Flamingo',
    colorLabel: 'Vibrant Rose-Pink Lily',
    pose: 'cupUp',
    palette: {
      throat: '#dce4b2',
      deep: '#c43269',
      base: '#e06092',
      mid: '#f29bc0',
      light: '#fcd9e8',
      highlight: '#fff8fb',
      stamen: '#dfa93f',
      glow: 'rgba(238, 114, 166, 0.25)',
    },
    headX: 342,
    headY: 382,
    stemBaseX: 482,
    stemBaseY: 602,
    stemC1X: 452,
    stemC1Y: 505,
    stemC2X: 392,
    stemC2Y: 440,
    scale: 0.96,
    tilt: -30,
    faceScaleY: 0.92,
    zOrder: 6,
    stemDelay: 0.50,
    bloomDelay: 3.45,
    languageIds: [
      'te', 'brx', 'kok', 'pt', 'vi', 'fil', 'hu', 'sw', 'ca', 'ga', 'cy',
    ],
    swayAmp: 2.9,
    swayDuration: 6.1,
    swayPhase: 3.0,
    leaves: [],
  },

  // ── 6. MID-RIGHT ORCHID PINK LILY ────────────────────────────────────────
  {
    id: 'lily-mid-right',
    name: 'Orchid',
    colorLabel: 'Soft Orchid-Pink Lily',
    pose: 'openFace',
    palette: {
      throat: '#e0e8b8',
      deep: '#c43b72',
      base: '#e26a9c',
      mid: '#f4a8c8',
      light: '#fde0ec',
      highlight: '#fff9fc',
      stamen: '#daa43d',
      glow: 'rgba(242, 134, 180, 0.25)',
    },
    headX: 642,
    headY: 388,
    stemBaseX: 518,
    stemBaseY: 602,
    stemC1X: 548,
    stemC1Y: 505,
    stemC2X: 606,
    stemC2Y: 442,
    scale: 0.98,
    tilt: 24,
    faceScaleY: 0.94,
    zOrder: 7,
    stemDelay: 0.56,
    bloomDelay: 3.68,
    languageIds: [
      'mni', 'doi', 'sd', 'fa', 'si', 'th', 'my', 'km', 'lo', 'en', 'hi',
    ],
    swayAmp: 2.8,
    swayDuration: 6.3,
    swayPhase: 3.8,
    leaves: [],
  },

  // ── 7. FRONT-LEFT BRIGHT STARGAZER LILY (deepest crimson-pink face!) ─────
  {
    id: 'lily-front-left',
    name: 'Raspberry',
    colorLabel: 'Raspberry Pink Lily',
    pose: 'openFace',
    palette: {
      throat: '#dce6b2',
      deep: '#b82257',
      base: '#d8457c',
      mid: '#ee88b0',
      light: '#fad2e2',
      highlight: '#fff7fa',
      stamen: '#e2ad44',
      glow: 'rgba(226, 76, 136, 0.26)',
    },
    headX: 408,
    headY: 444,
    stemBaseX: 488,
    stemBaseY: 604,
    stemC1X: 470,
    stemC1Y: 530,
    stemC2X: 434,
    stemC2Y: 482,
    scale: 1.02,
    tilt: -20,
    faceScaleY: 0.92,
    zOrder: 9,
    stemDelay: 0.62,
    bloomDelay: 3.9,
    languageIds: [
      'sat', 'hr', 'sr', 'et', 'lv', 'lt', 'ka', 'hy', 'am', 'zu', 'bn',
    ],
    swayAmp: 2.5,
    swayDuration: 5.9,
    swayPhase: 4.5,
    leaves: [],
  },

  // ── 8. FRONT-CENTER HERO BLUSH LILY (nestled right above the paper rim!) ─
  {
    id: 'lily-front-center',
    name: 'Peony',
    colorLabel: 'Pink Peony-Heart Lily',
    pose: 'openFace',
    palette: {
      throat: '#e2eab4',
      deep: '#cc3a72',
      base: '#e5689a',
      mid: '#f6a8c8',
      light: '#fde2ee',
      highlight: '#fffafd',
      stamen: '#dfa93f',
      glow: 'rgba(246, 138, 184, 0.28)',
    },
    headX: 540,
    headY: 440,
    stemBaseX: 504,
    stemBaseY: 604,
    stemC1X: 514,
    stemC1Y: 532,
    stemC2X: 530,
    stemC2Y: 482,
    scale: 1.04,
    tilt: 12,
    faceScaleY: 0.94,
    zOrder: 10,
    stemDelay: 0.68,
    bloomDelay: 4.1,
    languageIds: [
      'ta', 'ur', 'ar', 'fa', 'he', 'ja', 'ko', 'fr', 'es', 'ru', 'sa',
    ],
    swayAmp: 2.3,
    swayDuration: 6.0,
    swayPhase: 5.1,
    leaves: [],
  },

  // ── 9. LOWER-RIGHT SOFT ROSE LILY (cascading gracefully over paper lip!) ─
  {
    id: 'lily-front-right',
    name: 'Rose',
    colorLabel: 'Soft Rose Oriental Lily',
    pose: 'sideSweep',
    palette: {
      throat: '#e0e8b6',
      deep: '#c44276',
      base: '#e072a0',
      mid: '#f2afc9',
      light: '#fce0ed',
      highlight: '#fff9fc',
      stamen: '#dca63f',
      glow: 'rgba(242, 156, 194, 0.24)',
    },
    headX: 616,
    headY: 462,
    stemBaseX: 514,
    stemBaseY: 604,
    stemC1X: 542,
    stemC1Y: 540,
    stemC2X: 586,
    stemC2Y: 495,
    scale: 0.90,
    tilt: 38,
    faceScaleY: 0.88,
    zOrder: 8,
    stemDelay: 0.74,
    bloomDelay: 4.3,
    languageIds: [
      'ml', 'kn', 'gu', 'mr', 'ne', 'pa', 'it', 'pt', 'de', 'el', 'tr',
    ],
    swayAmp: 2.6,
    swayDuration: 6.5,
    swayPhase: 1.4,
    leaves: [],
  },
];
