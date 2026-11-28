
const mongoose = require('mongoose');

const RoadmapItemSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: [
        'technology',
        'project',
        'certification',
        'interview',
        'communication',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const ReadinessSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    candidateType: {
      type: String,
      enum: ['fresher', 'internship', 'experienced'],
      default: 'fresher',
    },

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },

    componentScores: {
      resume: { type: Number, min: 0, max: 100, default: null },
      interview: { type: Number, min: 0, max: 100, default: null },
      skills: { type: Number, min: 0, max: 100, default: null },
    },

    classification: {
      type: String,
      enum: [
        'Placement Ready',
        'Needs Improvement',
        'High Potential Candidate',
        'Assessment Incomplete',
      ],
      default: 'Assessment Incomplete',
    },

    strengths: [{ type: String }],
    weakAreas: [{ type: String }],
    missingSkills: [{ type: String }],

    aiAnalysis: {
    summary: {
        type: String,
        default: '',
    },
    resumeAnalysis: {
        type: String,
        default: '',
    },
    interviewAnalysis: {
        type: String,
        default: '',
    },
    skillAnalysis: {
        type: String,
        default: '',
    },
    communicationGaps: {
        type: [String],
        default: [],
    },
    },

    roadmap: [RoadmapItemSchema],

    recommendations: [{ type: String }],

    assessmentStatus: {
      type: String,
      enum: ['incomplete', 'completed'],
      default: 'incomplete',
    },

    calculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

ReadinessSchema.index({ userId: 1, calculatedAt: -1 });

module.exports = mongoose.model('Readiness', ReadinessSchema);
