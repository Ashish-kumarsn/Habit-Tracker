const express = require('express');
const User    = require('../models/User');
const protect = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// ── GET current user ──────────────────────────
router.get('/me', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash -refreshToken');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── UPDATE settings / profile ─────────────────
router.patch('/me', async (req, res) => {
  try {
    const { displayName, avatarEmoji, isDark, notificationsEnabled } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (displayName  !== undefined) user.profile.displayName        = displayName;
    if (avatarEmoji  !== undefined) user.profile.avatarEmoji         = avatarEmoji;
    if (isDark       !== undefined) user.settings.isDark             = isDark;
    if (notificationsEnabled !== undefined)
      user.settings.notificationsEnabled = notificationsEnabled;

    await user.save();
    res.json({
      id:       user._id,
      email:    user.email,
      profile:  user.profile,
      settings: user.settings,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;