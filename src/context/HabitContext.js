// src/context/HabitContext.js
// ─────────────────────────────────────────────
// Global habit state — now powered by the
// Node.js / MongoDB backend via API calls.
// AsyncStorage removed; all persistence is
// handled server-side per authenticated user.
// ─────────────────────────────────────────────

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';

import api from '../services/api';
import {
  calculateStreak,
  calculateBestStreak,
  calcXPForCompletion,
  getTodayProgress,
  getProductivityScore,
  getLevelFromXP,
  getTotalXP,
  getWeeklyMatrix,
  getDailyStats,
  isScheduledToday,
} from '../utils/habitHelpers';
import { getTodayKey } from '../utils/dateHelpers';

// ─────────────────────────────────────────────
const HabitContext = createContext(null);

export const HabitProvider = ({ children }) => {
  const [habits,      setHabits]      = useState([]);
  const [isLoading,   setIsLoading]   = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  // ── Load habits from backend on mount ────────
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/habits');
        setHabits(data);
      } catch (e) {
        console.warn('HabitContext: failed to load habits', e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // ─────────────────────────────────────────────
  // ADD HABIT
  // ─────────────────────────────────────────────
  const addHabit = useCallback(async (data) => {
    try {
      const { data: newHabit } = await api.post('/habits', {
        name:       data.name?.trim()  || 'New Habit',
        category:   data.category      || 'morning',
        time:       data.time          || '08:00',
        color:      data.color         || '#7C6FF7',
        frequency:  data.frequency     || 'daily',   // ✅ was missing before
        customDays: data.customDays    || [],         // ✅ was missing before
      });
      setHabits(prev => [...prev, newHabit]);
      setLastUpdated(Date.now());
      return newHabit._id;
    } catch (e) {
      console.warn('HabitContext: failed to add habit', e);
    }
  }, []);

  // ─────────────────────────────────────────────
  // EDIT HABIT
  // ─────────────────────────────────────────────
  const editHabit = useCallback(async (id, data) => {
    try {
      const { data: updated } = await api.put(`/habits/${id}`, data);
      setHabits(prev => prev.map(h => h._id === id ? updated : h));
      setLastUpdated(Date.now());
    } catch (e) {
      console.warn('HabitContext: failed to edit habit', e);
    }
  }, []);

  // ─────────────────────────────────────────────
  // DELETE HABIT
  // ─────────────────────────────────────────────
  const deleteHabit = useCallback(async (id) => {
    try {
      await api.delete(`/habits/${id}`);
      setHabits(prev => prev.filter(h => h._id !== id));
      setLastUpdated(Date.now());
    } catch (e) {
      console.warn('HabitContext: failed to delete habit', e);
    }
  }, []);

  // ─────────────────────────────────────────────
  // TOGGLE COMPLETION
  // Optimistically update UI, then sync with server
  // ─────────────────────────────────────────────
  const toggleCompletion = useCallback(async (id, dateKey) => {
    const targetDate = dateKey || getTodayKey();

    // ── Optimistic update ──────────────────────
    setHabits(prev => prev.map(h => {
      if (h._id !== id) return h;

      const wasCompleted   = !!h.completions[targetDate];
      const newCompletions = { ...h.completions, [targetDate]: !wasCompleted };
      const newStreak      = calculateStreak(newCompletions);
      const newBestStreak  = Math.max(h.bestStreak || 0, calculateBestStreak(newCompletions));
      const xpDelta        = wasCompleted
        ? -calcXPForCompletion(h.streak)
        :  calcXPForCompletion(newStreak);

      return {
        ...h,
        completions: newCompletions,
        streak:      newStreak,
        bestStreak:  newBestStreak,
        xp:          Math.max(0, (h.xp || 0) + xpDelta),
      };
    }));

    // ── Sync with backend ──────────────────────
    try {
      const { data: updated } = await api.post(`/habits/${id}/toggle`, { dateKey: targetDate });
      setHabits(prev => prev.map(h => h._id === id ? updated : h));
      setLastUpdated(Date.now());
    } catch (e) {
      console.warn('HabitContext: toggle sync failed', e);
      const { data } = await api.get('/habits');
      setHabits(data);
    }
  }, []);

  // ─────────────────────────────────────────────
  // RESET ALL DATA
  // ─────────────────────────────────────────────
  const resetData = useCallback(async () => {
    try {
      const { data } = await api.post('/habits/reset');
      setHabits(data);
      setLastUpdated(Date.now());
    } catch (e) {
      console.warn('HabitContext: failed to reset habits', e);
    }
  }, []);

  // ─────────────────────────────────────────────
  // DERIVED / COMPUTED VALUES (memoized)
  // ─────────────────────────────────────────────
  const derived = useMemo(() => {
    const todayProgress     = getTodayProgress(habits);
    const productivityScore = getProductivityScore(habits);
    const totalXP           = getTotalXP(habits);
    const levelInfo         = getLevelFromXP(totalXP);
    const weeklyMatrix      = getWeeklyMatrix(habits);
    const dailyStats7       = getDailyStats(habits, 7);
    const dailyStats30      = getDailyStats(habits, 30);

    const isPerfectDay = todayProgress.total > 0 &&
      todayProgress.completed === todayProgress.total;

    const totalCompletions = habits.reduce((sum, h) =>
      sum + Object.values(h.completions || {}).filter(Boolean).length, 0
    );

    const longestStreak = habits.reduce(
      (max, h) => Math.max(max, h.bestStreak || 0), 0
    );

    const activeHabits = habits.filter(h => {
      const keys = Object.keys(h.completions || {});
      return keys.some(k => {
        const d   = new Date(k);
        const now = new Date();
        return (now - d) / (1000 * 60 * 60 * 24) <= 7;
      });
    }).length;

    return {
      todayProgress,
      productivityScore,
      totalXP,
      levelInfo,
      weeklyMatrix,
      dailyStats7,
      dailyStats30,
      isPerfectDay,
      totalCompletions,
      longestStreak,
      activeHabits,
    };
  }, [habits]);

  // ─────────────────────────────────────────────
  const value = {
    habits,
    isLoading,
    lastUpdated,
    // Actions
    addHabit,
    editHabit,
    deleteHabit,
    toggleCompletion,
    resetData,
    // Derived
    ...derived,
  };

  return (
    <HabitContext.Provider value={value}>
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabits must be used within HabitProvider');
  return ctx;
};