// src/screens/ProfileScreen.js
import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { spacing, radius, layout, screen } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';
import { XP_LEVELS } from '../data/dummyHabits';
import { getCompletionRate } from '../utils/habitHelpers';

// ─── XP Level Timeline ────────────────────────────────────────────────────────

const LevelTimeline = ({ levelInfo, totalXP, theme }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: levelInfo.progressToNext,
      tension: 60,
      friction: 12,
      delay: 300,
      useNativeDriver: false,
    }).start();
  }, [levelInfo.progressToNext]);

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.levelCard, { backgroundColor: theme.glass.bg, borderColor: theme.glass.border }]}>
      {/* Current level hero */}
      <View style={styles.levelHero}>
        <View style={[styles.levelIconWrap, { backgroundColor: theme.accent.primary + '22', borderColor: theme.accent.primary + '55' }]}>
          <Text style={styles.levelIconEmoji}>{levelInfo.icon}</Text>
        </View>
        <View style={styles.levelHeroInfo}>
          <Text style={[styles.levelTitle, { color: theme.text.primary }]}>{levelInfo.title}</Text>
          <Text style={[styles.levelNum, { color: theme.accent.primary }]}>Level {levelInfo.level}</Text>
          <Text style={[styles.levelXP, { color: theme.text.tertiary }]}>{totalXP.toLocaleString()} XP total</Text>
        </View>
        {levelInfo.nextLevel && (
          <View style={styles.nextLevelPreview}>
            <Text style={[styles.nextLevelLabel, { color: theme.text.muted }]}>Next</Text>
            <Text style={styles.nextLevelIcon}>{levelInfo.nextLevel.icon}</Text>
            <Text style={[styles.nextLevelName, { color: theme.text.tertiary }]}>{levelInfo.nextLevel.title}</Text>
          </View>
        )}
      </View>

      {/* XP progress bar */}
      {levelInfo.nextLevel && (
        <View style={styles.xpBarSection}>
          <View style={styles.xpBarLabels}>
            <Text style={[styles.xpBarLabel, { color: theme.text.tertiary }]}>
              {Math.round(levelInfo.progressToNext * 100)}% to Lv.{levelInfo.nextLevel.level}
            </Text>
            <Text style={[styles.xpBarLabel, { color: theme.accent.gold }]}>
              {levelInfo.xpForNext} XP needed
            </Text>
          </View>
          <View style={[styles.xpTrack, { backgroundColor: theme.bg.quaternary }]}>
            <Animated.View
              style={[
                styles.xpFill,
                {
                  width: barWidth,
                  backgroundColor: theme.accent.primary,
                },
              ]}
            />
            {/* Glow cap */}
            <Animated.View
              style={[
                styles.xpGlowCap,
                {
                  left: barWidth,
                  backgroundColor: theme.accent.primaryLight,
                  shadowColor: theme.accent.primary,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Level milestones */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.milestonesScroll} contentContainerStyle={styles.milestonesRow}>
        {XP_LEVELS.map((lvl) => {
          const isReached = totalXP >= lvl.xpRequired;
          const isCurrent = lvl.level === levelInfo.level;
          return (
            <View key={lvl.level} style={styles.milestone}>
              <View style={[
                styles.milestoneDot,
                {
                  backgroundColor: isReached ? theme.accent.primary : theme.bg.quaternary,
                  borderColor: isCurrent ? theme.accent.primaryLight : 'transparent',
                  borderWidth: isCurrent ? 2 : 0,
                },
              ]}>
                <Text style={{ fontSize: 10 }}>{lvl.icon}</Text>
              </View>
              <Text style={[styles.milestoneName, { color: isReached ? theme.text.secondary : theme.text.muted }]}>
                {lvl.title}
              </Text>
              <Text style={[styles.milestoneXP, { color: theme.text.muted }]}>
                {lvl.xpRequired >= 1000 ? `${lvl.xpRequired / 1000}k` : lvl.xpRequired}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

// ─── Stat Row ─────────────────────────────────────────────────────────────────

const StatRow = ({ icon, label, value, color, theme }) => (
  <View style={[styles.statRow, { borderBottomColor: theme.border.subtle }]}>
    <Text style={styles.statRowIcon}>{icon}</Text>
    <Text style={[styles.statRowLabel, { color: theme.text.secondary }]}>{label}</Text>
    <Text style={[styles.statRowValue, { color: color || theme.text.primary }]}>{value}</Text>
  </View>
);

// ─── Setting Row ──────────────────────────────────────────────────────────────

const SettingRow = ({ icon, label, sub, onPress, rightEl, theme, danger }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={[styles.settingRow, { borderBottomColor: theme.border.subtle }]}
  >
    <View style={[styles.settingIconWrap, { backgroundColor: danger ? theme.accent.tertiary + '22' : theme.glass.bgStrong }]}>
      <Text style={styles.settingIcon}>{icon}</Text>
    </View>
    <View style={styles.settingInfo}>
      <Text style={[styles.settingLabel, { color: danger ? theme.accent.tertiary : theme.text.primary }]}>{label}</Text>
      {sub ? <Text style={[styles.settingSub, { color: theme.text.muted }]}>{sub}</Text> : null}
    </View>
    {rightEl || <Text style={[styles.settingChevron, { color: theme.text.muted }]}>›</Text>}
  </TouchableOpacity>
);

// ─── Achievement Badge ────────────────────────────────────────────────────────

const Badge = ({ icon, label, unlocked, theme }) => (
  <View style={[
    styles.badge,
    {
      backgroundColor: unlocked ? theme.accent.primary + '18' : theme.bg.tertiary,
      borderColor: unlocked ? theme.accent.primary + '44' : theme.border.subtle,
      opacity: unlocked ? 1 : 0.45,
    },
  ]}>
    <Text style={[styles.badgeIcon, { opacity: unlocked ? 1 : 0.5 }]}>{icon}</Text>
    <Text style={[styles.badgeLabel, { color: unlocked ? theme.text.secondary : theme.text.muted }]} numberOfLines={2}>
      {label}
    </Text>
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const ProfileScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { habits, totalXP, levelInfo, totalCompletions, longestStreak, productivityScore, activeHabits, resetData } = useHabits();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 12, useNativeDriver: true }),
    ]).start();
  }, []);

  const avgRate = habits.length
    ? Math.round((habits.reduce((s, h) => s + getCompletionRate(h.completions, 30), 0) / habits.length) * 100)
    : 0;

  const perfectDays = habits.length
    ? (() => {
        const days = {};
        habits.forEach(h => {
          Object.entries(h.completions || {}).forEach(([d, v]) => {
            if (!days[d]) days[d] = { done: 0, total: 0 };
            days[d].total++;
            if (v) days[d].done++;
          });
        });
        return Object.values(days).filter(d => d.total > 0 && d.done === d.total).length;
      })()
    : 0;

  const handleReset = () => {
    Alert.alert(
      'Reset All Data',
      'This will restore all habits to their default demo state. Your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetData },
      ]
    );
  };

  // Achievements
  const achievements = [
    { icon: '🔥', label: '7-Day Streak',    unlocked: longestStreak >= 7   },
    { icon: '👑', label: '30-Day Streak',   unlocked: longestStreak >= 30  },
    { icon: '💯', label: '100 Completions', unlocked: totalCompletions >= 100 },
    { icon: '⚡', label: '500 XP',          unlocked: totalXP >= 500       },
    { icon: '🏆', label: '1000 XP',         unlocked: totalXP >= 1000      },
    { icon: '✨', label: 'Perfect Week',    unlocked: perfectDays >= 7     },
    { icon: '🌟', label: '10 Habits',       unlocked: habits.length >= 10  },
    { icon: '🎯', label: '90% Rate',        unlocked: avgRate >= 90        },
  ];

  return (
    <Animated.ScrollView
      style={[styles.screen, { backgroundColor: theme.bg.primary, opacity: fadeAnim }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.lg, paddingBottom: layout.tabBarHeight + spacing['3xl'] },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Page header */}
      <Animated.View style={[styles.pageHeader, { transform: [{ translateY: slideAnim }] }]}>
        <View>
          <Text style={[styles.pageTitle, { color: theme.text.primary }]}>Profile</Text>
          <Text style={[styles.pageSubtitle, { color: theme.text.tertiary }]}>Your journey & settings</Text>
        </View>
        <View style={[styles.avatarWrap, { backgroundColor: theme.accent.primary + '22', borderColor: theme.accent.primary + '55' }]}>
          <Text style={styles.avatarEmoji}>{levelInfo?.icon || '🌱'}</Text>
        </View>
      </Animated.View>

      {/* XP Level card */}
      <LevelTimeline levelInfo={levelInfo} totalXP={totalXP} theme={theme} />

      {/* All-time stats */}
      <View style={[styles.card, { backgroundColor: theme.glass.bg, borderColor: theme.glass.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text.primary }]}>All-Time Stats</Text>
        <StatRow icon="✅" label="Total Completions" value={totalCompletions.toLocaleString()} color={theme.accent.secondary} theme={theme} />
        <StatRow icon="🔥" label="Longest Streak"   value={`${longestStreak} days`}           color={theme.accent.gold}      theme={theme} />
        <StatRow icon="📊" label="30d Avg Rate"      value={`${avgRate}%`}                     color={theme.accent.primary}   theme={theme} />
        <StatRow icon="🌟" label="Perfect Days"      value={perfectDays}                       color={theme.accent.secondary} theme={theme} />
        <StatRow icon="💡" label="Active Habits"     value={`${activeHabits} / ${habits.length}`} theme={theme} />
        <StatRow icon="⚡" label="Productivity Score" value={`${productivityScore}/100`}        color={theme.accent.primary}   theme={theme} />
      </View>

      {/* Achievements */}
      <View style={[styles.card, { backgroundColor: theme.glass.bg, borderColor: theme.glass.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text.primary }]}>Achievements</Text>
        <View style={styles.badgeGrid}>
          {achievements.map((a) => (
            <Badge key={a.label} {...a} theme={theme} />
          ))}
        </View>
      </View>

      {/* Settings */}
      <View style={[styles.card, { backgroundColor: theme.glass.bg, borderColor: theme.glass.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text.primary }]}>Settings</Text>
        <SettingRow
          icon={isDark ? '☀️' : '🌙'}
          label="Theme"
          sub={isDark ? 'Dark mode active' : 'Light mode active'}
          onPress={toggleTheme}
          theme={theme}
          rightEl={
            <View style={[styles.themeToggle, { backgroundColor: isDark ? theme.accent.primary : theme.bg.quaternary }]}>
              <View style={[styles.themeToggleThumb, { left: isDark ? 18 : 2 }]} />
            </View>
          }
        />
        <SettingRow
          icon="🔔"
          label="Notifications"
          sub="Habit reminders"
          onPress={() => {}}
          theme={theme}
        />
        <SettingRow
          icon="📤"
          label="Export Data"
          sub="Coming soon"
          onPress={() => Alert.alert('Coming Soon', 'Export feature is in development.')}
          theme={theme}
        />
        <SettingRow
          icon="🗑️"
          label="Reset to Demo Data"
          sub="Restores default habits"
          onPress={handleReset}
          theme={theme}
          danger
        />
      </View>

      {/* App info */}
      <View style={styles.appInfo}>
        <Text style={[styles.appName, { color: theme.text.muted }]}>Habit Tracker</Text>
        <Text style={[styles.appVersion, { color: theme.text.muted }]}>v1.0.0 · Built with ❤️ in Expo Go</Text>
      </View>
    </Animated.ScrollView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen:   { flex: 1 },
  content:  { paddingHorizontal: spacing.xl },

  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  pageTitle:    { ...textPresets.h2 },
  pageSubtitle: { ...textPresets.bodySm, marginTop: 2 },
  avatarWrap: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
  },
  avatarEmoji: { fontSize: 28 },

  // Level card
  levelCard: {
    borderRadius: radius.xl, borderWidth: 1,
    padding: spacing.lg, marginBottom: spacing.lg,
    gap: spacing.lg,
  },
  levelHero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  levelIconWrap: {
    width: 64, height: 64, borderRadius: radius.xl,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5,
  },
  levelIconEmoji: { fontSize: 32 },
  levelHeroInfo:  { flex: 1, gap: 2 },
  levelTitle:     { ...textPresets.h4 },
  levelNum:       { ...textPresets.label, fontWeight: fontWeight.bold },
  levelXP:        { ...textPresets.caption },
  nextLevelPreview: { alignItems: 'center', gap: 2 },
  nextLevelLabel:   { ...textPresets.caption },
  nextLevelIcon:    { fontSize: 22 },
  nextLevelName:    { ...textPresets.caption },

  // XP bar
  xpBarSection: { gap: spacing.sm },
  xpBarLabels:  { flexDirection: 'row', justifyContent: 'space-between' },
  xpBarLabel:   { ...textPresets.labelSm },
  xpTrack: {
    height: 10, borderRadius: radius.full,
    overflow: 'hidden', position: 'relative',
  },
  xpFill: { height: '100%', borderRadius: radius.full },
  xpGlowCap: {
    position: 'absolute', top: -2,
    width: 14, height: 14, borderRadius: 7,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 6, elevation: 4,
  },

  // Milestones
  milestonesScroll: { marginTop: -spacing.xs },
  milestonesRow: { gap: spacing.lg, paddingRight: spacing.lg, alignItems: 'flex-start' },
  milestone: { alignItems: 'center', gap: spacing.xs, width: 58 },
  milestoneDot: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  milestoneName: { ...textPresets.caption, textAlign: 'center' },
  milestoneXP:   { fontSize: 9, fontWeight: fontWeight.medium, textAlign: 'center' },

  // Card
  card: {
    borderRadius: radius.xl, borderWidth: 1,
    padding: spacing.lg, marginBottom: spacing.lg,
  },
  cardTitle: { ...textPresets.h5, marginBottom: spacing.md },

  // Stat row
  statRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1, gap: spacing.md,
  },
  statRowIcon:  { fontSize: 18, width: 26 },
  statRowLabel: { ...textPresets.body, flex: 1 },
  statRowValue: { ...textPresets.label, fontWeight: fontWeight.bold },

  // Badge grid
  badgeGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm,
  },
  badge: {
    width: (screen.width - spacing.xl * 2 - spacing.lg * 2 - spacing.sm * 3) / 4,
    borderRadius: radius.lg, borderWidth: 1,
    padding: spacing.sm, alignItems: 'center', gap: spacing.xs,
    minHeight: 72,
  },
  badgeIcon:  { fontSize: 22 },
  badgeLabel: { ...textPresets.caption, textAlign: 'center', lineHeight: 14 },

  // Setting row
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: spacing.md, borderBottomWidth: 1, gap: spacing.md,
  },
  settingIconWrap: {
    width: 36, height: 36, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  settingIcon:    { fontSize: 18 },
  settingInfo:    { flex: 1 },
  settingLabel:   { ...textPresets.body, fontWeight: fontWeight.medium },
  settingSub:     { ...textPresets.caption, marginTop: 1 },
  settingChevron: { fontSize: 22, fontWeight: fontWeight.light },

  // Theme toggle pill
  themeToggle: {
    width: 42, height: 24, borderRadius: 12, justifyContent: 'center',
  },
  themeToggleThumb: {
    position: 'absolute', width: 20, height: 20,
    borderRadius: 10, backgroundColor: '#FFFFFF',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2, shadowRadius: 2, elevation: 2,
  },

  // App info
  appInfo: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.lg },
  appName:    { ...textPresets.label, fontWeight: fontWeight.semibold },
  appVersion: { ...textPresets.caption },
});

export default ProfileScreen;