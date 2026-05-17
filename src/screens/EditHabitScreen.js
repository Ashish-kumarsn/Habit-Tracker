// src/screens/EditHabitScreen.js
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useHabits } from '../context/HabitContext';
import { CATEGORIES } from '../data/dummyHabits';
import { spacing, radius, layout } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';
import { formatTime } from '../utils/dateHelpers';

// ─── Shared constants (same as CustomModal for consistency) ───────────────────

const ICONS = [
  '⭐','🔥','💪','🧘','📚','💻','🏋️','🎯','☀️','🌙','🛏️','⏰',
  '📵','🍎','💧','🏃','✍️','🎵','🎨','🧠','❤️','💊','🥗','🧹',
  '🚴','🌿','🙏','💬','📖','🎤','🛡️','⚡','🌊','🏆','🗂️','🎉',
];

const COLORS = [
  '#7C6FF7','#2DE2A0','#FF6B8A','#FFB347','#4FC3F7',
  '#81C784','#FFA726','#F06292','#BA68C8','#FF7043',
  '#26C6DA','#D4E157','#EC407A','#42A5F5','#66BB6A',
];

const HOURS   = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = ['00', '15', '30', '45'];

// ─── Section label ────────────────────────────────────────────────────────────

const SLabel = ({ text, theme }) => (
  <Text style={[styles.sLabel, { color: theme.text.tertiary }]}>{text}</Text>
);

// ─── Back button ──────────────────────────────────────────────────────────────

const BackButton = ({ onPress, theme }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7}
    style={[styles.backBtn, { backgroundColor: theme.glass.bgStrong, borderColor: theme.border.default }]}>
    <Text style={[styles.backIcon, { color: theme.text.primary }]}>←</Text>
  </TouchableOpacity>
);

// ─── Icon picker row ──────────────────────────────────────────────────────────

