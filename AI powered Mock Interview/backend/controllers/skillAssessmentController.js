
const SkillAssessment = require('../models/SkillAssessment');
const SkillAssessmentSession = require('../models/SkillAssessmentSession');

const {
  generateQuestions,
  evaluateAssessment,
} = require('../services/skillAssessmentService');

// POST /api/skill-assessment/generate
const generateSkillQuestions = async (req, res) => {
  try {
    const { skills, questionsPerSkill = 5 } = req.body;

    if (!Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one skill.',
      });
    }

    const generatedSkills = await generateQuestions(
      skills,
      questionsPerSkill
    );

    const session = await SkillAssessmentSession.create({
      userId: req.user.id,
      skills: generatedSkills,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    // Never expose correct MCQ answers to the frontend.
    const safeSkills = generatedSkills.map((skill) => ({
      skillName: skill.skillName,
      category: skill.category,
      questions: skill.questions.map((question) => ({
        questionId: question.questionId,
        type: question.type,
        question: question.question,
        options: question.options,
        difficulty: question.difficulty,
      })),
    }));

    return res.status(201).json({
      success: true,
      message: 'Skill assessment questions generated successfully.',
      assessmentId: session._id,
      expiresAt: session.expiresAt,
      skills: safeSkills,
    });
  } catch (error) {
    console.error('Generate skill questions error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to generate skill questions.',
    });
  }
};

// POST /api/skill-assessment/submit
const submitSkillAssessment = async (req, res) => {
  try {
    const { assessmentId, answers } = req.body;

    if (!assessmentId || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Assessment ID and answers are required.',
      });
    }

    if (!answers.every(
      (answer) =>
        answer &&
        typeof answer.questionId === 'string' &&
        typeof answer.answer === 'string'
    )) {
      return res.status(400).json({
        success: false,
        message: 'Each answer must contain a questionId and string answer.',
      });
    }

    const session = await SkillAssessmentSession.findOne({
      _id: assessmentId,
      userId: req.user.id,
      status: 'active',
      expiresAt: { $gt: new Date() },
    }).select('+skills.questions.correctAnswer');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Assessment session not found, expired, or already submitted.',
      });
    }

    // Validate that every submitted question belongs to this assessment.
    const validQuestionIds = new Set(
      session.skills.flatMap((skill) =>
        skill.questions.map((question) => question.questionId)
      )
    );

    const submittedIds = answers.map((answer) => answer.questionId);

    if (
      new Set(submittedIds).size !== submittedIds.length ||
      submittedIds.some((id) => !validQuestionIds.has(id))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or duplicate question answers.',
      });
    }

    const assessmentData = {
      skills: session.skills.map((skill) => ({
        skillName: skill.skillName,
        category: skill.category,
        questions: skill.questions.map((question) => ({
          questionId: question.questionId,
          type: question.type,
          question: question.question,
          options: question.options,
          correctAnswer: question.correctAnswer,
          difficulty: question.difficulty,
        })),
      })),
    };

    const evaluation = await evaluateAssessment(
      assessmentData.skills,
      answers
    );

    const savedAssessment = await SkillAssessment.create({
      userId: req.user.id,
      overallScore: evaluation.overallScore,
      skills: evaluation.skills.map((skill) => ({
        skillName: skill.skillName,
        category: skill.category,
        score: skill.score,
        totalQuestions: skill.totalQuestions,
        correctAnswers: skill.correctAnswers,
        feedback: skill.feedback,
      })),
      completedAt: new Date(),
    });

    session.status = 'completed';
    await session.save();

    return res.status(200).json({
      success: true,
      message: 'Skill assessment completed successfully.',
      assessment: {
        id: savedAssessment._id,
        overallScore: savedAssessment.overallScore,
        skills: evaluation.skills,
        recommendations: evaluation.recommendations,
        completedAt: savedAssessment.completedAt,
      },
    });
  } catch (error) {
    console.error('Submit skill assessment error:', error);

    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to submit skill assessment.',
    });
  }
};

// GET /api/skill-assessment/history
const getSkillAssessmentHistory = async (req, res) => {
  try {
    const assessments = await SkillAssessment.find({
      userId: req.user.id,
    })
      .sort({ completedAt: -1 })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    console.error('Skill assessment history error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve skill assessment history.',
    });
  }
};

module.exports = {
  generateSkillQuestions,
  submitSkillAssessment,
  getSkillAssessmentHistory,
};
