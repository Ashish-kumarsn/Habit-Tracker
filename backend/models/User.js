const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    profile: {
      displayName: { type: String, default: 'Habit Hero' },
      avatarEmoji: { type: String, default: '🌱' },
    },
    settings: {
      isDark:               { type: Boolean, default: true },
      notificationsEnabled: { type: Boolean, default: true },
    },
    refreshToken: { type: String, default: null },
  },
  { timestamps: true }
);

// Compare password helper
UserSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model('User', UserSchema);