const IconRow = ({ selected, onSelect, theme }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.iconRow}>
    {ICONS.map((ic) => {
      const active = selected === ic;
      return (
        <TouchableOpacity key={ic} onPress={() => onSelect(ic)} activeOpacity={0.7}
          style={[styles.iconCell, {
            backgroundColor: active ? theme.accent.primary + '33' : theme.glass.bg,
            borderColor: active ? theme.accent.primary : theme.border.subtle,
            borderWidth: active ? 2 : 1,
          }]}>
          <Text style={styles.iconEmoji}>{ic}</Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>
);

// ─── Color picker ─────────────────────────────────────────────────────────────

const ColorRow = ({ selected, onSelect, theme }) => (
  <View style={styles.colorGrid}>
    {COLORS.map((c) => {
      const active = selected === c;
      return (
        <TouchableOpacity key={c} onPress={() => onSelect(c)} activeOpacity={0.75}
          style={[styles.colorDot, { backgroundColor: c },
            active && { borderWidth: 3, borderColor: theme.text.primary, transform: [{ scale: 1.2 }] },
          ]} />
      );
    })}
  </View>
);

// ─── Category row ─────────────────────────────────────────────────────────────

const CategoryRow = ({ selected, onSelect, theme }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
    {CATEGORIES.map((cat) => {
      const ct = theme.category[cat.id];
      const active = selected === cat.id;
      return (
        <TouchableOpacity key={cat.id} onPress={() => onSelect(cat.id)} activeOpacity={0.75}
          style={[styles.catPill, {
            backgroundColor: active ? ct.bg : theme.glass.bg,
            borderColor: active ? ct.dot : theme.border.subtle,
            borderWidth: active ? 1.5 : 1,
          }]}>
          <View style={[styles.catDot, { backgroundColor: ct.dot }]} />
          <Text style={[styles.catText, { color: active ? ct.dot : theme.text.secondary }]}>
            {cat.icon} {cat.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>
);

// ─── Time picker ──────────────────────────────────────────────────────────────

const TimePick = ({ time, onChange, theme }) => {
  const [h, m] = time.split(':');
  const selH = parseInt(h, 10);
  const selM = m;
  const isPM = selH >= 12;

  return (
    <View style={styles.timeRow}>
      {/* Hour scroll */}
      <View style={[styles.timeCol, { backgroundColor: theme.bg.tertiary, borderColor: theme.border.default }]}>
        <ScrollView showsVerticalScrollIndicator={false} style={{ height: 130 }} contentContainerStyle={{ paddingVertical: 44 }}>
          {HOURS.map((hr) => {
            const active = hr === selH;
            return (
              <TouchableOpacity key={hr} onPress={() => onChange(`${String(hr).padStart(2,'0')}:${selM}`)}>
                <Text style={[styles.timeOpt, {
                  color: active ? theme.accent.primary : theme.text.tertiary,
                  fontWeight: active ? fontWeight.bold : fontWeight.regular,
                  fontSize: active ? fontSize.lg : fontSize.md,
                }]}>
                  {String(hr).padStart(2,'0')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <Text style={[styles.timeColLabel, { color: theme.text.muted }]}>HR</Text>
      </View>

      <Text style={[styles.timeSep, { color: theme.text.secondary }]}>:</Text>

      {/* Minute buttons */}
      <View style={[styles.timeCol, { backgroundColor: theme.bg.tertiary, borderColor: theme.border.default }]}>
        <View style={styles.minBtns}>
          {MINUTES.map((mn) => {
            const active = mn === selM;
            return (
              <TouchableOpacity key={mn} onPress={() => onChange(`${String(selH).padStart(2,'0')}:${mn}`)}
                style={[styles.minBtn, { backgroundColor: active ? theme.accent.primary : 'transparent' }]}>
                <Text style={[styles.minBtnText, { color: active ? '#FFF' : theme.text.tertiary }]}>{mn}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={[styles.timeColLabel, { color: theme.text.muted }]}>MIN</Text>
      </View>

      {/* AM / PM */}
      <View style={styles.ampm}>
        {['AM', 'PM'].map((p) => {
          const active = (p === 'AM' && !isPM) || (p === 'PM' && isPM);
          return (
            <TouchableOpacity key={p} activeOpacity={0.75}
              onPress={() => {
                let hr = selH;
                if (p === 'AM' && hr >= 12) hr -= 12;
                if (p === 'PM' && hr < 12)  hr += 12;
                onChange(`${String(hr).padStart(2,'0')}:${selM}`);
              }}
              style={[styles.ampmBtn, {
                backgroundColor: active ? theme.accent.primary + '33' : 'transparent',
                borderColor: active ? theme.accent.primary : theme.border.subtle,
              }]}>
              <Text style={[styles.ampmText, { color: active ? theme.accent.primary : theme.text.tertiary }]}>{p}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

// ─── Danger zone ──────────────────────────────────────────────────────────────

const DangerZone = ({ onDelete, theme }) => (
  <View style={[styles.dangerCard, { backgroundColor: theme.accent.tertiary + '10', borderColor: theme.accent.tertiary + '33' }]}>
    <Text style={[styles.dangerTitle, { color: theme.accent.tertiary }]}>Danger Zone</Text>
    <TouchableOpacity onPress={onDelete} activeOpacity={0.8}
      style={[styles.dangerBtn, { borderColor: theme.accent.tertiary + '66' }]}>
      <Text style={[styles.dangerBtnText, { color: theme.accent.tertiary }]}>🗑️  Delete This Habit</Text>
    </TouchableOpacity>
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const EditHabitScreen = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { addHabit, editHabit, deleteHabit } = useHabits();
  const insets = useSafeAreaInsets();

  // Route can supply an existing habit for editing, or nothing for create mode
  const existing = route?.params?.habit ?? null;
  const isEditing = !!existing;

  const [name,     setName]     = useState(existing?.name     || '');
  const [icon,     setIcon]     = useState(existing?.icon     || '⭐');
  const [color,    setColor]    = useState(existing?.color    || '#7C6FF7');
  const [category, setCategory] = useState(existing?.category || 'morning');
  const [time,     setTime]     = useState(existing?.time     || '08:00');

  const slideAnim = useRef(new Animated.Value(30)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
    ]).start();
  }, []);

  const canSave = name.trim().length > 0;

  const handleSave = useCallback(() => {
    if (!canSave) return;
    const data = { name: name.trim(), icon, color, category, time };
    if (isEditing) {
      editHabit(existing.id, data);
    } else {
      addHabit(data);
    }
    navigation?.goBack?.();
  }, [name, icon, color, category, time, isEditing, existing, addHabit, editHabit, navigation, canSave]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${existing?.name}"? This can't be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => { deleteHabit(existing.id); navigation?.goBack?.(); },
        },
      ]
    );
  }, [existing, deleteHabit, navigation]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.bg.primary }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Sticky header */}
      <View style={[
        styles.topBar,
        {
          paddingTop: insets.top + spacing.sm,
          backgroundColor: theme.bg.primary,
          borderBottomColor: theme.border.subtle,
        },
      ]}>
        <BackButton onPress={() => navigation?.goBack?.()} theme={theme} />
        <View style={styles.topBarCenter}>
          {/* Preview icon + name */}
          <View style={[styles.previewBubble, { backgroundColor: color + '22', borderColor: color + '55' }]}>
            <Text style={{ fontSize: 18 }}>{icon}</Text>
          </View>
          <Text style={[styles.topBarTitle, { color: theme.text.primary }]}>
            {isEditing ? 'Edit Habit' : 'New Habit'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          disabled={!canSave}
          activeOpacity={0.8}
          style={[styles.saveTopBtn, {
            backgroundColor: canSave ? theme.accent.primary : theme.bg.tertiary,
            opacity: canSave ? 1 : 0.45,
          }]}
        >
          <Text style={[styles.saveTopBtnText, { color: canSave ? '#FFF' : theme.text.muted }]}>
            {isEditing ? 'Save' : 'Add'}
          </Text>
        </TouchableOpacity>
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing['4xl'] },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={{ transform: [{ translateY: slideAnim }] }}>

          {/* Name */}
          <SLabel text="HABIT NAME" theme={theme} />
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Morning Run"
            placeholderTextColor={theme.text.muted}
            maxLength={40}
            autoFocus={!isEditing}
            style={[styles.nameInput, {
              backgroundColor: theme.bg.tertiary,
              borderColor: name ? theme.accent.primary + '66' : theme.border.default,
              color: theme.text.primary,
            }]}
          />
          <Text style={[styles.charCount, { color: theme.text.muted }]}>{name.length}/40</Text>

          {/* Icon */}
          <SLabel text="ICON" theme={theme} />
          <IconRow selected={icon} onSelect={setIcon} theme={theme} />

          {/* Color */}
          <SLabel text="ACCENT COLOR" theme={theme} />
          <ColorRow selected={color} onSelect={setColor} theme={theme} />

          {/* Preview card */}
          <View style={[styles.previewCard, {
            backgroundColor: color + '14',
            borderColor: color + '44',
          }]}>
            <View style={[styles.previewIconBig, { backgroundColor: color + '22' }]}>
              <Text style={{ fontSize: 26 }}>{icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.previewName, { color: theme.text.primary }]}>{name || 'Habit name'}</Text>
              <Text style={[styles.previewMeta, { color: theme.text.tertiary }]}>
                {theme.category[category]?.label || category} · {formatTime(time)}
              </Text>
            </View>
            <View style={[styles.previewCheck, { borderColor: color }]}>
              <Text style={[styles.previewCheckText, { color: color }]}>✓</Text>
            </View>
          </View>

          {/* Category */}
          <SLabel text="CATEGORY" theme={theme} />
          <CategoryRow selected={category} onSelect={setCategory} theme={theme} />

          {/* Time */}
          <SLabel text="REMINDER TIME" theme={theme} />
          <TimePick time={time} onChange={setTime} theme={theme} />

          {/* Danger zone — only in edit mode */}
          {isEditing && (
            <>
              <View style={[styles.divider, { backgroundColor: theme.border.subtle }]} />
              <DangerZone onDelete={handleDelete} theme={theme} />
            </>
          )}

        </Animated.View>
      </Animated.ScrollView>

      {/* Bottom save bar */}
      <View style={[
        styles.bottomBar,
        {
          backgroundColor: theme.bg.primary,
          borderTopColor: theme.border.subtle,
          paddingBottom: insets.bottom + spacing.md,
        },
      ]}>
        <TouchableOpacity
          onPress={handleSave}
          disabled={!canSave}
          activeOpacity={0.85}
          style={[styles.saveBtn, {
            backgroundColor: canSave ? theme.accent.primary : theme.bg.tertiary,
            opacity: canSave ? 1 : 0.5,
            ...( canSave ? theme.shadow.glow : {} ),
          }]}
        >
          <Text style={[styles.saveBtnText, { color: canSave ? '#FFF' : theme.text.muted }]}>
            {isEditing ? '✓  Save Changes' : '+ Add Habit'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Top bar
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingBottom: spacing.md,
    borderBottomWidth: 1, gap: spacing.sm,
  },
  topBarCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  topBarTitle:  { ...textPresets.h5 },
  backBtn: {
    width: 38, height: 38, borderRadius: radius.full,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  backIcon: { fontSize: 20, fontWeight: fontWeight.medium },
  previewBubble: {
    width: 34, height: 34, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  saveTopBtn: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  saveTopBtnText: { ...textPresets.buttonSm },

  // Scroll content
  scrollContent: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },

  // Labels
  sLabel: { ...textPresets.badge, marginTop: spacing.xl, marginBottom: spacing.sm },

  // Name input
  nameInput: {
    borderRadius: radius.lg, borderWidth: 1.5,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    ...textPresets.body, height: 52,
  },
  charCount: { ...textPresets.caption, textAlign: 'right', marginTop: spacing.xs },

  // Preview card
  previewCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    borderRadius: radius.lg, borderWidth: 1,
    padding: spacing.md, marginVertical: spacing.lg,
  },
  previewIconBig: {
    width: 48, height: 48, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  previewName: { ...textPresets.label, fontWeight: fontWeight.semibold },
  previewMeta: { ...textPresets.bodySm, marginTop: 2 },
  previewCheck: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  previewCheckText: { fontSize: fontSize.md, fontWeight: fontWeight.bold },

  // Icon picker
  iconRow: { gap: spacing.sm, paddingRight: spacing.md, paddingBottom: spacing.xs },
  iconCell: {
    width: 46, height: 46, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  iconEmoji: { fontSize: 22 },

  // Color
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingVertical: spacing.xs },
  colorDot:  { width: 32, height: 32, borderRadius: 16 },

  // Category
  catRow:  { gap: spacing.sm, paddingRight: spacing.md, paddingBottom: spacing.xs },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full },
  catDot:  { width: 7, height: 7, borderRadius: 4 },
  catText: { ...textPresets.labelSm },

  // Time
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  timeCol: {
    borderRadius: radius.lg, borderWidth: 1,
    overflow: 'hidden', flex: 1, height: 158,
    justifyContent: 'space-between',
  },
  timeColLabel: { ...textPresets.caption, textAlign: 'center', paddingBottom: spacing.sm },
  timeOpt: { textAlign: 'center', paddingVertical: 5, fontVariant: ['tabular-nums'] },
  timeSep: { ...textPresets.h3, fontWeight: fontWeight.bold, marginBottom: spacing.xl },
  minBtns: { flex: 1, justifyContent: 'space-around', alignItems: 'center', paddingVertical: spacing.sm },
  minBtn:  { paddingHorizontal: spacing.lg, paddingVertical: 6, borderRadius: radius.md, width: '80%', alignItems: 'center' },
  minBtnText: { ...textPresets.label, fontVariant: ['tabular-nums'] },
  ampm: { gap: spacing.sm },
  ampmBtn: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.md, borderWidth: 1, minWidth: 48, alignItems: 'center',
  },
  ampmText: { ...textPresets.label, fontWeight: fontWeight.semibold },

  // Divider
  divider: { height: 1, marginVertical: spacing['3xl'] },

  // Danger zone
  dangerCard: {
    borderRadius: radius.xl, borderWidth: 1,
    padding: spacing.lg, gap: spacing.md,
  },
  dangerTitle:   { ...textPresets.label, fontWeight: fontWeight.semibold },
  dangerBtn: {
    paddingVertical: spacing.md, borderRadius: radius.lg,
    borderWidth: 1, alignItems: 'center',
  },
  dangerBtnText: { ...textPresets.button },

  // Bottom bar
  bottomBar: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  saveBtn: {
    borderRadius: radius.xl, paddingVertical: spacing.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  saveBtnText: { ...textPresets.button, fontSize: fontSize.lg, color: '#FFF' },
});

export default EditHabitScreen;