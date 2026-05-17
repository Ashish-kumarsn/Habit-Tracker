// src/utils/habitHelpers.js
// ─────────────────────────────────────────────
// Pure utility functions for habit logic:
// streaks, XP, scores, completion stats
// ─────────────────────────────────────────────

import { getTodayKey, formatDateKey, getWeekKeys, getLast30Days } from './dateHelpers';
import { XP_REWARDS, XP_LEVELS } from '../data/dummyHabits';

// ── Unique ID generator ───────────────────────
export const generateId = () =>
  `h_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

// ─────────────────────────────────────────────
// STREAK CALCULATION
// ─────────────────────────────────────────────

/**
 * Calculate current streak from completions map.
 * Counts consecutive completed days going backwards from today.
 */
export const calculateStreak = (completions = {}) => {
  if (!completions) return 0;
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);

    if (completions[key]) {
      streak++;
    } else {
      // Allow one grace day: if today isn't done yet, start from yesterday
      if (i === 0) continue;
      break;
    }
  }
  return streak;
};

/**
 * Calculate best (longest) streak ever.
 */
export const calculateBestStreak = (completions = {}) => {
  if (!completions) return 0;
  const sortedKeys = Object.keys(completions)
    .filter(k => completions[k])
    .sort();

  if (sortedKeys.length === 0) return 0;

  let best = 1;
  let current = 1;

  for (let i = 1; i < sortedKeys.length; i++) {
    const prev = new Date(sortedKeys[i - 1]);
    const curr = new Date(sortedKeys[i]);
    const diff = (curr - prev) / (1000 * 60 * 60 * 24);

    if (diff === 1) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
};

// ─────────────────────────────────────────────
// COMPLETION STATS
// ─────────────────────────────────────────────

/**
 * Get completion rate for last N days (0–1).
 */
export const getCompletionRate = (completions = {}, days = 30) => {
  const keys = getLast30Days(days);
  const completed = keys.filter(k => completions[k]).length;
  return keys.length > 0 ? completed / keys.length : 0;
};

/**
 * Get completion rate for current week (0–1).
 */
export const getWeeklyRate = (completions = {}) => {
  const weekKeys = getWeekKeys();
  const today = getTodayKey();
  // Only count days up to today
  const pastDays = weekKeys.filter(k => k <= today);
  if (pastDays.length === 0) return 0;
  const completed = pastDays.filter(k => completions[k]).length;
  return completed / pastDays.length;
};

/**
 * Is a habit completed today?
 */
export const isCompletedToday = (completions = {}) =>
  !!completions[getTodayKey()];

/**
 * Is a habit scheduled on a given date?
 * Accepts an optional Date object (defaults to today).
 */
export const isScheduledToday = (habit, date) => {
  const d    = date instanceof Date ? date : new Date();
  const day  = d.getDay(); // 0=Sun … 6=Sat
  const freq = habit.frequency || 'daily';
  if (freq === 'daily')    return true;
  if (freq === 'weekdays') return day >= 1 && day <= 5;
  if (freq === 'weekends') return day === 0 || day === 6;
  if (freq === 'custom')   return (habit.customDays || []).includes(day);
  return true;
};

/**
 * Get daily completion % for last N days (for chart).
 * Returns array of { date, percent } objects.
 * Only counts habits that were scheduled on each specific day.
 */
export const getDailyStats = (habits = [], days = 7) => {
  const keys = getLast30Days(days);
  return keys.map(dateKey => {
    // Build a Date object for this past day so we can check scheduling
    const dateObj = new Date(dateKey + 'T00:00:00');
    const scheduledHabits = habits.filter(h => isScheduledToday(h, dateObj));
    const total = scheduledHabits.length;
    if (total === 0) return { date: dateKey, percent: 0 };
    const completed = scheduledHabits.filter(h => h.completions?.[dateKey]).length;
    return {
      date: dateKey,
      percent: Math.round((completed / total) * 100),
    };
  });
};

/**
 * Get today's completion count and total.
 * Only counts habits scheduled for today.
 */
export const getTodayProgress = (habits = []) => {
  const today = getTodayKey();
  // Only include habits scheduled for today
  const todayHabits = habits.filter(h => isScheduledToday(h));
  const total = todayHabits.length;
  const completed = todayHabits.filter(h => h.completions?.[today]).length;
  return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
};

/**
 * Get this week's per-day completion arrays.
 * Returns 7 items: { dateKey, completedCount, totalCount }
 * Each day only counts habits scheduled for that day.
 */
export const getWeeklyMatrix = (habits = []) => {
  const weekKeys = getWeekKeys();
  return weekKeys.map(dateKey => {
    const dateObj = new Date(dateKey + 'T00:00:00');
    const scheduledHabits = habits.filter(h => isScheduledToday(h, dateObj));
    return {
      dateKey,
      completedCount: scheduledHabits.filter(h => h.completions?.[dateKey]).length,
      totalCount: scheduledHabits.length,
    };
  });
};

// ─────────────────────────────────────────────
// XP & GAMIFICATION
// ─────────────────────────────────────────────

/**
 * Calculate XP earned for completing a habit.
 * Includes streak bonuses.
 */
export const calcXPForCompletion = (streak = 0) => {
  let xp = XP_REWARDS.habitComplete;
  if (streak >= 30) xp += XP_REWARDS.streakBonus30;
  else if (streak >= 7) xp += XP_REWARDS.streakBonus7;
  else if (streak >= 3) xp += XP_REWARDS.streakBonus3;
  return xp;
};

/**
 * Get total XP from all habits.
 */
export const getTotalXP = (habits = []) =>
  habits.reduce((sum, h) => sum + (h.xp || 0), 0);

/**
 * Get current level object from total XP.
 */
export const getLevelFromXP = (totalXP = 0) => {
  let currentLevel = XP_LEVELS[0];
  for (const lvl of XP_LEVELS) {
    if (totalXP >= lvl.xpRequired) currentLevel = lvl;
    else break;
  }
  const nextLevel = XP_LEVELS.find(l => l.xpRequired > totalXP) || null;
  const xpForNext = nextLevel ? nextLevel.xpRequired - totalXP : 0;
  const progressToNext = nextLevel
    ? (totalXP - currentLevel.xpRequired) /
      (nextLevel.xpRequired - currentLevel.xpRequired)
    : 1;

  return { ...currentLevel, nextLevel, xpForNext, progressToNext };
};

// ─────────────────────────────────────────────
// PRODUCTIVITY SCORE
// ─────────────────────────────────────────────

/**
 * Weighted productivity score (0–100).
 * Formula: 50% weekly rate + 30% streak avg + 20% consistency
 */
export const getProductivityScore = (habits = []) => {
  if (habits.length === 0) return 0;

  // Weekly completion rate
  const weeklyRates = habits.map(h => getWeeklyRate(h.completions));
  const avgWeekly = weeklyRates.reduce((a, b) => a + b, 0) / weeklyRates.length;

  // Average streak score (streak / 30 capped at 1)
  const streakScores = habits.map(h => Math.min((h.streak || 0) / 30, 1));
  const avgStreak = streakScores.reduce((a, b) => a + b, 0) / streakScores.length;

  // 30-day consistency
  const consistencyRates = habits.map(h => getCompletionRate(h.completions, 30));
  const avgConsistency = consistencyRates.reduce((a, b) => a + b, 0) / consistencyRates.length;

  const score = avgWeekly * 50 + avgStreak * 30 + avgConsistency * 20;
  return Math.round(score);
};

/**
 * Get score label for display.
 */
export const getScoreLabel = (score = 0) => {
  if (score >= 90) return { label: 'Exceptional', emoji: '🔥' };
  if (score >= 75) return { label: 'Strong',      emoji: '💪' };
  if (score >= 60) return { label: 'Good',        emoji: '✅' };
  if (score >= 40) return { label: 'Building',    emoji: '📈' };
  return               { label: 'Starting',     emoji: '🌱' };
};

// ─────────────────────────────────────────────
// HEATMAP DATA
// ─────────────────────────────────────────────

/**
 * Build heatmap data for a single habit (last 30 days).
 * Returns array of { dateKey, value (0 or 1) }
 */
export const getHeatmapData = (completions = {}, days = 30) => {
  const keys = getLast30Days(days);
  return keys.map(dateKey => ({
    dateKey,
    value: completions[dateKey] ? 1 : 0,
  }));
};

/**
 * Build overall heatmap data (all habits, last 30 days).
 * value = fraction of scheduled habits completed that day (0–1)
 */
export const getOverallHeatmap = (habits = [], days = 30) => {
  const keys = getLast30Days(days);
  return keys.map(dateKey => {
    const dateObj = new Date(dateKey + 'T00:00:00');
    const scheduledHabits = habits.filter(h => isScheduledToday(h, dateObj));
    const total = scheduledHabits.length;
    if (total === 0) return { dateKey, value: 0 };
    const completed = scheduledHabits.filter(h => h.completions?.[dateKey]).length;
    return { dateKey, value: completed / total };
  });
};

// ─────────────────────────────────────────────
// SORTING & FILTERING
// ─────────────────────────────────────────────

export const sortHabits = (habits = [], sortBy = 'time') => {
  const copy = [...habits];
  switch (sortBy) {
    case 'time':
      return copy.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    case 'streak':
      return copy.sort((a, b) => (b.streak || 0) - (a.streak || 0));
    case 'category':
      return copy.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
    case 'completion':
      return copy.sort((a, b) =>
        getCompletionRate(b.completions) - getCompletionRate(a.completions));
    default:
      return copy;
  }
};

export const filterByCategory = (habits = [], category = null) => {
  if (!category) return habits;
  return habits.filter(h => h.category === category);
};