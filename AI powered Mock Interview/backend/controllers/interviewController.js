const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const groqService = require('../services/groqService');

// @desc    Start a new adaptive interview
// @route   POST /api/interview/start
// @access  Private
const startInterview = async (req, res) => {
  const { topic, difficulty = 2 } = req.body;

  if (!topic) {
    return res.status(400).json({ success: false, error: 'Topic is required' });
  }

  // Enforce resume upload on the server so the requirement cannot be bypassed from the UI.
  const resume = await Resume.findOne({ userId: req.user.id }).sort({ uploadedAt: -1 }).lean();
  if (!resume || !resume.parsedText) {
    return res.status(403).json({
      success: false,
      code: 'RESUME_REQUIRED',
      error: 'Please upload and analyze your PDF resume before starting an interview.',
    });
  }

  // Keep only the analyzed profile fields needed to personalize interview questions.
  const resumeProfile = {
    skills: resume.skills || [],
    experience: resume.experience || '',
    summary: resume.summary || '',
    suggestedTopics: resume.suggestedTopics || [],
  };

  const initialDifficulty = Math.min(Math.max(Number(difficulty) || 2, 1), 5);

  // Retrieve historical questions across all past interviews for this user to guarantee novel questions
  const pastInterviews = await Interview.find({ userId: req.user.id, topic })
    .select('askedQuestions')
    .lean();
  const allPastQuestions = pastInterviews.flatMap((i) => i.askedQuestions || []);

  // Generate first question using Groq AI
  const firstQuestionText = await groqService.generateQuestion(
    topic,
    initialDifficulty,
    allPastQuestions,
    [],
    resumeProfile
  );

  const interview = await Interview.create({
    userId: req.user.id,
    topic,
    resumeId: resume._id,
    resumeProfile,
    difficulty: initialDifficulty,
    status: 'active',
    currentQuestionIndex: 0,
    totalQuestions: 10,
    askedQuestions: [firstQuestionText],
    questions: [
      {
        questionText: firstQuestionText,
        difficulty: initialDifficulty,
        questionNumber: 1,
      },
    ],
    answers: [],
  });

  // Map to format convenient for frontend
  const responseData = formatInterviewResponse(interview);
  res.status(201).json({ success: true, interview: responseData });
};

// @desc    Submit answer to current question
// @route   POST /api/interview/:id/answer
// @access  Private
const submitAnswer = async (req, res) => {
  const { answer } = req.body;
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id });

  if (!interview) {
    return res.status(404).json({ success: false, error: 'Interview not found' });
  }

  if (interview.status === 'completed') {
    return res.status(400).json({ success: false, error: 'Interview already completed' });
  }

  const currentIndex = interview.currentQuestionIndex;
  const currentQuestion = interview.questions[currentIndex] || interview.questions[interview.questions.length - 1];

  if (!currentQuestion) {
    return res.status(400).json({ success: false, error: 'No active question found' });
  }

  // Evaluate answer using Groq AI
  const evalResult = await groqService.evaluateAnswer(
    currentQuestion.questionText,
    answer,
    currentQuestion.difficulty || interview.difficulty,
    interview.topic
  );

  const oldDifficulty = interview.difficulty;
  let newDifficulty = oldDifficulty + (evalResult.suggestedDifficultyChange || 0);
  newDifficulty = Math.min(Math.max(newDifficulty, 1), 5);

  interview.difficulty = newDifficulty;

  // Record answer
  interview.answers.push({
    questionText: currentQuestion.questionText,
    answerText: answer,
    score: Number.isFinite(Number(evalResult.score)) ? Math.max(0, Math.min(10, Number(evalResult.score))) : 0,
    evaluation: evalResult.evaluation || '',
    strengthPoints: evalResult.strengthPoints || [],
    weakPoints: evalResult.weakPoints || [],
    difficultyBefore: oldDifficulty,
    difficultyAfter: newDifficulty,
    skipped: false,
    timestamp: new Date(),
  });

  const nextIndex = currentIndex + 1;
  interview.currentQuestionIndex = nextIndex;

  // Check if session reached 10 questions
  if (nextIndex >= interview.totalQuestions) {
    interview.status = 'completed';
    interview.completedAt = new Date();

    // Generate final comprehensive report
    const finalReport = await groqService.generateFinalReport(interview);
    interview.finalReport = {
      ...finalReport,
      totalAnswered: interview.answers.filter((a) => !a.skipped).length,
      totalSkipped: interview.answers.filter((a) => a.skipped).length,
      difficultyProgression: interview.answers.map((a) => a.difficultyAfter || a.difficultyBefore),
      scoreProgression: interview.answers.map((a) => a.score),
      generatedAt: new Date(),
    };
  } else {
    // Generate next adaptive question
    const nextQuestionText = await groqService.generateQuestion(
      interview.topic,
      newDifficulty,
      interview.askedQuestions,
      [],
      interview.resumeProfile || null
    );

    interview.askedQuestions.push(nextQuestionText);
    interview.questions.push({
      questionText: nextQuestionText,
      difficulty: newDifficulty,
      questionNumber: nextIndex + 1,
    });
  }

  await interview.save();

  const formatted = formatInterviewResponse(interview);
  res.json({
    success: true,
    interview: formatted,
    evaluation: {
      score: evalResult.score,
      feedback: evalResult.evaluation,
      strengths: evalResult.strengthPoints?.join('. '),
      improvements: evalResult.weakPoints?.join('. '),
      newDifficulty,
    },
  });
};

