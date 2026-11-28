const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema({
  questionText: { type: String },
  answerText: { type: String, default: '' },
  score: { type: Number, default: 0, min: 0, max: 10 },
  evaluation: { type: String, default: '' },
  strengthPoints: [{ type: String }],
  weakPoints: [{ type: String }],
  difficultyBefore: { type: Number },
  difficultyAfter: { type: Number },
  skipped: { type: Boolean, default: false },
  repeated: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
});

const QuestionSchema = new mongoose.Schema({
  questionText: { type: String },
  difficulty: { type: Number, min: 1, max: 5 },
  questionNumber: { type: Number },
});

const FinalReportSchema = new mongoose.Schema({
  overallScore: { type: Number },
  totalAnswered: { type: Number },
  totalSkipped: { type: Number },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  recommendations: [{ type: String }],
  difficultyProgression: [{ type: Number }],
  scoreProgression: [{ type: Number }],
  summary: { type: String },
  generatedAt: { type: Date },
});

const InterviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    topic: { type: String, required: true },
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
    resumeProfile: {
      skills: [{ type: String }],
      experience: { type: String, default: '' },
      summary: { type: String, default: '' },
      suggestedTopics: [{ type: String }],
    },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
    difficulty: { type: Number, min: 1, max: 5, default: 3 },
    questions: [QuestionSchema],
    answers: [AnswerSchema],
    currentQuestionIndex: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 10 },
    askedQuestions: [{ type: String }],
    finalReport: FinalReportSchema,
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', InterviewSchema);
