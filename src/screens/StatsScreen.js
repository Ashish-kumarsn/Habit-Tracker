// src/screens/StatsScreen.js
import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { spacing, radius, layout, screen } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';
import { getLast30Days, getLastNWeeks, DAY_LABELS, formatDisplayDate, getWeekKeys } from '../utils/dateHelpers';
import { getCompletionRate, getWeeklyRate, getProductivityScore, getScoreLabel, getOverallHeatmap } from '../utils/habitHelpers';

const BAR_CHART_HEIGHT = 120;
const HEATMAP_COLS = 10; // 3 rows × 10 = 30 days

// ─── Stat Tile ────────────────────────────────────────────────────────────────

const StatTile = ({ label, value, sub, color, icon, theme, delay = 0 }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, tension: 80, friction: 10, delay, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View
      style={[
        styles.statTile,
        {
          backgroundColor: theme.glass.bg,
          borderColor: theme.glass.border,
          opacity: anim,
          transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
        },
      ]}
    >
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color: color || theme.text.primary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.text.tertiary }]}>{label}</Text>
      {sub ? <Text style={[styles.statSub, { color: theme.text.muted }]}>{sub}</Text> : null}
    </Animated.View>
  );
};

// ─── Bar Chart ────────────────────────────────────────────────────────────────

