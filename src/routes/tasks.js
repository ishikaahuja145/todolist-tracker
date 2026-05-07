const express = require('express');
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const { refreshProgressForDate } = require('../utils/progress');
const { startOfDay, endOfDay, startOfMonth, endOfMonth } = require('../utils/dateRange');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { view = 'day', date = new Date().toISOString() } = req.query;
    const selectedDate = new Date(date);
    const rangeStart = view === 'month' ? startOfMonth(selectedDate) : startOfDay(selectedDate);
    const rangeEnd = view === 'month' ? endOfMonth(selectedDate) : endOfDay(selectedDate);

    const tasks = await Task.find({
      user: req.user._id,
      dueDate: { $gte: rangeStart, $lt: rangeEnd }
    }).sort({ dueDate: 1, createdAt: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Could not load tasks.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, notes = '', dueDate } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({ message: 'Title and due date are required.' });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      notes,
      dueDate: new Date(dueDate)
    });

    await refreshProgressForDate(req.user._id, task.dueDate);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Could not create task.' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const existingTask = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const previousDate = existingTask.dueDate;
    const allowedUpdates = ['title', 'notes', 'dueDate', 'completed'];
    allowedUpdates.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        existingTask[field] = field === 'dueDate' ? new Date(req.body[field]) : req.body[field];
      }
    });

    await existingTask.save();
    await refreshProgressForDate(req.user._id, previousDate);
    await refreshProgressForDate(req.user._id, existingTask.dueDate);

    res.json(existingTask);
  } catch (error) {
    res.status(500).json({ message: 'Could not update task.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    await refreshProgressForDate(req.user._id, task.dueDate);
    res.json({ message: 'Task deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Could not delete task.' });
  }
});

module.exports = router;
