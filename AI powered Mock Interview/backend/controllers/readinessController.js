
const Readiness = require('../models/Readiness');
const readinessService = require('../services/readinessService');

// @desc    Calculate and save candidate readiness
// @route   POST /api/readiness/analyze
// @access  Private
const analyzeCandidateReadiness = async (req, res) => {
  const { candidateType = 'fresher' } = req.body;

  const allowedTypes = ['fresher', 'internship', 'experienced'];

  if (!allowedTypes.includes(candidateType)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid candidate type.',
    });
  }

  const analysis = await readinessService.analyzeReadiness(req.user.id);

  // Do not save an empty assessment without any usable data.
  if (analysis.overallScore === null) {
    return res.status(400).json({
      success: false,
      error:
        'No assessment data found. Please upload your resume, complete an interview, or complete a skill assessment first.',
    });
  }

  const readiness = await Readiness.create({
    userId: req.user.id,
    candidateType,
    overallScore: analysis.overallScore,
    componentScores: analysis.componentScores,
    classification: analysis.classification,
    strengths: analysis.strengths,
    weakAreas: analysis.weakAreas,
    missingSkills: analysis.missingSkills,
    assessmentStatus: analysis.assessmentStatus,
    calculatedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    message: 'Placement readiness analysis completed.',
    data: readiness,
  });
};

// @desc    Get latest readiness result
// @route   GET /api/readiness
// @access  Private
const getReadiness = async (req, res) => {
  const readiness = await Readiness.findOne({
    userId: req.user.id,
  }).sort({ calculatedAt: -1 });

  if (!readiness) {
    return res.status(404).json({
      success: false,
      error: 'No readiness assessment found. Please analyze your readiness first.',
    });
  }

  res.json({
    success: true,
    data: readiness,
  });
};

// @desc    Get readiness assessment history
// @route   GET /api/readiness/history
// @access  Private
const getReadinessHistory = async (req, res) => {
  const history = await Readiness.find({
    userId: req.user.id,
  })
    .sort({ calculatedAt: -1 })
    .lean();

  res.json({
    success: true,
    count: history.length,
    data: history,
  });
};

module.exports = {
  analyzeCandidateReadiness,
  getReadiness,
  getReadinessHistory,
};
