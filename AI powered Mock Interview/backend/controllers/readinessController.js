
const Readiness = require('../models/Readiness');
const readinessService = require('../services/readinessService');

// @desc    Calculate and save candidate readiness
// @route   POST /api/readiness/analyze
// @access  Private
const analyzeCandidateReadiness = async (req, res) => {
  try {
    const { candidateType = 'fresher' } = req.body;

    const allowedTypes = ['fresher', 'internship', 'experienced'];

    if (!allowedTypes.includes(candidateType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid candidate type.',
      });
    }

    // Generate readiness analysis using existing assessment data.
    const analysis = await readinessService.analyzeReadiness(
      req.user.id,
      candidateType
    );

    // Do not save an empty assessment.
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
      recommendations: analysis.aiAnalysis?.recommendations || [],
      aiAnalysis: {
        summary: analysis.aiAnalysis?.summary || '',
        resumeAnalysis: analysis.aiAnalysis?.resumeAnalysis || '',
        interviewAnalysis: analysis.aiAnalysis?.interviewAnalysis || '',
        skillAnalysis: analysis.aiAnalysis?.skillAnalysis || '',
        communicationGaps:
          analysis.aiAnalysis?.communicationGaps || [],
      },
      assessmentStatus: analysis.assessmentStatus,
      calculatedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: 'Placement readiness analysis completed.',
      data: readiness,
    });
  } catch (error) {
    console.error('Readiness analysis controller error:', error);

    return res.status(500).json({
      success: false,
      error: 'Failed to analyze candidate readiness.',
    });
  }
};

// @desc    Get latest readiness result
// @route   GET /api/readiness
// @access  Private
const getReadiness = async (req, res) => {
  try {
    const readiness = await Readiness.findOne({
      userId: req.user.id,
    }).sort({ calculatedAt: -1 });

    if (!readiness) {
      return res.status(404).json({
        success: false,
        error:
          'No readiness assessment found. Please analyze your readiness first.',
      });
    }

    return res.json({
      success: true,
      data: readiness,
    });
  } catch (error) {
    console.error('Get readiness error:', error);

    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve readiness assessment.',
    });
  }
};

// @desc    Get readiness assessment history
// @route   GET /api/readiness/history
// @access  Private
const getReadinessHistory = async (req, res) => {
  try {
    const history = await Readiness.find({
      userId: req.user.id,
    })
      .sort({ calculatedAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    console.error('Get readiness history error:', error);

    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve readiness history.',
    });
  }
};

module.exports = {
  analyzeCandidateReadiness,
  getReadiness,
  getReadinessHistory,
};
