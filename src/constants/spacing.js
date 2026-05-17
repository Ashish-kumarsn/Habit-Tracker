// src/constants/spacing.js
// ─────────────────────────────────────────────
// Spacing scale, radius, and layout constants
// Used across all components for consistency
// ─────────────────────────────────────────────

import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ── Base spacing scale (4pt grid) ────────────
export const spacing = {
  xxs: 2,
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  xxl: 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
};

// ── Border Radius ─────────────────────────────
export const radius = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  '3xl': 32,
  full: 9999,
};

// ── Screen ────────────────────────────────────
export const screen = {
  width:  SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isSmall: SCREEN_WIDTH < 375,
  isLarge: SCREEN_WIDTH >= 414,
};

// ── Layout ────────────────────────────────────
export const layout = {
  // Horizontal padding applied to all screens
  screenPadding: spacing.xl,

  // Card internal padding
  cardPaddingH: spacing.lg,
  cardPaddingV: spacing.lg,

  // Bottom tab bar height (safe area aware)
  tabBarHeight: Platform.OS === 'ios' ? 82 : 66,

  // Header area
  headerHeight: 60,

  // Habit card dimensions
  habitCardHeight: 76,

  // Weekly grid cell
  gridCellSize: Math.floor((SCREEN_WIDTH - spacing.xl * 2 - spacing.sm * 6) / 7),

  // Progress ring
  ringSize: 140,
  ringStrokeWidth: 14,

  // Analytics card
  analyticsCardWidth: (SCREEN_WIDTH - spacing.xl * 2 - spacing.md) / 2,
};

// ── Z-Index ───────────────────────────────────
export const zIndex = {
  base:    0,
  card:    10,
  overlay: 50,
  modal:   100,
  toast:   200,
  fab:     150,
};

// ── Icon Sizes ────────────────────────────────
export const iconSize = {
  xs:  14,
  sm:  18,
  md:  22,
  lg:  26,
  xl:  32,
  xxl: 40,
};

// ── Hit slop (larger touch targets on mobile) ─
export const hitSlop = {
  sm: { top: 8, bottom: 8, left: 8, right: 8 },
  md: { top: 12, bottom: 12, left: 12, right: 12 },
  lg: { top: 16, bottom: 16, left: 16, right: 16 },
};