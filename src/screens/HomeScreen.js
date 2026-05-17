// src/screens/HomeScreen.js
import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Animated,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme }  from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import Header        from '../components/Header';
import ProgressCard  from '../components/ProgressCard';
import HabitCard     from '../components/HabitCard';
import FloatingButton from '../components/FloatingButton';
import CustomModal   from '../components/CustomModal';
import { spacing, radius, layout, zIndex } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';
import { CATEGORIES } from '../data/dummyHabits';
import { sortHabits, filterByCategory, isScheduledToday } from '../utils/habitHelpers';

// ─── Constants ────────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { id: 'time',       label: 'Time'     },
  { id: 'streak',     label: 'Streak'   },
  { id: 'completion', label: 'Rate'     },
  { id: 'category',   label: 'Category' },
];

// ─── Filter bar ───────────────────────────────────────────────────────────────

const FilterBar = ({ activeCategory, onCategoryChange, activeSort, onSortChange, theme }) => {
  const allCategories = [{ id: null, label: 'All' }, ...CATEGORIES];

  return (
    <View style={styles.filterSection}>
      {/* Category chips */}
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {allCategories.map((cat) => {
          const isActive = activeCategory === cat.id;
          const catTheme = cat.id ? theme.category[cat.id] : null;
          return (
            <TouchableOpacity
              key={String(cat.id)}
              onPress={() => onCategoryChange(isActive ? null : cat.id)}
              activeOpacity={0.75}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive
                    ? (catTheme ? catTheme.bg : theme.accent.primary + '22')
                    : theme.glass.bg,
                  borderColor: isActive
                    ? (catTheme ? catTheme.dot : theme.accent.primary)
                    : theme.border.subtle,
                  borderWidth: isActive ? 1.5 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color: isActive
                      ? (catTheme ? catTheme.dot : theme.accent.primary)
                      : theme.text.secondary,
                  },
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Animated.ScrollView>

      {/* Sort chips */}
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {SORT_OPTIONS.map((opt) => {
          const isActive = activeSort === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              onPress={() => onSortChange(opt.id)}
              activeOpacity={0.75}
              style={[
                styles.sortChip,
                {
                  backgroundColor: isActive ? theme.accent.primary + '22' : 'transparent',
                  borderColor: isActive ? theme.accent.primary : theme.border.subtle,
                  borderWidth: isActive ? 1.5 : 1,
                },
              ]}
            >
              <Text style={[styles.sortChipText, { color: isActive ? theme.accent.primary : theme.text.tertiary }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
};

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ theme, onAdd }) => (
  <View style={styles.emptyContainer}>
    <Text style={[styles.emptyTitle, { color: theme.text.primary }]}>No habits yet</Text>
    <Text style={[styles.emptySubtitle, { color: theme.text.tertiary }]}>
      Tap the + button to build your first habit
    </Text>
    <TouchableOpacity
      onPress={onAdd}
      activeOpacity={0.8}
      style={[styles.emptyBtn, { backgroundColor: theme.accent.primary }]}
    >
      <Text style={styles.emptyBtnText}>Add First Habit</Text>
    </TouchableOpacity>
  </View>
);

// ─── Section header ───────────────────────────────────────────────────────────

const ListSectionHeader = ({ count, filtered, theme }) => (
  <View style={styles.listHeader}>
    <Text style={[styles.listHeaderTitle, { color: theme.text.primary }]}>
      Today's Habits
    </Text>
    <View style={[styles.listHeaderBadge, { backgroundColor: theme.glass.bgStrong }]}>
      <Text style={[styles.listHeaderCount, { color: theme.text.secondary }]}>
        {filtered ? `${count} filtered` : `${count} total`}
      </Text>
    </View>
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const HomeScreen = ({ navigation }) => {
  const { theme }                          = useTheme();
  const { habits, isLoading, toggleCompletion } = useHabits();
  const insets                             = useSafeAreaInsets();

  const [modalVisible,   setModalVisible]   = useState(false);
  const [editingHabit,   setEditingHabit]   = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeSort,     setActiveSort]     = useState('time');
  const [refreshing,     setRefreshing]     = useState(false);

  const scrollY = useRef(new Animated.Value(0)).current;

  // Filter to today's scheduled habits, then by category, then sort
  const displayHabits = useMemo(() => {
    const todayHabits = habits.filter(isScheduledToday);
    const filtered    = filterByCategory(todayHabits, activeCategory);
    return sortHabits(filtered, activeSort);
  }, [habits, activeCategory, activeSort]);

  const handleAdd = useCallback(() => {
    setEditingHabit(null);
    setModalVisible(true);
  }, []);

  const handleEdit = useCallback((habit) => {
    setEditingHabit(habit);
    setModalVisible(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setModalVisible(false);
    setEditingHabit(null);
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const headerBorderOpacity = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const renderItem = useCallback(
    ({ item, index }) => (
      <HabitCard
        habit={item}
        onToggle={() => toggleCompletion(item._id || item.id)}
        onEdit={() => handleEdit(item)}
        index={index}
      />
    ),
    [toggleCompletion, handleEdit]
  );

  const keyExtractor = useCallback((item) => item._id || item.id, []);

  const ListHeader = useMemo(
    () => (
      <View>
        <Header onProfilePress={() => navigation?.navigate?.('Profile')} />
        <ProgressCard />
        <FilterBar
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          activeSort={activeSort}
          onSortChange={setActiveSort}
          theme={theme}
        />
        <ListSectionHeader
          count={displayHabits.length}
          filtered={!!activeCategory}
          theme={theme}
        />
      </View>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeCategory, activeSort, displayHabits.length, theme]
  );

  const ListEmpty = useMemo(
    () => !isLoading ? <EmptyState theme={theme} onAdd={handleAdd} /> : null,
    [isLoading, theme, handleAdd]
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg.primary, paddingTop: insets.top }]}>
      {/* Sticky scroll border */}
      <Animated.View
        style={[styles.scrollBorder, { borderBottomColor: theme.border.subtle, opacity: headerBorderOpacity }]}
        pointerEvents="none"
      />

      <Animated.FlatList
        data={displayHabits}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={[styles.listContent, { paddingBottom: layout.tabBarHeight + 80 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.accent.primary}
            colors={[theme.accent.primary]}
          />
        }
      />

      <FloatingButton onPress={handleAdd} visible={!modalVisible} />

      <CustomModal
        visible={modalVisible}
        onClose={handleModalClose}
        editingHabit={editingHabit}
      />
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen:    { flex: 1 },
  scrollBorder: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 1, borderBottomWidth: 1, zIndex: zIndex.card,
  },
  listContent: { flexGrow: 1 },
  // Filter bar
  filterSection: { gap: spacing.sm, marginBottom: spacing.sm },
  filterRow: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  filterChip: {
    flexDirection: 'row', alignItems: 'center',
    gap: spacing.xs, paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, borderRadius: radius.full,
  },
  filterChipText: { ...textPresets.labelSm, fontWeight: fontWeight.semibold },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  sortChipText: { ...textPresets.labelSm },
  // Section header
  listHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  listHeaderTitle: { ...textPresets.h5 },
  listHeaderBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
  },
  listHeaderCount: { ...textPresets.labelSm },
  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingTop: spacing['4xl'],
    paddingHorizontal: spacing['4xl'],
  },
  emptyTitle: {
    ...textPresets.h4,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...textPresets.body,
    textAlign: 'center',
    marginBottom: spacing['3xl'],
    lineHeight: 22,
  },
  emptyBtn: {
    paddingHorizontal: spacing['3xl'],
    paddingVertical: spacing.lg,
    borderRadius: radius.xl,
  },
  emptyBtnText: { ...textPresets.button, color: '#FFF' },
});

export default HomeScreen;