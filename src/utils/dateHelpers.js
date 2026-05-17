// src/utils/dateHelpers.js
// ─────────────────────────────────────────────
// All date/time utilities used across the app
// ─────────────────────────────────────────────

// ── Key format: "YYYY-MM-DD" ──────────────────
export const getTodayKey = () => {
  const d = new Date();
  return formatDateKey(d);
};

export const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// ── Get last N days as keys ───────────────────
export const getLast30Days = (count = 30) => {
  const days = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(formatDateKey(d));
  }
  return days;
};

// ── Get this week's 7 day keys (Mon → Sun) ────
export const getWeekKeys = (offsetWeeks = 0) => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun
  // Monday-first week
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7) + offsetWeeks * 7);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return formatDateKey(d);
  });
};

// ── Readable day labels ───────────────────────
export const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const DAY_LABELS_FULL = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MONTH_LABELS = [
  'Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec'
];

// ── Format date for display ───────────────────
export const formatDisplayDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ── Get month label from key ──────────────────
export const getMonthLabel = (dateKey) => {
  if (!dateKey) return '';
  const m = parseInt(dateKey.split('-')[1], 10);
  return MONTH_LABELS[m - 1];
};

// ── Check if a date is today ──────────────────
export const isToday = (dateKey) => dateKey === getTodayKey();

// ── Check if date is in current week ─────────
export const isThisWeek = (dateKey) => {
  const weekKeys = getWeekKeys();
  return weekKeys.includes(dateKey);
};

// ── Get greeting based on hour ────────────────
export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  if (h < 21) return 'Good Evening';
  return 'Good Night';
};

// ── Format time "HH:MM" → "6:30 AM" ──────────
export const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [hourStr, min] = timeStr.split(':');
  const hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${min} ${ampm}`;
};

// ── Get last N weeks as arrays of 7 keys ──────
export const getLastNWeeks = (n = 4) => {
  return Array.from({ length: n }, (_, i) => getWeekKeys(-(n - 1 - i)));
};

// ── Get days in a month grid (for heatmap) ────
export const getMonthGrid = (year, month) => {
  // month: 0-indexed
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7; // Monday-first offset

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    cells.push(formatDateKey(date));
  }
  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

// ── Relative label: "Today", "Yesterday", etc. ─
export const getRelativeLabel = (dateKey) => {
  const today = getTodayKey();
  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateKey(d);
  })();
  if (dateKey === today) return 'Today';
  if (dateKey === yesterday) return 'Yesterday';
  return formatDisplayDate(dateKey);
};