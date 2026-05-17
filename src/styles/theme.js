// src/styles/theme.js
// ─────────────────────────────────────────────
// Central design system for the Habit Tracker
// Dark-first, glassmorphism-inspired, premium UI
// ─────────────────────────────────────────────

export const darkTheme = {
  id: 'dark',

  // ── Backgrounds ──────────────────────────────
  bg: {
    primary: '#0A0A0F',       // deepest background
    secondary: '#12121A',     // card bg
    tertiary: '#1A1A26',      // elevated surface
    quaternary: '#22223A',    // subtle lift
    overlay: 'rgba(10,10,15,0.85)',
  },

  // ── Glassmorphism ────────────────────────────
  glass: {
    bg: 'rgba(255,255,255,0.04)',
    bgStrong: 'rgba(255,255,255,0.08)',
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(255,255,255,0.14)',
  },

  // ── Accent Colors ────────────────────────────
  accent: {
    primary: '#7C6FF7',       // electric violet
    primaryLight: '#9D98FF',
    secondary: '#2DE2A0',     // mint green
    secondaryLight: '#5FFFBF',
    tertiary: '#FF6B8A',      // coral pink (streak fire)
    gold: '#FFB347',          // XP / achievement gold
    blue: '#4FC3F7',          // info / calm
  },

  // ── Gradients ────────────────────────────────
  gradient: {
    primary: ['#7C6FF7', '#5B54D8'],
    secondary: ['#2DE2A0', '#00B377'],
    fire: ['#FF6B8A', '#FF8C42'],
    gold: ['#FFB347', '#FF8C00'],
    card: ['rgba(124,111,247,0.15)', 'rgba(45,226,160,0.08)'],
    ring: ['#7C6FF7', '#2DE2A0'],
    heatmapLow: '#1A1A26',
    heatmapHigh: '#7C6FF7',
  },

  // ── Text ─────────────────────────────────────
  text: {
    primary: '#F0F0FF',
    secondary: '#A0A0C0',
    tertiary: '#60607A',
    muted: '#3A3A55',
    inverse: '#0A0A0F',
    accent: '#7C6FF7',
    success: '#2DE2A0',
    danger: '#FF6B8A',
    warning: '#FFB347',
  },

  // ── Category Colors ──────────────────────────
  category: {
    morning:  { bg: 'rgba(255,179,71,0.15)',  dot: '#FFB347', label: '🌅 Morning'  },
    evening:  { bg: 'rgba(124,111,247,0.15)', dot: '#7C6FF7', label: '🌙 Evening'  },
    fitness:  { bg: 'rgba(255,107,138,0.15)', dot: '#FF6B8A', label: '💪 Fitness'  },
    mind:     { bg: 'rgba(45,226,160,0.15)',  dot: '#2DE2A0', label: '🧘 Mind'     },
    work:     { bg: 'rgba(79,195,247,0.15)',  dot: '#4FC3F7', label: '💼 Work'     },
    health:   { bg: 'rgba(129,199,132,0.15)', dot: '#81C784', label: '❤️ Health'   },
    learning: { bg: 'rgba(255,167,38,0.15)',  dot: '#FFA726', label: '📚 Learning' },
    social:   { bg: 'rgba(240,98,146,0.15)',  dot: '#F06292', label: '👥 Social'   },
  },

  // ── Shadows ──────────────────────────────────
  shadow: {
    sm:  { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4,  elevation: 3  },
    md:  { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8,  elevation: 6  },
    lg:  { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 12 },
    glow: { shadowColor: '#7C6FF7', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 12, elevation: 8 },
    glowGreen: { shadowColor: '#2DE2A0', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 6 },
  },

  // ── Borders ──────────────────────────────────
  border: {
    subtle: 'rgba(255,255,255,0.05)',
    default: 'rgba(255,255,255,0.10)',
    strong: 'rgba(255,255,255,0.18)',
    accent: 'rgba(124,111,247,0.40)',
  },

  // ── Status ───────────────────────────────────
  status: {
    success: '#2DE2A0',
    danger:  '#FF6B8A',
    warning: '#FFB347',
    info:    '#4FC3F7',
  },

  // ── Tab Bar ──────────────────────────────────
  tabBar: {
    bg: 'rgba(12,12,20,0.96)',
    border: 'rgba(255,255,255,0.07)',
    active: '#7C6FF7',
    inactive: '#3A3A55',
  },
};

