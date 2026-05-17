// src/components/ProgressCard.js
// ─────────────────────────────────────────────
// Animated completion ring card +
// Productivity score + analytics mini-cards
// ─────────────────────────────────────────────

import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { getScoreLabel } from '../utils/habitHelpers';
import { spacing, radius, layout } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

const { width: SCREEN_W } = Dimensions.get('window');

// ── Animated SVG Circle wrapper ───────────────
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ── Ring constants ────────────────────────────
const RING_SIZE   = layout.ringSize;        // 140
const STROKE      = layout.ringStrokeWidth; // 14
const RADIUS      = (RING_SIZE - STROKE) / 2;
const CIRCUMF     = 2 * Math.PI * RADIUS;

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
const ProgressCard = () => {
  const { theme } = useTheme();
  const {
    todayProgress,
    productivityScore,
    totalXP,
    levelInfo,
    longestStreak,
    totalCompletions,
    activeHabits,
    habits,
  } = useHabits();

  const percent = todayProgress.percent / 100; // 0–1
  const scoreInfo = getScoreLabel(productivityScore);

  // ── Ring animation ────────────────────────────
  const ringAnim = useRef(new Animated.Value(0)).current;
  const scoreAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: 200,
        useNativeDriver: true,
      }),
      Animated.timing(ringAnim, {
        toValue: percent,
        duration: 1200,
        delay: 300,
        useNativeDriver: false,
      }),
      Animated.timing(scoreAnim, {
        toValue: productivityScore,
        duration: 1000,
        delay: 400,
        useNativeDriver: false,
      }),
    ]).start();
  }, [percent, productivityScore]);

  // Stroke-dashoffset drives the ring fill
  const strokeDashoffset = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMF, 0],
  });

  // ── Analytics mini-cards data ─────────────────
  const miniCards = useMemo(() => [
    {
      label: 'Score',
      value: `${productivityScore}`,
      suffix: '',
      icon: scoreInfo.emoji,
      color: theme.accent.primary,
    },
    {
      label: 'Total XP',
      value: totalXP >= 1000
        ? `${(totalXP / 1000).toFixed(1)}k`
        : `${totalXP}`,
      suffix: '',
      icon: '⚡',
      color: theme.accent.gold,
    },
    {
      label: 'Best Streak',
      value: `${longestStreak}`,
      suffix: 'd',
      icon: '🔥',
      color: theme.accent.tertiary,
    },
    {
      label: 'Completions',
      value: `${totalCompletions}`,
      suffix: '',
      icon: '✅',
      color: theme.accent.secondary,
    },
  ], [productivityScore, totalXP, longestStreak, totalCompletions, theme]);

  return (
    <Animated.View style={{ opacity: fadeAnim }}>

      {/* ── Main Ring Card ─────────────────────── */}
      <View
        style={[
          styles.ringCard,
          {
            backgroundColor: theme.bg.secondary,
            borderColor: theme.border.subtle,
            ...theme.shadow.md,
          },
        ]}
      >
        {/* Gradient bg accent */}
        <View
          style={[
            styles.cardAccent,
            { backgroundColor: theme.accent.primary + '0D' },
          ]}
        />

        <View style={styles.ringRow}>

          {/* ── Completion Ring ─────────────────── */}
          <View style={styles.ringWrapper}>
            <Svg
              width={RING_SIZE}
              height={RING_SIZE}
              style={styles.svg}
            >
              <Defs>
                <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor={theme.accent.primary} />
                  <Stop offset="100%" stopColor={theme.accent.secondary} />
                </LinearGradient>
              </Defs>

              {/* Background track */}
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={theme.bg.tertiary}
                strokeWidth={STROKE}
              />

              {/* Animated progress arc */}
              <AnimatedCircle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="url(#ringGrad)"
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={CIRCUMF}
                strokeDashoffset={strokeDashoffset}
                // Start from top (12 o'clock)
                transform={`rotate(-90, ${RING_SIZE / 2}, ${RING_SIZE / 2})`}
              />
            </Svg>

            {/* Center text */}
            <View style={styles.ringCenter}>
              <Text style={[styles.ringPercent, { color: theme.text.primary }]}>
                {todayProgress.percent}
                <Text style={[styles.ringPercentSign, { color: theme.text.secondary }]}>%</Text>
              </Text>
              <Text style={[styles.ringSubLabel, { color: theme.text.tertiary }]}>
                Today
              </Text>
            </View>
          </View>

          {/* ── Right Stats ─────────────────────── */}
          <View style={styles.rightStats}>

            <Text style={[styles.statSectionLabel, { color: theme.text.tertiary }]}>
              TODAY'S PROGRESS
            </Text>

            {/* Habits done count */}
            <View style={styles.habitCountRow}>
              <Text style={[styles.habitCountNum, { color: theme.text.primary }]}>
                {todayProgress.completed}
              </Text>
              <Text style={[styles.habitCountDivider, { color: theme.text.tertiary }]}>
                /
              </Text>
              <Text style={[styles.habitCountTotal, { color: theme.text.secondary }]}>
                {todayProgress.total}
              </Text>
            </View>
            <Text style={[styles.habitCountLabel, { color: theme.text.tertiary }]}>
              habits done
            </Text>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: theme.border.subtle }]} />

            {/* Score */}
            <Text style={[styles.statSectionLabel, { color: theme.text.tertiary }]}>
              PRODUCTIVITY
            </Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreEmoji}>{scoreInfo.emoji}</Text>
              <View>
                <Text style={[styles.scoreName, { color: theme.text.primary }]}>
                  {scoreInfo.label}
                </Text>
                <Text style={[styles.scoreNum, { color: theme.accent.primary }]}>
                  {productivityScore} / 100
                </Text>
              </View>
            </View>

            {/* Level progress bar */}
            <View style={styles.levelRow}>
              <Text style={[styles.levelLabel, { color: theme.text.tertiary }]}>
                {levelInfo?.icon} Lv.{levelInfo?.level}
              </Text>
              <Text style={[styles.levelXP, { color: theme.accent.gold }]}>
                +{levelInfo?.xpForNext ?? 0} XP to next
              </Text>
            </View>
            <View style={[styles.xpTrack, { backgroundColor: theme.bg.tertiary }]}>
              <View
                style={[
                  styles.xpFill,
                  {
                    backgroundColor: theme.accent.gold,
                    width: `${Math.round((levelInfo?.progressToNext ?? 0) * 100)}%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* ── Mini Analytics Cards ──────────────── */}
      <View style={styles.miniCardsRow}>
        {miniCards.map((card) => (
          <MiniCard key={card.label} card={card} theme={theme} />
        ))}
      </View>
    </Animated.View>
  );
};

// ── Mini analytics card ───────────────────────
const MiniCard = ({ card, theme }) => (
  <View
    style={[
      styles.miniCard,
      {
        backgroundColor: theme.bg.secondary,
        borderColor: theme.border.subtle,
        ...theme.shadow.sm,
      },
    ]}
  >
    <Text style={styles.miniIcon}>{card.icon}</Text>
    <Text style={[styles.miniValue, { color: card.color }]}>
      {card.value}
      {card.suffix
        ? <Text style={[styles.miniSuffix, { color: theme.text.tertiary }]}>{card.suffix}</Text>
        : null}
    </Text>
    <Text style={[styles.miniLabel, { color: theme.text.tertiary }]}>
      {card.label}
    </Text>
  </View>
);

// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  // ── Ring Card ─────────────────────────────────
  ringCard: {
    marginHorizontal: spacing.xl,
    borderRadius: radius.xxl,
    borderWidth: 1,
    padding: spacing.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  cardAccent: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
  },

  // ── Ring ──────────────────────────────────────
  ringWrapper: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercent: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.black,
    lineHeight: 34,
  },
  ringPercentSign: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
  },
  ringSubLabel: {
    ...textPresets.caption,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 2,
  },

  // ── Right Stats ───────────────────────────────
  rightStats: {
    flex: 1,
  },
  statSectionLabel: {
    ...textPresets.caption,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  habitCountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    marginBottom: 2,
  },
  habitCountNum: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.black,
    lineHeight: 38,
  },
  habitCountDivider: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    marginBottom: 4,
  },
  habitCountTotal: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.medium,
    marginBottom: 4,
  },
  habitCountLabel: {
    ...textPresets.labelSm,
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    marginBottom: spacing.md,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  scoreEmoji: {
    fontSize: 22,
  },
  scoreName: {
    ...textPresets.label,
    fontWeight: fontWeight.semibold,
  },
  scoreNum: {
    ...textPresets.labelSm,
    marginTop: 1,
  },

  // ── XP Bar ────────────────────────────────────
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  levelLabel: {
    ...textPresets.caption,
  },
  levelXP: {
    ...textPresets.caption,
    fontWeight: fontWeight.semibold,
  },
  xpTrack: {
    height: 4,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: radius.full,
    minWidth: 4,
  },

  // ── Mini Cards ────────────────────────────────
  miniCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  miniCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  miniIcon: {
    fontSize: 18,
    marginBottom: spacing.xs,
  },
  miniValue: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.black,
    lineHeight: 26,
  },
  miniSuffix: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  miniLabel: {
    ...textPresets.caption,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default ProgressCard;