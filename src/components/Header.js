// src/components/Header.js
// ─────────────────────────────────────────────
// Top dashboard header:
// Greeting + date, level badge, theme toggle
// ─────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { getGreeting, formatDisplayDate, getTodayKey } from '../utils/dateHelpers';
import { spacing, radius, iconSize } from '../constants/spacing';
import { textPresets, fontWeight } from '../constants/typography';

const Header = ({ onProfilePress }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { levelInfo, totalXP, productivityScore } = useHabits();

  // ── Fade-in on mount ──────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ── Theme toggle bounce ───────────────────────
  const toggleScale = useRef(new Animated.Value(1)).current;
  const handleThemeToggle = () => {
    Animated.sequence([
      Animated.spring(toggleScale, {
        toValue: 0.85,
        tension: 200,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.spring(toggleScale, {
        toValue: 1,
        tension: 200,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
    toggleTheme();
  };

  const greeting = getGreeting();
  const todayLabel = formatDisplayDate(getTodayKey());

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      {/* ── Left: Greeting + Date ────────────── */}
      <View style={styles.left}>
        <Text style={[styles.greeting, { color: theme.text.secondary }]}>
          {greeting} 👋
        </Text>
        <Text style={[styles.title, { color: theme.text.primary }]}>
          Your Dashboard
        </Text>
        <Text style={[styles.date, { color: theme.text.tertiary }]}>
          {todayLabel}
        </Text>
      </View>

      {/* ── Right: Controls ───────────────────── */}
      <View style={styles.right}>

        {/* Level Badge */}
        <TouchableOpacity
          onPress={onProfilePress}
          activeOpacity={0.8}
          style={[
            styles.levelBadge,
            {
              backgroundColor: theme.glass.bgStrong,
              borderColor: theme.accent.primary + '50',
              borderWidth: 1,
            },
          ]}
        >
          <Text style={styles.levelIcon}>{levelInfo?.icon || '🌱'}</Text>
          <View>
            <Text style={[styles.levelNum, { color: theme.accent.primary }]}>
              Lv.{levelInfo?.level || 1}
            </Text>
            <Text style={[styles.levelLabel, { color: theme.text.tertiary }]}>
              {levelInfo?.title || 'Seedling'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Theme Toggle */}
        <Animated.View style={{ transform: [{ scale: toggleScale }] }}>
          <TouchableOpacity
            onPress={handleThemeToggle}
            activeOpacity={0.8}
            style={[
              styles.themeBtn,
              {
                backgroundColor: theme.glass.bgStrong,
                borderColor: theme.border.default,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={styles.themeIcon}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  left: {
    flex: 1,
  },
  greeting: {
    ...textPresets.labelSm,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    ...textPresets.h2,
    marginBottom: 2,
  },
  date: {
    ...textPresets.bodySm,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 4,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  levelIcon: {
    fontSize: 18,
  },
  levelNum: {
    ...textPresets.labelSm,
    fontWeight: fontWeight.bold,
  },
  levelLabel: {
    ...textPresets.caption,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeIcon: {
    fontSize: 18,
  },
});

export default Header;