export const lightTheme = {
  id: 'light',

  // ── Backgrounds ──────────────────────────────
  bg: {
    primary: '#F4F4FF',
    secondary: '#FFFFFF',
    tertiary: '#EEEEFF',
    quaternary: '#E4E4F4',
    overlay: 'rgba(244,244,255,0.92)',
  },

  // ── Glassmorphism ────────────────────────────
  glass: {
    bg: 'rgba(255,255,255,0.70)',
    bgStrong: 'rgba(255,255,255,0.90)',
    border: 'rgba(0,0,0,0.06)',
    borderStrong: 'rgba(0,0,0,0.12)',
  },

  // ── Accent Colors ────────────────────────────
  accent: {
    primary: '#6055E8',
    primaryLight: '#7C6FF7',
    secondary: '#00C27B',
    secondaryLight: '#2DE2A0',
    tertiary: '#E8446A',
    gold: '#E8920A',
    blue: '#0399D1',
  },

  // ── Gradients ────────────────────────────────
  gradient: {
    primary: ['#6055E8', '#7C6FF7'],
    secondary: ['#00C27B', '#2DE2A0'],
    fire: ['#E8446A', '#E87832'],
    gold: ['#E8920A', '#C87000'],
    card: ['rgba(96,85,232,0.08)', 'rgba(0,194,123,0.05)'],
    ring: ['#6055E8', '#00C27B'],
    heatmapLow: '#EEEEFF',
    heatmapHigh: '#6055E8',
  },

  // ── Text ─────────────────────────────────────
  text: {
    primary: '#0D0D1A',
    secondary: '#4A4A6A',
    tertiary: '#8A8AAA',
    muted: '#C0C0D8',
    inverse: '#F0F0FF',
    accent: '#6055E8',
    success: '#00C27B',
    danger: '#E8446A',
    warning: '#E8920A',
  },

  // ── Category Colors ──────────────────────────
  category: {
    morning:  { bg: 'rgba(232,146,10,0.10)',  dot: '#E8920A', label: '🌅 Morning'  },
    evening:  { bg: 'rgba(96,85,232,0.10)',   dot: '#6055E8', label: '🌙 Evening'  },
    fitness:  { bg: 'rgba(232,68,106,0.10)',  dot: '#E8446A', label: '💪 Fitness'  },
    mind:     { bg: 'rgba(0,194,123,0.10)',   dot: '#00C27B', label: '🧘 Mind'     },
    work:     { bg: 'rgba(3,153,209,0.10)',   dot: '#0399D1', label: '💼 Work'     },
    health:   { bg: 'rgba(76,175,80,0.10)',   dot: '#4CAF50', label: '❤️ Health'   },
    learning: { bg: 'rgba(255,152,0,0.10)',   dot: '#FF9800', label: '📚 Learning' },
    social:   { bg: 'rgba(233,30,99,0.10)',   dot: '#E91E63', label: '👥 Social'   },
  },

  // ── Shadows ──────────────────────────────────
  shadow: {
    sm:  { shadowColor: '#6055E8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4,  elevation: 2  },
    md:  { shadowColor: '#6055E8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8,  elevation: 4  },
    lg:  { shadowColor: '#6055E8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 16, elevation: 8  },
    glow: { shadowColor: '#6055E8', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.30, shadowRadius: 12, elevation: 6 },
    glowGreen: { shadowColor: '#00C27B', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 5 },
  },

  // ── Borders ──────────────────────────────────
  border: {
    subtle: 'rgba(0,0,0,0.04)',
    default: 'rgba(0,0,0,0.08)',
    strong: 'rgba(0,0,0,0.14)',
    accent: 'rgba(96,85,232,0.30)',
  },

  // ── Status ───────────────────────────────────
  status: {
    success: '#00C27B',
    danger:  '#E8446A',
    warning: '#E8920A',
    info:    '#0399D1',
  },

  // ── Tab Bar ──────────────────────────────────
  tabBar: {
    bg: 'rgba(255,255,255,0.97)',
    border: 'rgba(0,0,0,0.07)',
    active: '#6055E8',
    inactive: '#C0C0D8',
  },
};