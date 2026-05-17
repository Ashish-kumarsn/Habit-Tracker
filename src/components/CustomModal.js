// src/components/CustomModal.js
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { CATEGORIES } from '../data/dummyHabits';
import { spacing, radius } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

// ─── Constants ───────────────────────────────────────────────────────────────

const COLORS = [
  '#7C6FF7','#2DE2A0','#FF6B8A','#FFB347','#4FC3F7',
  '#81C784','#FFA726','#F06292','#BA68C8','#FF7043',
  '#26C6DA','#D4E157','#EC407A','#42A5F5','#66BB6A',
];

const MINUTES = ['00', '15', '30', '45'];

const FREQUENCY_OPTIONS = [
  { id: 'daily',    label: 'Every Day' },
  { id: 'weekdays', label: 'Weekdays'  },
  { id: 'weekends', label: 'Weekends'  },
  { id: 'custom',   label: 'Custom'    },
];

const DAY_OPTIONS = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

// All 24 hours for the picker
const HOUR_LIST = Array.from({ length: 24 }, (_, i) => i);

// ─── Sub-components ──────────────────────────────────────────────────────────

const SectionLabel = ({ label, theme }) => (
  <Text style={[styles.sectionLabel, { color: theme.text.tertiary }]}>{label}</Text>
);

const ColorPicker = ({ selected, onSelect, theme }) => (
  <View style={styles.colorGrid}>
    {COLORS.map((color) => {
      const isSelected = selected === color;
      return (
        <TouchableOpacity
          key={color}
          onPress={() => onSelect(color)}
          style={[
            styles.colorDot,
            { backgroundColor: color },
            isSelected && {
              borderWidth: 3,
              borderColor: theme.text.primary,
              transform: [{ scale: 1.18 }],
            },
          ]}
          activeOpacity={0.7}
        />
      );
    })}
  </View>
);