const BarChart = ({ data, theme }) => {
  const barAnims = useRef(data.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    Animated.stagger(
      40,
      barAnims.map((a) =>
        Animated.spring(a, { toValue: 1, tension: 80, friction: 10, useNativeDriver: false })
      )
    ).start();
  }, []);

  const maxVal = Math.max(...data.map((d) => d.percent), 1);

  return (
    <View style={styles.barChart}>
      {data.map((d, i) => {
        const barHeight = barAnims[i].interpolate({
          inputRange: [0, 1],
          outputRange: [0, (d.percent / maxVal) * BAR_CHART_HEIGHT],
        });
        const isWeekend = i % 7 >= 5;
        return (
          <View key={d.date} style={styles.barWrapper}>
            <Text style={[styles.barPercent, { color: d.percent >= 80 ? theme.accent.secondary : theme.text.muted }]}>
              {d.percent > 0 ? `${d.percent}` : ''}
            </Text>
            <View style={[styles.barTrack, { backgroundColor: theme.bg.quaternary }]}>
              <Animated.View
                style={[
                  styles.barFill,
                  {
                    height: barHeight,
                    backgroundColor:
                      d.percent === 100
                        ? theme.accent.secondary
                        : d.percent >= 60
                        ? theme.accent.primary
                        : theme.accent.primary + '66',
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.barDayLabel,
                { color: isWeekend ? theme.accent.secondary + 'AA' : theme.text.muted },
              ]}
            >
              {DAY_LABELS[i % 7]}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

// ─── Heatmap Grid ─────────────────────────────────────────────────────────────

const HeatmapGrid = ({ data, theme }) => {
  // 3 rows × 10 columns = 30 days
  const rows = [data.slice(0, 10), data.slice(10, 20), data.slice(20, 30)];
  const cellSize = Math.floor((screen.width - spacing.xl * 2 - spacing.lg * 2 - 4 * 9) / 10);

  return (
    <View style={styles.heatmapGrid}>
      {rows.map((row, ri) => (
        <View key={ri} style={styles.heatmapRow}>
          {row.map((cell, ci) => {
            const opacity = cell.value === 0 ? 0 : 0.2 + cell.value * 0.8;
            return (
              <View
                key={cell.dateKey}
                style={[
                  styles.heatmapCell,
                  {
                    width: cellSize,
                    height: cellSize,
                    backgroundColor:
                      cell.value === 0
                        ? theme.bg.quaternary
                        : theme.accent.primary,
                    opacity: cell.value === 0 ? 1 : opacity,
                  },
                ]}
              />
            );
          })}
        </View>
      ))}
      {/* Date labels below */}
      <View style={styles.heatmapDateRow}>
        <Text style={[styles.heatmapDate, { color: theme.text.muted }]}>
          {formatDisplayDate(data[0]?.dateKey)}
        </Text>
        <Text style={[styles.heatmapDate, { color: theme.text.muted }]}>
          {formatDisplayDate(data[14]?.dateKey)}
        </Text>
        <Text style={[styles.heatmapDate, { color: theme.text.muted }]}>
          {formatDisplayDate(data[29]?.dateKey)}
        </Text>
      </View>
    </View>
  );
};

// ─── Habit Row (per-habit breakdown) ─────────────────────────────────────────

const HabitRow = ({ habit, theme, rank }) => {
  const rate = getCompletionRate(habit.completions, 30);
  const weekly = getWeeklyRate(habit.completions);
  const barAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(barAnim, {
      toValue: rate,
      tension: 60,
      friction: 12,
      delay: rank * 60,
      useNativeDriver: false,
    }).start();
  }, [rate]);

  const barWidth = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const catTheme = theme.category[habit.category];

  return (
    <View style={[styles.habitRow, { borderBottomColor: theme.border.subtle }]}>
      <View style={styles.habitRowLeft}>
        <View
          style={[
            styles.habitRowIcon,
            { backgroundColor: catTheme?.bg || theme.glass.bg },
          ]}
        >
          <Text style={{ fontSize: 16 }}>{habit.icon}</Text>
        </View>
        <View style={styles.habitRowInfo}>
          <Text style={[styles.habitRowName, { color: theme.text.primary }]} numberOfLines={1}>
            {habit.name}
          </Text>
          <View style={styles.habitRowMeta}>
            <Text style={[styles.habitRowStreak, { color: theme.accent.gold }]}>
              🔥 {habit.streak}d
            </Text>
            <Text style={[styles.habitRowWeekly, { color: theme.text.muted }]}>
              · {Math.round(weekly * 100)}% this week
            </Text>
          </View>
          {/* Progress bar */}
          <View style={[styles.habitMiniTrack, { backgroundColor: theme.bg.quaternary }]}>
            <Animated.View
              style={[
                styles.habitMiniFill,
                {
                  width: barWidth,
                  backgroundColor:
                    rate >= 0.8
                      ? theme.accent.secondary
                      : rate >= 0.5
                      ? theme.accent.primary
                      : theme.accent.tertiary,
                },
              ]}
            />
          </View>
        </View>
      </View>
      <View style={styles.habitRowRight}>
        <Text style={[styles.habitRowRate, { color: rate >= 0.8 ? theme.accent.secondary : theme.text.primary }]}>
          {Math.round(rate * 100)}%
        </Text>
        <Text style={[styles.habitRowRateLabel, { color: theme.text.muted }]}>30d</Text>
      </View>
    </View>
  );
};

// ─── Section Card ─────────────────────────────────────────────────────────────

const SectionCard = ({ title, subtitle, children, theme }) => (
  <View
    style={[
      styles.sectionCard,
      {
        backgroundColor: theme.glass.bg,
        borderColor: theme.glass.border,
      },
    ]}
  >
    <View style={styles.sectionCardHeader}>
      <Text style={[styles.sectionCardTitle, { color: theme.text.primary }]}>{title}</Text>
      {subtitle ? (
        typeof subtitle === 'string'
          ? <Text style={[styles.sectionCardSub, { color: theme.text.tertiary }]}>{subtitle}</Text>
          : subtitle
      ) : null}
    </View>
    {children}
  </View>
);

// ─── Tab Switcher ─────────────────────────────────────────────────────────────

const RANGE_TABS = [
  { id: 7,  label: '7D' },
  { id: 14, label: '14D' },
  { id: 28, label: '28D' },
];

// ─── Main Screen ──────────────────────────────────────────────────────────────

const StatsScreen = () => {
  const { theme } = useTheme();
  const { habits, totalXP, levelInfo, totalCompletions, longestStreak, productivityScore, dailyStats7, dailyStats30 } = useHabits();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [barRange, setBarRange] = useState(7);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const heatmapData = useMemo(() => getOverallHeatmap(habits, 30), [habits]);

  const barData = useMemo(() => {
    if (barRange === 7) return dailyStats7;
    return dailyStats30.slice(-barRange);
  }, [barRange, dailyStats7, dailyStats30]);

  const scoreInfo = useMemo(() => getScoreLabel(productivityScore), [productivityScore]);

  const sortedHabits = useMemo(
    () => [...habits].sort((a, b) => getCompletionRate(b.completions, 30) - getCompletionRate(a.completions, 30)),
    [habits]
  );

  const avgRate = useMemo(() => {
    if (!habits.length) return 0;
    return Math.round(
      (habits.reduce((s, h) => s + getCompletionRate(h.completions, 30), 0) / habits.length) * 100
    );
  }, [habits]);

  return (
    <Animated.ScrollView
      style={[styles.screen, { backgroundColor: theme.bg.primary, opacity: fadeAnim }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.lg, paddingBottom: layout.tabBarHeight + spacing['3xl'] },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Page title */}
      <View style={styles.pageHeader}>
        <Text style={[styles.pageTitle, { color: theme.text.primary }]}>Analytics</Text>
        <View style={[styles.scoreBadge, { backgroundColor: theme.accent.primary + '22', borderColor: theme.accent.primary + '44' }]}>
          <Text style={[styles.scoreBadgeText, { color: theme.accent.primary }]}>
            {scoreInfo.emoji} {scoreInfo.label}
          </Text>
        </View>
      </View>

      {/* Top stat tiles */}
      <View style={styles.tileGrid}>
        <StatTile icon="🔥" label="Best Streak"   value={`${longestStreak}d`}        color={theme.accent.gold}      theme={theme} delay={0}   />
        <StatTile icon="✅" label="Total Done"    value={totalCompletions}            color={theme.accent.secondary} theme={theme} delay={80}  />
        <StatTile icon="⚡" label="Avg Rate"      value={`${avgRate}%`}               color={theme.accent.primary}   theme={theme} delay={160} />
        <StatTile icon="👑" label="Total XP"      value={totalXP}  sub={levelInfo?.title} color={theme.accent.gold} theme={theme} delay={240} />
      </View>

      {/* Productivity score ring */}
      <SectionCard title="Productivity Score" subtitle="Last 30 days" theme={theme}>
        <View style={styles.scoreRow}>
          <View style={styles.scoreCircleWrap}>
            <View
              style={[
                styles.scoreCircle,
                { borderColor: productivityScore >= 75 ? theme.accent.secondary : theme.accent.primary },
              ]}
            >
              <Text style={[styles.scoreCircleNum, { color: theme.text.primary }]}>
                {productivityScore}
              </Text>
              <Text style={[styles.scoreCircleLabel, { color: theme.text.tertiary }]}>/100</Text>
            </View>
          </View>
          <View style={styles.scoreBreakdown}>
            {[
              { label: 'Weekly Rate',  value: `${Math.round((habits.reduce((s,h)=>s+getWeeklyRate(h.completions),0)/Math.max(habits.length,1))*100)}%`, color: theme.accent.primary },
              { label: 'Streak Score', value: `${Math.round((habits.reduce((s,h)=>s+Math.min((h.streak||0)/30,1),0)/Math.max(habits.length,1))*100)}%`, color: theme.accent.gold },
              { label: 'Consistency',  value: `${avgRate}%`, color: theme.accent.secondary },
            ].map((item) => (
              <View key={item.label} style={styles.scoreBreakdownRow}>
                <Text style={[styles.scoreBreakdownLabel, { color: theme.text.tertiary }]}>{item.label}</Text>
                <Text style={[styles.scoreBreakdownValue, { color: item.color }]}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </SectionCard>

      {/* Bar chart */}
      <SectionCard
        title="Daily Completion"
        theme={theme}
        subtitle={
          <View style={styles.rangeTabs}>
            {RANGE_TABS.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setBarRange(t.id)}
                style={[
                  styles.rangeTab,
                  {
                    backgroundColor: barRange === t.id ? theme.accent.primary : 'transparent',
                    borderColor: barRange === t.id ? theme.accent.primary : theme.border.subtle,
                  },
                ]}
              >
                <Text style={[styles.rangeTabText, { color: barRange === t.id ? '#FFF' : theme.text.tertiary }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        }
      >
        <BarChart data={barData} theme={theme} />
        <View style={styles.barLegend}>
          {[
            { color: theme.accent.secondary,       label: '100%' },
            { color: theme.accent.primary,          label: '≥60%' },
            { color: theme.accent.primary + '66',   label: '<60%' },
          ].map((l) => (
            <View key={l.label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: l.color }]} />
              <Text style={[styles.legendText, { color: theme.text.muted }]}>{l.label}</Text>
            </View>
          ))}
        </View>
      </SectionCard>

      {/* Heatmap */}
      <SectionCard title="30-Day Heatmap" subtitle="Overall completion density" theme={theme}>
        <HeatmapGrid data={heatmapData} theme={theme} />
        <View style={styles.heatmapLegend}>
          <Text style={[styles.heatmapLegendLabel, { color: theme.text.muted }]}>None</Text>
          {[0.2, 0.4, 0.6, 0.8, 1].map((v) => (
            <View
              key={v}
              style={[
                styles.heatmapLegendCell,
                { backgroundColor: theme.accent.primary, opacity: 0.2 + v * 0.8 },
              ]}
            />
          ))}
          <Text style={[styles.heatmapLegendLabel, { color: theme.text.muted }]}>All</Text>
        </View>
      </SectionCard>

      {/* Per-habit breakdown */}
      <SectionCard title="Habit Breakdown" subtitle="Sorted by 30-day rate" theme={theme}>
        {sortedHabits.length === 0 ? (
          <Text style={[styles.noHabits, { color: theme.text.muted }]}>No habits to show</Text>
        ) : (
          sortedHabits.map((habit, i) => (
            <HabitRow key={habit._id || habit.id} habit={habit} theme={theme} rank={i} />
          ))
        )}
      </SectionCard>

      {/* Category breakdown */}
      <SectionCard title="By Category" theme={theme}>
        <View style={styles.categoryBreakdown}>
          {Object.entries(
            habits.reduce((acc, h) => {
              if (!acc[h.category]) acc[h.category] = { count: 0, rate: 0 };
              acc[h.category].count++;
              acc[h.category].rate += getCompletionRate(h.completions, 30);
              return acc;
            }, {})
          ).map(([cat, { count, rate }]) => {
            const catTheme = theme.category[cat];
            const avgCatRate = Math.round((rate / count) * 100);
            return (
              <View key={cat} style={[styles.catBreakRow, { borderBottomColor: theme.border.subtle }]}>
                <View style={[styles.catBreakDot, { backgroundColor: catTheme?.dot }]} />
                <Text style={[styles.catBreakLabel, { color: theme.text.secondary }]}>
                  {catTheme?.label || cat}
                </Text>
                <Text style={[styles.catBreakCount, { color: theme.text.muted }]}>{count} habits</Text>
                <Text style={[styles.catBreakRate, { color: avgCatRate >= 70 ? theme.accent.secondary : theme.text.primary }]}>
                  {avgCatRate}%
                </Text>
              </View>
            );
          })}
        </View>
      </SectionCard>
    </Animated.ScrollView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.xl },

  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  pageTitle: { ...textPresets.h2 },
  scoreBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  scoreBadgeText: { ...textPresets.label, fontWeight: fontWeight.semibold },

  // Tiles
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statTile: {
    width: (screen.width - spacing.xl * 2 - spacing.sm * 3) / 4,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.sm,
    alignItems: 'center',
    gap: 2,
  },
  statIcon:  { fontSize: 18 },
  statValue: { ...textPresets.numericMd, fontSize: fontSize.xl },
  statLabel: { ...textPresets.caption, textAlign: 'center' },
  statSub:   { ...textPresets.caption, textAlign: 'center', fontSize: 9 },

  // Section card
  sectionCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionCardTitle: { ...textPresets.h5 },
  sectionCardSub:   { ...textPresets.labelSm },

  // Score
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  scoreCircleWrap: { alignItems: 'center', justifyContent: 'center' },
  scoreCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCircleNum:   { ...textPresets.numericMd, fontSize: fontSize['3xl'] },
  scoreCircleLabel: { ...textPresets.caption },
  scoreBreakdown:   { flex: 1, gap: spacing.sm },
  scoreBreakdownRow: { flexDirection: 'row', justifyContent: 'space-between' },
  scoreBreakdownLabel: { ...textPresets.bodySm },
  scoreBreakdownValue: { ...textPresets.label, fontWeight: fontWeight.bold },

  // Range tabs
  rangeTabs: { flexDirection: 'row', gap: spacing.xs },
  rangeTab: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  rangeTabText: { ...textPresets.caption, fontWeight: fontWeight.semibold },

  // Bar chart
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: BAR_CHART_HEIGHT + 32,
    gap: 3,
    paddingBottom: spacing.lg,
  },
  barWrapper: { flex: 1, alignItems: 'center', gap: 3 },
  barPercent: { fontSize: 7, fontWeight: fontWeight.bold },
  barTrack: {
    width: '100%',
    height: BAR_CHART_HEIGHT,
    borderRadius: radius.xs,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: { width: '100%', borderRadius: radius.xs },
  barDayLabel: { fontSize: 8, fontWeight: fontWeight.medium },
  barLegend: { flexDirection: 'row', gap: spacing.lg, justifyContent: 'flex-end' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { ...textPresets.caption },

  // Heatmap
  heatmapGrid: { gap: 4 },
  heatmapRow: { flexDirection: 'row', gap: 4 },
  heatmapCell: { borderRadius: 3 },
  heatmapDateRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  heatmapDate: { ...textPresets.caption },
  heatmapLegend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: spacing.md },
  heatmapLegendLabel: { ...textPresets.caption },
  heatmapLegendCell: { width: 12, height: 12, borderRadius: 2 },

  // Habit row
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  habitRowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.md },
  habitRowIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  habitRowInfo: { flex: 1, gap: 3 },
  habitRowName: { ...textPresets.label, fontWeight: fontWeight.semibold },
  habitRowMeta: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  habitRowStreak: { ...textPresets.caption, fontWeight: fontWeight.semibold },
  habitRowWeekly: { ...textPresets.caption },
  habitMiniTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 2 },
  habitMiniFill:  { height: 4, borderRadius: 2 },
  habitRowRight: { alignItems: 'flex-end', gap: 1 },
  habitRowRate: { ...textPresets.numericSm },
  habitRowRateLabel: { ...textPresets.caption },
  noHabits: { ...textPresets.body, textAlign: 'center', paddingVertical: spacing.xl },

  // Category breakdown
  categoryBreakdown: { gap: 0 },
  catBreakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    gap: spacing.sm,
  },
  catBreakDot: { width: 9, height: 9, borderRadius: 5 },
  catBreakLabel: { ...textPresets.body, flex: 1 },
  catBreakCount: { ...textPresets.bodySm },
  catBreakRate:  { ...textPresets.label, fontWeight: fontWeight.bold, minWidth: 38, textAlign: 'right' },
});

export default StatsScreen;