
const mongoose = require('mongoose');

const SkillResultSchema = new mongoose.Schema(
  {
    skillName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        'programming',
        'frontend',
        'backend',
        'database',
        'tools',
        'other',
      ],
      default: 'other',
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    totalQuestions: {
      type: Number,
      default: 0,
    },

    correctAnswers: {
      type: Number,
      default: 0,
    },

    feedback: {
      type: String,
      default: '',
    },
  },
  { _id: true }
);

const SkillAssessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    skills: [SkillResultSchema],

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

SkillAssessmentSchema.index({ userId: 1, completedAt: -1 });

module.exports = mongoose.model(
  'SkillAssessment',
  SkillAssessmentSchema
);
