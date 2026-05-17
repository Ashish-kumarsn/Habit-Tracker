const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name:       { type: String, required: true, trim: true },
    category:   { type: String, default: 'morning' },
    time:       { type: String, default: '08:00' },
    icon:       { type: String, default: '' },
    color:      { type: String, default: '#7C6FF7' },
    streak:     { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    xp:         { type: Number, default: 0 },

    // ── Recurring schedule ────────────────────
    // 'daily'    → every day
    // 'weekdays' → Mon–Fri
    // 'weekends' → Sat–Sun
    // 'custom'   → specific days chosen by user
    frequency:  {
      type:    String,
      enum:    ['daily', 'weekdays', 'weekends', 'custom'],
      default: 'daily',
    },
    // Used only when frequency === 'custom'
    // 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
    customDays: {
      type:    [Number],
      default: [],
    },

    // completions stored as { "YYYY-MM-DD": true/false }
    completions: { type: Map, of: Boolean, default: {} },
    createdAt:   { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Habit', HabitSchema);