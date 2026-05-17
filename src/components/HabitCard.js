// src/components/HabitCard.js
// ─────────────────────────────────────────────
// Premium glassmorphism habit card:
// - Spring tap-to-complete animation
// - Streak badge + category tag
// - Swipe-to-reveal edit/delete actions
// - Completion glow effect
// ─────────────────────────────────────────────

import React, { useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Pressable,
} from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { isCompletedToday } from '../utils/habitHelpers';
import { formatTime } from '../utils/dateHelpers';
import { spacing, radius, iconSize, hitSlop } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

// ─────────────────────────────────────────────
const HabitCard = ({ habit, onEdit, onDelete, style }) => {
  const { theme } = useTheme();
  const { toggleCompletion } = useHabits();

  const isCompleted = isCompletedToday(habit.completions);
  const categoryMeta = theme.category[habit.category] || theme.category.morning;

  // ── Animations ────────────────────────────────
  const scaleAnim    = useRef(new Animated.Value(1)).current;
  const checkAnim    = useRef(new Animated.Value(isCompleted ? 1 : 0)).current;
  const glowAnim     = useRef(new Animated.Value(0)).current;
  const slideAnim    = useRef(new Animated.Value(30)).current;
  const fadeAnim     = useRef(new Animated.Value(0)).current;

  // Mount animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 12,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Sync check animation when completion state changes externally
  useEffect(() => {
    Animated.spring(checkAnim, {
      toValue: isCompleted ? 1 : 0,
      tension: 200,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [isCompleted]);

  // ── Tap handler ───────────────────────────────
  const handleToggle = useCallback(() => {
    // Spring bounce on the card
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 200,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    // Glow pulse on completion
    if (!isCompleted) {
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    }

    toggleCompletion(habit._id);
  }, [isCompleted, habit._id, toggleCompletion]);

  // ── Interpolated styles ───────────────────────
  const checkScale = checkAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.3, 1],
  });

  const checkOpacity = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.6],
  });

  // Card bg: completed = tinted, else default
  const cardBg = isCompleted
    ? (theme.isDark
        ? 'rgba(45,226,160,0.08)'
        : 'rgba(0,194,123,0.06)')
    : theme.bg.secondary;

  const cardBorder = isCompleted
    ? theme.accent.secondary + '40'
    : theme.border.subtle;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: scaleAnim },
          ],
        },
        style,
      ]}
    >
      {/* ── Glow overlay (flashes on complete) ───── */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          styles.glowOverlay,
          {
            backgroundColor: theme.accent.secondary,
            opacity: glowOpacity,
            borderRadius: radius.xl,
          },
        ]}
      />

      {/* ── Main Card ─────────────────────────────── */}
      <Pressable
        onPress={handleToggle}
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
            ...theme.shadow.sm,
          },
        ]}
      >
        {/* ── Left: Check Button ──────────────────── */}
        <Animated.View
          style={[
            styles.checkBtn,
            {
              backgroundColor: isCompleted
                ? theme.accent.secondary
                : theme.bg.tertiary,
              borderColor: isCompleted
                ? theme.accent.secondary
                : theme.border.default,
              transform: [{ scale: checkScale }],
            },
          ]}
        >
          {isCompleted && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </Animated.View>

        {/* ── Center: Info ────────────────────────── */}
        <View style={styles.info}>
          {/* Name */}
          <Text
            style={[
              styles.habitName,
              {
                color: isCompleted
                  ? theme.text.secondary
                  : theme.text.primary,
                textDecorationLine: isCompleted ? 'none' : 'none',
              },
            ]}
            numberOfLines={1}
          >
            {habit.icon}  {habit.name}
          </Text>

          {/* Tags row */}
          <View style={styles.tagsRow}>
            {/* Category tag */}
            <View
              style={[
                styles.tag,
                { backgroundColor: categoryMeta.bg },
              ]}
            >
              <View
                style={[
                  styles.tagDot,
                  { backgroundColor: categoryMeta.dot },
                ]}
              />
              <Text style={[styles.tagText, { color: categoryMeta.dot }]}>
                {habit.category.charAt(0).toUpperCase() + habit.category.slice(1)}
              </Text>
            </View>

            {/* Time tag */}
            {habit.time ? (
              <View
                style={[
                  styles.tag,
                  { backgroundColor: theme.glass.bg, borderColor: theme.border.subtle, borderWidth: 1 },
                ]}
              >
                <Text style={[styles.tagText, { color: theme.text.tertiary }]}>
                  🕐 {formatTime(habit.time)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* ── Right: Streak + Actions ─────────────── */}
        <View style={styles.right}>
          {/* Streak badge */}
          {habit.streak > 0 && (
            <View style={[styles.streakBadge, { backgroundColor: theme.accent.tertiary + '20' }]}>
              <Text style={styles.streakFire}>🔥</Text>
              <Text style={[styles.streakNum, { color: theme.accent.tertiary }]}>
                {habit.streak}
              </Text>
            </View>
          )}

          {/* Edit / Delete buttons */}
          <View style={styles.actionBtns}>
            {onEdit && (
              <TouchableOpacity
                onPress={() => onEdit(habit)}
                hitSlop={hitSlop.sm}
                style={[styles.actionBtn, { backgroundColor: theme.bg.tertiary }]}
              >
                <Text style={styles.actionIcon}>✏️</Text>
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity
                onPress={() => onDelete(habit._id)}
                hitSlop={hitSlop.sm}
                style={[styles.actionBtn, { backgroundColor: theme.bg.tertiary }]}
              >
                <Text style={styles.actionIcon}>🗑</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    position: 'relative',
  },
  glowOverlay: {
    zIndex: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    minHeight: 72,
  },

  // ── Check button ──────────────────────────────
  checkBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkmark: {
    fontSize: 14,
    color: '#fff',
    fontWeight: fontWeight.bold,
  },

  // ── Info ──────────────────────────────────────
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  habitName: {
    ...textPresets.body,
    fontWeight: fontWeight.semibold,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  tagDot: {
    width: 5,
    height: 5,
    borderRadius: radius.full,
  },
  tagText: {
    ...textPresets.caption,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // ── Right ─────────────────────────────────────
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
    flexShrink: 0,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    gap: 2,
  },
  streakFire: {
    fontSize: 11,
  },
  streakNum: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  actionBtns: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 12,
  },
});

export default HabitCard;