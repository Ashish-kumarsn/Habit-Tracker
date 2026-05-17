// src/components/WeeklyGrid.js
import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { getWeekKeys, DAY_LABELS, getTodayKey, formatDisplayDate } from '../utils/dateHelpers';
import { getLastNWeeks } from '../utils/dateHelpers';
import { spacing, radius, layout } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

const WEEKS_TO_SHOW = 6;
const CELL_SIZE = layout.gridCellSize;
const CELL_GAP = 4;

const WeeklyGrid = ({ onDayPress }) => {
  const { theme } = useTheme();
  const { habits, weeklyMatrix } = useHabits();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  // Build 6-week grid data
  const gridData = useMemo(() => {
    const weeks = getLastNWeeks(WEEKS_TO_SHOW);
    const today = getTodayKey();
    return weeks.map((weekKeys) =>
      weekKeys.map((dateKey) => {
        const total = habits.length;
        if (total === 0) return { dateKey, value: 0, count: 0, total: 0, isFuture: false, isToday: false };
        const count = habits.filter((h) => h.completions?.[dateKey]).length;
        const value = count / total;
        return {
          dateKey,
          value,
          count,
          total,
          isFuture: dateKey > today,
          isToday: dateKey === today,
        };
      })
    );
  }, [habits]);

  // Current week summary
  const currentWeek = weeklyMatrix || [];
  const todayKey = getTodayKey();
  const thisWeekCompleted = currentWeek.reduce((s, d) => s + (d.completedCount || 0), 0);
  const thisWeekTotal = currentWeek.reduce((s, d) => s + (d.totalCount || 0), 0);
  const weekPercent = thisWeekTotal > 0 ? Math.round((thisWeekCompleted / thisWeekTotal) * 100) : 0;

  // Cell animations (staggered)
  const cellAnims = useRef(
    Array.from({ length: WEEKS_TO_SHOW * 7 }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 10, useNativeDriver: true }),
    ]).start();

    const staggered = cellAnims.map((anim, i) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        delay: i * 12,
        useNativeDriver: true,
      })
    );
    Animated.stagger(12, staggered).start();
  }, []);

  const getCellColor = (cell) => {
    if (cell.isFuture) return theme.bg.tertiary;
    if (cell.value === 0) return theme.bg.quaternary;
    if (cell.value <= 0.33) return theme.accent.primary + '55';
    if (cell.value <= 0.66) return theme.accent.primary + '99';
    if (cell.value < 1) return theme.accent.primary + 'CC';
    return theme.accent.primary;
  };

  const getWeekLabel = (weekIndex) => {
    const weeks = getLastNWeeks(WEEKS_TO_SHOW);
    const firstDay = weeks[weekIndex]?.[0];
    if (!firstDay) return '';
    return formatDisplayDate(firstDay).split(' ')[0]; // Month abbr only
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: theme.glass.bg,
          borderColor: theme.glass.border,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text.primary }]}>Weekly Progress</Text>
        <View
          style={[
            styles.weekBadge,
            { backgroundColor: theme.accent.primary + '22', borderColor: theme.accent.primary + '44' },
          ]}
        >
          <Text style={[styles.weekBadgeText, { color: theme.accent.primary }]}>
            {weekPercent}% this week
          </Text>
        </View>
      </View>

      {/* Day labels */}
      <View style={styles.dayLabelsRow}>
        {/* spacer for week label column */}
        <View style={{ width: 28 }} />
        {DAY_LABELS.map((label, i) => (
          <Text
            key={i}
            style={[
              styles.dayLabel,
              { color: i >= 5 ? theme.accent.secondary : theme.text.tertiary },
            ]}
          >
            {label}
          </Text>
        ))}
      </View>

      {/* Grid rows */}
      {gridData.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.weekRow}>
          {/* Week label */}
          <Text style={[styles.weekLabel, { color: theme.text.muted }]}>
            {getWeekLabel(weekIndex)}
          </Text>

          {week.map((cell, dayIndex) => {
            const animIndex = weekIndex * 7 + dayIndex;
            const cellColor = getCellColor(cell);

            return (
              <Animated.View
                key={cell.dateKey}
                style={{
                  opacity: cellAnims[animIndex],
                  transform: [
                    {
                      scale: cellAnims[animIndex].interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.4, 1],
                      }),
                    },
                  ],
                }}
              >
                <TouchableOpacity
                  activeOpacity={cell.isFuture ? 1 : 0.75}
                  onPress={() => !cell.isFuture && onDayPress?.(cell)}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: cellColor,
                      borderWidth: cell.isToday ? 2 : 0,
                      borderColor: cell.isToday ? theme.accent.secondary : 'transparent',
                    },
                  ]}
                />
              </Animated.View>
            );
          })}
        </View>
      ))}

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={[styles.legendLabel, { color: theme.text.tertiary }]}>Less</Text>
        {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
          <View
            key={i}
            style={[
              styles.legendCell,
              {
                backgroundColor:
                  v === 0
                    ? theme.bg.quaternary
                    : theme.accent.primary + Math.round(55 + v * 170).toString(16).padStart(2, '0'),
              },
            ]}
          />
        ))}
        <Text style={[styles.legendLabel, { color: theme.text.tertiary }]}>More</Text>
      </View>

      {/* This week day-by-day bar */}
      <View style={[styles.divider, { backgroundColor: theme.border.subtle }]} />
      <View style={styles.weekBar}>
        {currentWeek.map((day, i) => {
          const pct = day.totalCount > 0 ? day.completedCount / day.totalCount : 0;
          const isToday = day.dateKey === todayKey;
          return (
            <View key={i} style={styles.barColumn}>
              <View style={[styles.barTrack, { backgroundColor: theme.bg.quaternary }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${Math.round(pct * 100)}%`,
                      backgroundColor: isToday
                        ? theme.accent.secondary
                        : pct === 1
                        ? theme.accent.primary
                        : theme.accent.primary + '88',
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.barLabel,
                  { color: isToday ? theme.accent.secondary : theme.text.tertiary },
                ]}
              >
                {DAY_LABELS[i]}
              </Text>
            </View>
          );
        })}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.xl,
    marginVertical: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...textPresets.h5,
  },
  weekBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  weekBadgeText: {
    ...textPresets.labelSm,
    fontWeight: fontWeight.semibold,
  },
  dayLabelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: CELL_GAP,
  },
  dayLabel: {
    width: CELL_SIZE,
    textAlign: 'center',
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.medium,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: CELL_GAP,
    gap: CELL_GAP,
  },
  weekLabel: {
    width: 28,
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.medium,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: radius.xs + 1,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: spacing.sm,
  },
  legendLabel: {
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.medium,
  },
  legendCell: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  divider: {
    height: 1,
    marginVertical: spacing.md,
  },
  weekBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 52,
    gap: spacing.xs,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barTrack: {
    width: '100%',
    flex: 1,
    borderRadius: radius.xs,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: radius.xs,
  },
  barLabel: {
    fontSize: fontSize.xxs,
    fontWeight: fontWeight.medium,
  },
});

export default WeeklyGrid;