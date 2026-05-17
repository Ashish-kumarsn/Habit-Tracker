// backend/utils/habitHelpers.js
// ── Same logic as client, runs on the server ──

const XP_REWARDS = {
  habitComplete: 10,
  streakBonus3:  5,
  streakBonus7:  15,
  streakBonus30: 50,
};

const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const formatDateKey = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
};

const calculateStreak = (completions = {}) => {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    if (completions[key] || completions.get?.(key)) {
      streak++;
    } else {
      if (i === 0) continue;
      break;
    }
  }
  return streak;
};

const calculateBestStreak = (completions = {}) => {
  const entries = completions instanceof Map
    ? Object.fromEntries(completions)
    : completions;

  const sortedKeys = Object.keys(entries)
    .filter(k => entries[k])
    .sort();

  if (sortedKeys.length === 0) return 0;

  let best = 1, current = 1;
  for (let i = 1; i < sortedKeys.length; i++) {
    const prev = new Date(sortedKeys[i - 1]);
    const curr = new Date(sortedKeys[i]);
    const diff = (curr - prev) / (1000 * 60 * 60 * 24);
    if (diff === 1) { current++; best = Math.max(best, current); }
    else current = 1;
  }
  return best;
};

const calcXPForCompletion = (streak = 0) => {
  let xp = XP_REWARDS.habitComplete;
  if (streak >= 30)     xp += XP_REWARDS.streakBonus30;
  else if (streak >= 7) xp += XP_REWARDS.streakBonus7;
  else if (streak >= 3) xp += XP_REWARDS.streakBonus3;
  return xp;
};

// ── Is habit scheduled for a given date? ──────
// dayOfWeek: 0=Sun, 1=Mon, ... 6=Sat
const isScheduledForDay = (habit, dayOfWeek) => {
  const freq = habit.frequency || 'daily';
  if (freq === 'daily')    return true;
  if (freq === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
  if (freq === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
  if (freq === 'custom')   return (habit.customDays || []).includes(dayOfWeek);
  return true;
};

const isScheduledToday = (habit) => {
  const dayOfWeek = new Date().getDay();
  return isScheduledForDay(habit, dayOfWeek);
};

module.exports = {
  getTodayKey,
  formatDateKey,
  calculateStreak,
  calculateBestStreak,
  calcXPForCompletion,
  isScheduledForDay,
  isScheduledToday,
};