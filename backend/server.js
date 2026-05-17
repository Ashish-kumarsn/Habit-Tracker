const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
require('dotenv').config();

const authRoutes   = require('./routes/auth');
const habitRoutes  = require('./routes/habits');
const userRoutes   = require('./routes/user');

const app = express();

// ── Middleware ────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────
app.use('/api/auth',   authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/user',   userRoutes);

// ── Health check ──────────────────────────────
app.get('/', (req, res) => res.json({ status: 'HabitFlow API running' }));

// ── Connect DB + Start ────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });