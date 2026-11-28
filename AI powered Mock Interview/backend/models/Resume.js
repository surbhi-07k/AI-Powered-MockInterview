const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  originalName: { type: String },
  fileName: { type: String },
  parsedText: { type: String },
  skills: [{ type: String }],
  experience: { type: String },
  suggestedTopics: [{ type: String }],
  summary: { type: String },
  uploadedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Resume', ResumeSchema);
