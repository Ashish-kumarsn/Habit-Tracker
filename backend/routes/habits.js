const express = require('express');
const Habit   = require('../models/Habit');
const protect = require('../middleware/auth');
const {
  getTodayKey,
  calculateStreak,
  calculateBestStreak,
  calcXPForCompletion,
} = require('../utils/habitHelpers');

const router = express.Router();
router.use(protect);

// ── Seed habits ───────────────────────────────
const SEED_HABITS = [
  { name: 'Wake up 6:30 AM', category: 'morning',  time: '06:30', color: '#FFB347', frequency: 'daily',    customDays: [] },
  { name: 'Make Bed',         category: 'morning',  time: '06:45', color: '#FFB347', frequency: 'daily',    customDays: [] },
  { name: 'Gym Workout',      category: 'fitness',  time: '07:00', color: '#FF6B8A', frequency: 'weekdays', customDays: [] },
  { name: 'Meditation',       category: 'mind',     time: '08:30', color: '#2DE2A0', frequency: 'daily',    customDays: [] },
  { name: 'Read (30 min)',     category: 'learning', time: '21:00', color: '#FFA726', frequency: 'daily',    customDays: [] },
  { name: 'Bed by 10 PM',     category: 'evening',  time: '22:00', color: '#7C6FF7', frequency: 'daily',    customDays: [] },
];

// ── Helper: serialize habit (Map → plain object) ──
const serialize = (h) => ({
  ...h.toObject(),
  completions: Object.fromEntries(h.completions),
});

// ── GET all habits ────────────────────────────
router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: 1 });
    res.json(habits.map(serialize));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── CREATE habit ──────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { name, category, time, color, frequency, customDays } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const habit = await Habit.create({
      userId:     req.userId,
      name:       name.trim(),
      category:   category   || 'morning',
      time:       time       || '08:00',
      color:      color      || '#7C6FF7',
      frequency:  frequency  || 'daily',
      customDays: customDays || [],
    });

    res.status(201).json(serialize(habit));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── UPDATE habit ──────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { name, category, time, color, frequency, customDays } = req.body;
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    if (name       !== undefined) habit.name       = name.trim();
    if (category   !== undefined) habit.category   = category;
    if (time       !== undefined) habit.time       = time;
    if (color      !== undefined) habit.color      = color;
    if (frequency  !== undefined) habit.frequency  = frequency;
    if (customDays !== undefined) habit.customDays = customDays;

    await habit.save();
    res.json(serialize(habit));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── DELETE habit ──────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── TOGGLE completion ─────────────────────────
router.post('/:id/toggle', async (req, res) => {
  try {
    const dateKey = req.body.dateKey || getTodayKey();
    const habit   = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const wasCompleted   = habit.completions.get(dateKey) || false;
    habit.completions.set(dateKey, !wasCompleted);

    const completionsObj = Object.fromEntries(habit.completions);
    const newStreak      = calculateStreak(completionsObj);
    const newBestStreak  = Math.max(habit.bestStreak || 0, calculateBestStreak(completionsObj));
    const xpDelta        = wasCompleted
      ? -calcXPForCompletion(habit.streak)
      :  calcXPForCompletion(newStreak);

    habit.streak     = newStreak;
    habit.bestStreak = newBestStreak;
    habit.xp         = Math.max(0, (habit.xp || 0) + xpDelta);

    await habit.save();
    res.json(serialize(habit));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── RESET to demo data ────────────────────────
router.post('/reset', async (req, res) => {
  try {
    await Habit.deleteMany({ userId: req.userId });
    const seeded     = await Habit.insertMany(
      SEED_HABITS.map(h => ({ ...h, userId: req.userId }))
    );
    res.json(seeded.map(serialize));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;