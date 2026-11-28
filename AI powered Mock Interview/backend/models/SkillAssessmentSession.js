
const mongoose = require('mongoose');

const AssessmentQuestionSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ['mcq', 'technical'],
      required: true,
    },

    question: {
      type: String,
      required: true,
    },

    options: {
      type: [String],
      default: [],
    },

    // Kept on the server; never send this field to the frontend.
    correctAnswer: {
      type: Number,
      default: null,
      select: false,
    },

    difficulty: {
      type: String,
      default: 'Intermediate',
    },
  },
  { _id: false }
);

const AssessmentSkillSchema = new mongoose.Schema(
  {
    skillName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: 'other',
    },

    questions: {
      type: [AssessmentQuestionSchema],
      default: [],
    },
  },
  { _id: false }
);

const SkillAssessmentSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    skills: {
      type: [AssessmentSkillSchema],
      required: true,
    },

    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Automatically remove expired assessment sessions.
SkillAssessmentSessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model(
  'SkillAssessmentSession',
  SkillAssessmentSessionSchema
);
