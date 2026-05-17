// src/constants/typography.js
// ─────────────────────────────────────────────
// Typography scale, font weights & text presets
// Font: System default (no extra install needed)
// ─────────────────────────────────────────────

import { Platform } from 'react-native';

// ── Font Families ─────────────────────────────
// Using platform-native for zero install friction with Expo Go
export const fontFamily = {
  // Primary — clean, modern, readable
  regular:    Platform.OS === 'ios' ? 'SF Pro Text'    : 'Roboto',
  medium:     Platform.OS === 'ios' ? 'SF Pro Text'    : 'Roboto',
  semibold:   Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',
  bold:       Platform.OS === 'ios' ? 'SF Pro Display' : 'Roboto',

  // Mono — used for numbers, streaks, scores
  mono:       Platform.OS === 'ios' ? 'SF Mono'        : 'monospace',
};

// ── Font Sizes (type scale) ───────────────────
export const fontSize = {
  xxs:  10,
  xs:   12,
  sm:   13,
  md:   14,
  base: 15,
  lg:   16,
  xl:   18,
  '2xl': 20,
  '3xl': 22,
  '4xl': 26,
  '5xl': 32,
  '6xl': 40,
  '7xl': 48,
};

// ── Font Weights ──────────────────────────────
export const fontWeight = {
  regular:   '400',
  medium:    '500',
  semibold:  '600',
  bold:      '700',
  extrabold: '800',
  black:     '900',
};

// ── Line Heights ──────────────────────────────
export const lineHeight = {
  tight:   1.1,
  snug:    1.25,
  normal:  1.4,
  relaxed: 1.6,
  loose:   1.8,
};

// ── Letter Spacing ────────────────────────────
export const letterSpacing = {
  tighter: -0.8,
  tight:   -0.4,
  normal:   0,
  wide:     0.4,
  wider:    0.8,
  widest:   1.6,
};

// ── Preset Text Styles ────────────────────────
// Ready-made style objects to spread into StyleSheet
export const textPresets = {

  // ── Display / Hero ───────────────────────────
  hero: {
    fontSize: fontSize['7xl'],
    fontWeight: fontWeight.black,
    letterSpacing: letterSpacing.tight,
    lineHeight: undefined,
  },

  display: {
    fontSize: fontSize['6xl'],
    fontWeight: fontWeight.bold,
    letterSpacing: letterSpacing.tight,
  },

  // ── Headings ─────────────────────────────────
  h1: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.bold,
    letterSpacing: letterSpacing.tight,
  },

  h2: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    letterSpacing: letterSpacing.tight,
  },

  h3: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.normal,
  },

  h4: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.normal,
  },

  h5: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.normal,
  },

  // ── Body ─────────────────────────────────────
  bodyLg: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
  },

  body: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
  },

  bodySm: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.normal,
  },

  // ── Labels / UI Text ─────────────────────────
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    letterSpacing: letterSpacing.wide,
  },

  labelSm: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    letterSpacing: letterSpacing.wider,
  },

  caption: {
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.wide,
  },

  // ── Special ──────────────────────────────────
  // For streak numbers, scores, XP
  numericLg: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.black,
    fontVariant: ['tabular-nums'],
    letterSpacing: letterSpacing.tight,
  },

  numericMd: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold,
    fontVariant: ['tabular-nums'],
    letterSpacing: letterSpacing.tight,
  },

  numericSm: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    fontVariant: ['tabular-nums'],
  },

  // For category tags, badge text
  badge: {
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.widest,
    textTransform: 'uppercase',
  },

  // Tab bar labels
  tab: {
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.wide,
  },

  // Button text
  button: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.wide,
  },

  buttonSm: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    letterSpacing: letterSpacing.wider,
  },
};