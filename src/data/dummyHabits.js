// src/data/dummyHabits.js
// ─────────────────────────────────────────────
// Rich seed data — covers all categories,
// varied streaks, completion histories
// ─────────────────────────────────────────────

import { getLast30Days, getTodayKey, getWeekKeys } from '../utils/dateHelpers';

// Build completion maps for realistic dummy data
const buildCompletions = (rate = 0.8, days = 30) => {
  const keys = getLast30Days(days);
  const map = {};
  keys.forEach((key, i) => {
    // Always complete today for demonstration
    if (i === keys.length - 1) { map[key] = true; return; }
    map[key] = Math.random() < rate;
  });
  return map;
};

export const DUMMY_HABITS = [
  {
    id: 'h1',
    name: 'Wake up 6:30 AM',
    category: 'morning',
    time: '06:30',
    streak: 14,
    bestStreak: 21,
    xp: 420,
    completions: buildCompletions(0.85),
    createdAt: '2025-04-01',
    color: '#FFB347',
    icon: '⏰',
  },
  {
    id: 'h2',
    name: 'Make Bed',
    category: 'morning',
    time: '06:45',
    streak: 20,
    bestStreak: 30,
    xp: 600,
    completions: buildCompletions(0.92),
    createdAt: '2025-04-01',
    color: '#FFB347',
    icon: '🛏️',
  },
  {
    id: 'h3',
    name: 'Gym Workout',
    category: 'fitness',
    time: '07:00',
    streak: 9,
    bestStreak: 18,
    xp: 270,
    completions: buildCompletions(0.70),
    createdAt: '2025-04-05',
    color: '#FF6B8A',
    icon: '🏋️',
  },
  {
    id: 'h4',
    name: 'No Phone (60 min)',
    category: 'mind',
    time: '08:00',
    streak: 5,
    bestStreak: 12,
    xp: 150,
    completions: buildCompletions(0.60),
    createdAt: '2025-04-10',
    color: '#2DE2A0',
    icon: '📵',
  },
  {
    id: 'h5',
    name: 'Meditation',
    category: 'mind',
    time: '08:30',
    streak: 11,
    bestStreak: 15,
    xp: 330,
    completions: buildCompletions(0.78),
    createdAt: '2025-04-03',
    color: '#2DE2A0',
    icon: '🧘',
  },
  {
    id: 'h6',
    name: 'Sunshine (20 min)',
    category: 'health',
    time: '09:00',
    streak: 7,
    bestStreak: 14,
    xp: 210,
    completions: buildCompletions(0.72),
    createdAt: '2025-04-07',
    color: '#81C784',
    icon: '☀️',
  },
  {
    id: 'h7',
    name: 'Work on Project',
    category: 'work',
    time: '10:00',
    streak: 16,
    bestStreak: 22,
    xp: 480,
    completions: buildCompletions(0.88),
    createdAt: '2025-04-01',
    color: '#4FC3F7',
    icon: '💻',
  },
  {
    id: 'h8',
    name: 'Read (30 min)',
    category: 'learning',
    time: '21:00',
    streak: 3,
    bestStreak: 9,
    xp: 90,
    completions: buildCompletions(0.55),
    createdAt: '2025-04-12',
    color: '#FFA726',
    icon: '📚',
  },
  {
    id: 'h9',
    name: 'Visualisation (15 min)',
    category: 'mind',
    time: '21:30',
    streak: 6,
    bestStreak: 10,
    xp: 180,
    completions: buildCompletions(0.65),
    createdAt: '2025-04-08',
    color: '#2DE2A0',
    icon: '🎯',
  },
  {
    id: 'h10',
    name: 'Bed by 10 PM',
    category: 'evening',
    time: '22:00',
    streak: 12,
    bestStreak: 18,
    xp: 360,
    completions: buildCompletions(0.80),
    createdAt: '2025-04-01',
    color: '#7C6FF7',
    icon: '🌙',
  },
];

// ── Category meta (used by filters + stats) ───
export const CATEGORIES = [
  { id: 'morning',  label: 'Morning',  icon: '🌅', emoji: '🌅' },
  { id: 'evening',  label: 'Evening',  icon: '🌙', emoji: '🌙' },
  { id: 'fitness',  label: 'Fitness',  icon: '💪', emoji: '💪' },
  { id: 'mind',     label: 'Mind',     icon: '🧘', emoji: '🧘' },
  { id: 'work',     label: 'Work',     icon: '💼', emoji: '💼' },
  { id: 'health',   label: 'Health',   icon: '❤️', emoji: '❤️' },
  { id: 'learning', label: 'Learning', icon: '📚', emoji: '📚' },
  { id: 'social',   label: 'Social',   icon: '👥', emoji: '👥' },
];

// ── Time slots ────────────────────────────────
export const TIME_SLOTS = [
  { id: 'morning',   label: 'Morning',   range: '5AM–12PM',  icon: '🌅' },
  { id: 'afternoon', label: 'Afternoon', range: '12PM–5PM',  icon: '☀️' },
  { id: 'evening',   label: 'Evening',   range: '5PM–9PM',   icon: '🌆' },
  { id: 'night',     label: 'Night',     range: '9PM–12AM',  icon: '🌙' },
];

// ── XP Level thresholds ───────────────────────
export const XP_LEVELS = [
  { level: 1,  title: 'Seedling',    xpRequired: 0,    icon: '🌱' },
  { level: 2,  title: 'Sprout',      xpRequired: 200,  icon: '🌿' },
  { level: 3,  title: 'Warrior',     xpRequired: 500,  icon: '⚔️'  },
  { level: 4,  title: 'Champion',    xpRequired: 1000, icon: '🏆' },
  { level: 5,  title: 'Legend',      xpRequired: 2000, icon: '👑' },
  { level: 6,  title: 'Mythic',      xpRequired: 4000, icon: '🔥' },
  { level: 7,  title: 'Transcended', xpRequired: 8000, icon: '✨' },
];

// ── Gamification config ───────────────────────
export const XP_REWARDS = {
  habitComplete:    10,   // base XP per completion
  streakBonus3:     5,    // bonus at 3-day streak
  streakBonus7:     15,   // bonus at 7-day streak
  streakBonus30:    50,   // bonus at 30-day streak
  perfectDay:       25,   // all habits done in a day
  perfectWeek:      100,  // all habits done in a week
};