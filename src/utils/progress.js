const ProgressScore = require('../models/ProgressScore');
const Task = require('../models/Task');
const { startOfDay, endOfDay } = require('./dateRange');

const calculateScores = (completionPercent) => ({
  fifty: completionPercent >= 50 ? 10 : 0,
  eighty: completionPercent >= 80 ? 20 : 0,
  hundred: completionPercent === 100 ? 30 : 0
});

const refreshProgressForDate = async (userId, dateValue) => {
  const dayStart = startOfDay(dateValue);
  const dayEnd = endOfDay(dateValue);

  const [totalTasks, completedTasks] = await Promise.all([
    Task.countDocuments({ user: userId, dueDate: { $gte: dayStart, $lt: dayEnd } }),
    Task.countDocuments({ user: userId, dueDate: { $gte: dayStart, $lt: dayEnd }, completed: true })
  ]);

  const completionPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const scores = calculateScores(completionPercent);

  return ProgressScore.findOneAndUpdate(
    { user: userId, date: dayStart },
    {
      totalTasks,
      completedTasks,
      completionPercent,
      scores
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

module.exports = {
  calculateScores,
  refreshProgressForDate
};
