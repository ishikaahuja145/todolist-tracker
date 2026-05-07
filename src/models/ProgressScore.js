const mongoose = require('mongoose');

const progressScoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: {
      type: Date,
      required: true,
      index: true
    },
    totalTasks: {
      type: Number,
      required: true,
      default: 0
    },
    completedTasks: {
      type: Number,
      required: true,
      default: 0
    },
    completionPercent: {
      type: Number,
      required: true,
      default: 0
    },
    scores: {
      fifty: {
        type: Number,
        default: 0
      },
      eighty: {
        type: Number,
        default: 0
      },
      hundred: {
        type: Number,
        default: 0
      }
    }
  },
  { timestamps: true }
);

progressScoreSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('ProgressScore', progressScoreSchema);