const CategoryPicker = ({ selected, onSelect, theme }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.categoryRow}
  >
    {CATEGORIES.map((cat) => {
      const catTheme = theme.category[cat.id];
      const isSelected = selected === cat.id;
      return (
        <TouchableOpacity
          key={cat.id}
          onPress={() => onSelect(cat.id)}
          style={[
            styles.categoryPill,
            {
              backgroundColor: isSelected ? catTheme.bg : theme.glass.bg,
              borderColor: isSelected ? catTheme.dot : theme.border.subtle,
              borderWidth: isSelected ? 1.5 : 1,
            },
          ]}
          activeOpacity={0.7}
        >
          <View style={[styles.catDot, { backgroundColor: catTheme.dot }]} />
          <Text style={[styles.categoryText, { color: isSelected ? catTheme.dot : theme.text.secondary }]}>
            {cat.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>
);

const FrequencyPicker = ({ selected, onSelect, customDays, onCustomDaysChange, theme }) => (
  <View style={styles.frequencyWrap}>
    <View style={styles.frequencyRow}>
      {FREQUENCY_OPTIONS.map((opt) => {
        const isSelected = selected === opt.id;
        return (
          <TouchableOpacity
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={[
              styles.freqPill,
              {
                backgroundColor: isSelected ? theme.accent.primary : theme.glass.bg,
                borderColor: isSelected ? theme.accent.primary : theme.border.subtle,
                borderWidth: isSelected ? 1.5 : 1,
              },
            ]}
            activeOpacity={0.7}
          >
            <Text style={[styles.freqPillText, { color: isSelected ? '#FFF' : theme.text.secondary }]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>

    {selected === 'custom' && (
      <View style={styles.customDaysRow}>
        {DAY_OPTIONS.map(({ day, label }) => {
          const isActive = customDays.includes(day);
          return (
            <TouchableOpacity
              key={day}
              onPress={() => {
                const updated = isActive
                  ? customDays.filter(d => d !== day)
                  : [...customDays, day];
                onCustomDaysChange(updated);
              }}
              style={[
                styles.dayBtn,
                {
                  backgroundColor: isActive ? theme.accent.primary : theme.bg.tertiary,
                  borderColor: isActive ? theme.accent.primary : theme.border.default,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayBtnText, { color: isActive ? '#FFF' : theme.text.tertiary }]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    )}
  </View>
);

// ── Fixed Time Picker ─────────────────────────
// Uses simple TouchableOpacity buttons instead of
// nested ScrollView (which conflicts with outer ScrollView)
const TimePicker = ({ time, onChange, theme }) => {
  const [hour, minute] = time.split(':');
  const selectedHour = parseInt(hour, 10);
  const selectedMin  = minute;

  // Rows of hours: 0-7, 8-15, 16-23
  const hourRows = [
    HOUR_LIST.slice(0, 8),
    HOUR_LIST.slice(8, 16),
    HOUR_LIST.slice(16, 24),
  ];

  return (
    <View style={styles.timeWrap}>
      {/* Hour grid */}
      <Text style={[styles.timeSubLabel, { color: theme.text.tertiary }]}>HOUR</Text>
      <View style={styles.hourGrid}>
        {hourRows.map((row, ri) => (
          <View key={ri} style={styles.hourRow}>
            {row.map((h) => {
              const isSelected = h === selectedHour;
              return (
                <TouchableOpacity
                  key={h}
                  onPress={() => onChange(`${String(h).padStart(2, '0')}:${selectedMin}`)}
                  style={[
                    styles.hourBtn,
                    {
                      backgroundColor: isSelected ? theme.accent.primary : theme.bg.tertiary,
                      borderColor: isSelected ? theme.accent.primary : theme.border.default,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.hourBtnText, { color: isSelected ? '#FFF' : theme.text.tertiary }]}>
                    {String(h).padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {/* Minute picker */}
      <Text style={[styles.timeSubLabel, { color: theme.text.tertiary, marginTop: spacing.md }]}>MINUTE</Text>
      <View style={styles.minuteRow}>
        {MINUTES.map((m) => {
          const isSelected = m === selectedMin;
          return (
            <TouchableOpacity
              key={m}
              onPress={() => onChange(`${String(selectedHour).padStart(2, '0')}:${m}`)}
              style={[
                styles.minuteChip,
                {
                  backgroundColor: isSelected ? theme.accent.primary : theme.bg.tertiary,
                  borderColor: isSelected ? theme.accent.primary : theme.border.default,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text style={[styles.minuteChipText, { color: isSelected ? '#FFF' : theme.text.tertiary }]}>
                :{m}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selected time preview */}
      <View style={[styles.timePreview, { backgroundColor: theme.bg.tertiary, borderColor: theme.border.default }]}>
        <Text style={[styles.timePreviewText, { color: theme.accent.primary }]}>
          {String(selectedHour).padStart(2, '0')}:{selectedMin}
          {'  '}
          <Text style={{ color: theme.text.tertiary, fontSize: fontSize.sm }}>
            {selectedHour >= 12 ? 'PM' : 'AM'}
          </Text>
        </Text>
      </View>
    </View>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const CustomModal = ({ visible, onClose, editingHabit = null }) => {
  const { theme }                         = useTheme();
  const { addHabit, editHabit, deleteHabit } = useHabits();

  const isEditing = !!editingHabit;

  const [name,       setName]       = useState('');
  const [color,      setColor]      = useState('#7C6FF7');
  const [category,   setCategory]   = useState('morning');
  const [time,       setTime]       = useState('08:00');
  const [frequency,  setFrequency]  = useState('daily');
  const [customDays, setCustomDays] = useState([]);

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim    = useRef(new Animated.Value(600)).current;

  useEffect(() => {
    if (visible) {
      if (editingHabit) {
        setName(editingHabit.name            || '');
        setColor(editingHabit.color           || '#7C6FF7');
        setCategory(editingHabit.category     || 'morning');
        setTime(editingHabit.time             || '08:00');
        setFrequency(editingHabit.frequency   || 'daily');
        setCustomDays(editingHabit.customDays || []);
      } else {
        setName('');
        setColor('#7C6FF7');
        setCategory('morning');
        setTime('08:00');
        setFrequency('daily');
        setCustomDays([]);
      }
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.spring(sheetAnim,    { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(backdropAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.timing(sheetAnim,    { toValue: 600, duration: 260, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, editingHabit]);

  const handleSave = useCallback(() => {
    if (!name.trim()) return;
    if (frequency === 'custom' && customDays.length === 0) return;
    const data = { name, color, category, time, frequency, customDays };
    if (isEditing) {
      editHabit(editingHabit._id || editingHabit.id, data);
    } else {
      addHabit(data);
    }
    onClose();
  }, [name, color, category, time, frequency, customDays, isEditing, editingHabit, addHabit, editHabit, onClose]);

  // ── Delete with confirmation ──────────────────
  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${editingHabit?.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteHabit(editingHabit._id || editingHabit.id);
            onClose();
          },
        },
      ]
    );
  }, [editingHabit, deleteHabit, onClose]);

  const canSave = name.trim().length > 0 &&
    (frequency !== 'custom' || customDays.length > 0);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.bg.secondary,
              borderColor: theme.border.default,
              transform: [{ translateY: sheetAnim }],
            },
          ]}
        >
          {/* Handle bar */}
          <View style={[styles.handle, { backgroundColor: theme.border.strong }]} />

          {/* Title row */}
          <View style={styles.titleRow}>
            <View style={styles.titleLeft}>
              <View style={[styles.previewDot, { backgroundColor: color }]} />
              <Text style={[styles.sheetTitle, { color: theme.text.primary }]}>
                {isEditing ? 'Edit Habit' : 'New Habit'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.glass.bgStrong }]}>
              <Text style={[styles.closeIcon, { color: theme.text.tertiary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Name */}
            <SectionLabel label="HABIT NAME" theme={theme} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Morning Run"
              placeholderTextColor={theme.text.muted}
              maxLength={40}
              style={[
                styles.nameInput,
                {
                  backgroundColor: theme.bg.tertiary,
                  borderColor: name ? theme.accent.primary + '66' : theme.border.default,
                  color: theme.text.primary,
                },
              ]}
              autoFocus={!isEditing}
            />

            {/* Color */}
            <SectionLabel label="COLOR" theme={theme} />
            <ColorPicker selected={color} onSelect={setColor} theme={theme} />

            {/* Category */}
            <SectionLabel label="CATEGORY" theme={theme} />
            <CategoryPicker selected={category} onSelect={setCategory} theme={theme} />

            {/* Frequency */}
            <SectionLabel label="REPEAT" theme={theme} />
            <FrequencyPicker
              selected={frequency}
              onSelect={setFrequency}
              customDays={customDays}
              onCustomDaysChange={setCustomDays}
              theme={theme}
            />
            {frequency === 'custom' && customDays.length === 0 && (
              <Text style={[styles.customDaysHint, { color: theme.accent.tertiary }]}>
                Select at least one day
              </Text>
            )}

            {/* Time */}
            <SectionLabel label="REMINDER TIME" theme={theme} />
            <TimePicker time={time} onChange={setTime} theme={theme} />

            {/* Delete button — only shown when editing */}
            {isEditing && (
              <TouchableOpacity
                onPress={handleDelete}
                style={[styles.deleteBtn, { borderColor: theme.accent.tertiary + '60' }]}
                activeOpacity={0.8}
              >
                <Text style={[styles.deleteBtnText, { color: theme.accent.tertiary }]}>
                  Delete Habit
                </Text>
              </TouchableOpacity>
            )}

            <View style={{ height: spacing['3xl'] }} />
          </ScrollView>

          {/* Save button */}
          <View style={[styles.footer, { borderTopColor: theme.border.subtle }]}>
            <TouchableOpacity
              onPress={handleSave}
              disabled={!canSave}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: canSave ? theme.accent.primary : theme.bg.tertiary,
                  opacity: canSave ? 1 : 0.5,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.saveBtnText, { color: canSave ? '#FFF' : theme.text.muted }]}>
                {isEditing ? 'Save Changes' : 'Add Habit'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  keyboardView: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  sheet: {
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    borderWidth: 1,
    borderBottomWidth: 0,
    maxHeight: '92%',
    paddingTop: spacing.sm,
  },
  handle: {
    width: 40, height: 4,
    borderRadius: radius.full,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  titleLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  previewDot: { width: 18, height: 18, borderRadius: 9 },
  sheetTitle: { ...textPresets.h4 },
  closeBtn: {
    width: 34, height: 34, borderRadius: radius.full,
    alignItems: 'center', justifyContent: 'center',
  },
  closeIcon: { fontSize: fontSize.base, fontWeight: fontWeight.semibold },
  scrollContent: { paddingHorizontal: spacing.xl },
  sectionLabel: {
    ...textPresets.badge,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  nameInput: {
    borderRadius: radius.lg, borderWidth: 1.5,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    ...textPresets.body, height: 52,
  },
  // Color
  colorGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: spacing.md, paddingVertical: spacing.xs,
  },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  // Category
  categoryRow: { gap: spacing.sm, paddingRight: spacing.md, paddingBottom: spacing.xs },
  categoryPill: {
    flexDirection: 'row', alignItems: 'center',
    gap: spacing.xs, paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm, borderRadius: radius.full,
  },
  catDot: { width: 7, height: 7, borderRadius: 4 },
  categoryText: { ...textPresets.labelSm },
  // Frequency
  frequencyWrap: { gap: spacing.md },
  frequencyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  freqPill: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  freqPillText: { ...textPresets.labelSm, fontWeight: fontWeight.semibold },
  customDaysRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  dayBtn: {
    width: 40, height: 40, borderRadius: radius.full,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  dayBtnText: { ...textPresets.labelSm, fontWeight: fontWeight.semibold },
  customDaysHint: { ...textPresets.caption, marginTop: spacing.xs },
  // Time picker — new grid style
  timeWrap: { gap: spacing.xs },
  timeSubLabel: {
    ...textPresets.caption,
    letterSpacing: 1.2,
    marginBottom: spacing.xs,
  },
  hourGrid: { gap: spacing.xs },
  hourRow: { flexDirection: 'row', gap: spacing.xs },
  hourBtn: {
    flex: 1, height: 36, borderRadius: radius.md,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  hourBtnText: { ...textPresets.caption, fontVariant: ['tabular-nums'], fontWeight: fontWeight.semibold },
  minuteRow: { flexDirection: 'row', gap: spacing.sm },
  minuteChip: {
    flex: 1, height: 44, borderRadius: radius.lg,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  minuteChipText: { ...textPresets.label, fontVariant: ['tabular-nums'], fontWeight: fontWeight.bold },
  timePreview: {
    marginTop: spacing.sm, borderRadius: radius.lg,
    borderWidth: 1, paddingVertical: spacing.md,
    alignItems: 'center',
  },
  timePreviewText: { fontSize: fontSize['3xl'], fontWeight: fontWeight.bold, fontVariant: ['tabular-nums'] },
  // Delete button
  deleteBtn: {
    marginTop: spacing['3xl'],
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  deleteBtnText: { ...textPresets.button },
  // Footer
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? spacing['3xl'] : spacing.lg,
  },
  saveBtn: {
    borderRadius: radius.xl, paddingVertical: spacing.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  saveBtnText: { ...textPresets.button, fontSize: fontSize.lg },
});

export default CustomModal;