// @desc    Skip current question
// @route   POST /api/interview/:id/skip
// @access  Private
const skipQuestion = async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id });

  if (!interview) {
    return res.status(404).json({ success: false, error: 'Interview not found' });
  }

  if (interview.status === 'completed') {
    return res.status(400).json({ success: false, error: 'Interview already completed' });
  }

  const currentIndex = interview.currentQuestionIndex;
  const currentQuestion = interview.questions[currentIndex] || interview.questions[interview.questions.length - 1];

  const oldDifficulty = interview.difficulty;
  const newDifficulty = Math.max(oldDifficulty - 1, 1);
  interview.difficulty = newDifficulty;

  interview.answers.push({
    questionText: currentQuestion ? currentQuestion.questionText : 'Question skipped',
    answerText: '[SKIPPED]',
    score: 0,
    evaluation: 'Question was skipped by candidate.',
    strengthPoints: [],
    weakPoints: ['Question was skipped'],
    difficultyBefore: oldDifficulty,
    difficultyAfter: newDifficulty,
    skipped: true,
    timestamp: new Date(),
  });

  const nextIndex = currentIndex + 1;
  interview.currentQuestionIndex = nextIndex;

  if (nextIndex >= interview.totalQuestions) {
    interview.status = 'completed';
    interview.completedAt = new Date();

    const finalReport = await groqService.generateFinalReport(interview);
    interview.finalReport = {
      ...finalReport,
      totalAnswered: interview.answers.filter((a) => !a.skipped).length,
      totalSkipped: interview.answers.filter((a) => a.skipped).length,
      difficultyProgression: interview.answers.map((a) => a.difficultyAfter),
      scoreProgression: interview.answers.map((a) => a.score),
      generatedAt: new Date(),
    };
  } else {
    const nextQuestionText = await groqService.generateQuestion(
      interview.topic,
      newDifficulty,
      interview.askedQuestions,
      [],
      interview.resumeProfile || null
    );

    interview.askedQuestions.push(nextQuestionText);
    interview.questions.push({
      questionText: nextQuestionText,
      difficulty: newDifficulty,
      questionNumber: nextIndex + 1,
    });
  }

  await interview.save();
  const formatted = formatInterviewResponse(interview);
  res.json({ success: true, interview: formatted });
};

// @desc    End interview early and generate report
// @route   POST /api/interview/:id/end
// @access  Private
const endInterview = async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id });

  if (!interview) {
    return res.status(404).json({ success: false, error: 'Interview not found' });
  }

  interview.status = 'completed';
  interview.completedAt = new Date();

  const finalReport = await groqService.generateFinalReport(interview);
  interview.finalReport = {
    ...finalReport,
    totalAnswered: interview.answers.filter((a) => !a.skipped).length,
    totalSkipped: interview.answers.filter((a) => a.skipped).length,
    difficultyProgression: interview.answers.map((a) => a.difficultyAfter || a.difficultyBefore),
    scoreProgression: interview.answers.map((a) => a.score),
    generatedAt: new Date(),
  };

  await interview.save();
  const formatted = formatInterviewResponse(interview);
  res.json({ success: true, interview: formatted });
};

// @desc    Get interview history for user
// @route   GET /api/interview/history
// @access  Private
const getInterviewHistory = async (req, res) => {
  const interviews = await Interview.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .lean();

  const formattedList = interviews.map((intObj) => formatInterviewResponse(intObj));
  res.json({ success: true, history: formattedList });
};

// @desc    Get single interview by ID
// @route   GET /api/interview/:id
// @access  Private
const getInterviewById = async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, userId: req.user.id }).lean();

  if (!interview) {
    return res.status(404).json({ success: false, error: 'Interview not found' });
  }

  res.json({ success: true, interview: formatInterviewResponse(interview) });
};

// Helper to unify format expected by frontend
const formatInterviewResponse = (intObj) => {
  const answers = intObj.answers || [];
  const questions = (intObj.questions || []).map((q, i) => {
    const ans = answers[i];
    return {
      _id: q._id || `q_${i}`,
      questionText: q.questionText,
      difficulty: q.difficulty,
      questionNumber: q.questionNumber || i + 1,
      answer: ans ? ans.answerText : '',
      score: ans ? ans.score : undefined,
      feedback: ans ? ans.evaluation : undefined,
      skipped: ans ? ans.skipped : false,
      strengthPoints: ans ? ans.strengthPoints : [],
      weakPoints: ans ? ans.weakPoints : [],
    };
  });

  const rep = intObj.finalReport || {};
  const answeredAnswers = answers.filter((a) => !a.skipped);
  const avgScore =
    rep.overallScore !== undefined
      ? rep.overallScore
      : answeredAnswers.length > 0
      ? (answeredAnswers.reduce((sum, a) => sum + (a.score || 0), 0) / answeredAnswers.length).toFixed(1)
      : null;

  return {
    _id: intObj._id,
    id: intObj._id,
    topic: intObj.topic,
    status: intObj.status,
    difficulty: intObj.difficulty,
    currentDifficulty: intObj.difficulty,
    totalQuestions: intObj.totalQuestions || 10,
    currentQuestionIndex: intObj.currentQuestionIndex || 0,
    questions,
    overallScore: avgScore,
    score: avgScore,
    summary: rep.summary,
    strengths: rep.strengths,
    weaknesses: rep.weaknesses,
    recommendations: rep.recommendations,
    createdAt: intObj.createdAt,
    completedAt: intObj.completedAt,
  };
};

module.exports = {
  startInterview,
  submitAnswer,
  skipQuestion,
  endInterview,
  getInterviewHistory,
  getInterviewById,
};
