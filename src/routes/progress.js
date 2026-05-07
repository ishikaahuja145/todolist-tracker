const express = require('express');
const auth = require('../middleware/auth');
const ProgressScore = require('../models/ProgressScore');
const { refreshProgressForDate } = require('../utils/progress');
const { startOfDay, startOfMonth, endOfMonth } = require('../utils/dateRange');

const router = express.Router();

router.use(auth);

router.get('/summary', async (req, res) => {
  try {
    const selectedDate = req.query.date ? new Date(req.query.date) : new Date();
    const todayProgress = await refreshProgressForDate(req.user._id, selectedDate);
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);

    const monthlyScores = await ProgressScore.find({
      user: req.user._id,
      date: { $gte: monthStart, $lt: monthEnd }
    }).sort({ date: 1 });

    const totals = monthlyScores.reduce(
      (acc, progress) => {
        acc.fifty += progress.scores.fifty;
        acc.eighty += progress.scores.eighty;
        acc.hundred += progress.scores.hundred;
        return acc;
      },
      { fifty: 0, eighty: 0, hundred: 0 }
    );

    res.json({
      today: todayProgress,
      month: {
        start: monthStart,
        scores: monthlyScores,
        totals,
        totalScore: totals.fifty + totals.eighty + totals.hundred
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Could not load progress.' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const date = startOfDay(req.body.date || new Date());
    const progress = await refreshProgressForDate(req.user._id, date);
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Could not refresh progress.' });
  }
});

module.exports = router;
