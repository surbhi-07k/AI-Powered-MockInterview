
const {
  safeGroqChat,
  evaluateAnswer,
} = require('./groqService');

const VALID_CATEGORIES = [
  'programming',
  'frontend',
  'backend',
  'database',
  'tools',
  'other',
];

const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

/**
 * Generate MCQ and technical questions for selected skills.
 */
const generateQuestions = async (skills = [], questionsPerSkill = 5) => {
  if (!Array.isArray(skills) || skills.length === 0) {
    throw new Error('Please select at least one technical skill.');
  }

  const totalPerSkill = Math.min(
    Math.max(Number(questionsPerSkill) || 5, 2),
    10
  );

  const results = [];

  for (const item of skills) {
    const skillName = String(item.skillName || '').trim();
    const category = VALID_CATEGORIES.includes(item.category)
      ? item.category
      : 'other';

    if (!skillName) continue;

    const mcqCount = Math.ceil(totalPerSkill / 2);
    const technicalCount = totalPerSkill - mcqCount;

    const prompt = `
Create technical assessment questions for the skill: ${skillName}.

Generate exactly:
- ${mcqCount} multiple-choice questions.
- ${technicalCount} descriptive technical questions.

Difficulty should include Beginner, Intermediate and Advanced where possible.

For MCQs:
- Provide exactly four options.
- Include the correct answer index (0, 1, 2, or 3).
- Ensure only one option is correct.

For technical questions:
- Ask practical, skill-related questions.
- Do not provide answers.

Return ONLY valid JSON in this structure:
{
  "questions": [
    {
      "type": "mcq",
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "difficulty": "Beginner"
    },
    {
      "type": "technical",
      "question": "Question text",
      "difficulty": "Intermediate"
    }
  ]
}
`;

    let questions = [];

    try {
      const response = await safeGroqChat({
        messages: [
          {
            role: 'system',
            content: 'You are an expert technical assessment question generator. Return only valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 2500,
      });

      const content = response?.choices?.[0]?.message?.content || '';
      const parsed = extractJSON(content);

      if (Array.isArray(parsed?.questions)) {
        questions = parsed.questions
          .filter((q) => q && typeof q.question === 'string')
          .map((q, index) => ({
            questionId: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`,
            type: q.type === 'mcq' ? 'mcq' : 'technical',
            question: q.question.trim(),
            options: q.type === 'mcq' && Array.isArray(q.options)
              ? q.options.slice(0, 4).map(String)
              : [],
            correctAnswer:
              q.type === 'mcq' &&
              Number.isInteger(Number(q.correctAnswer)) &&
              Number(q.correctAnswer) >= 0 &&
              Number(q.correctAnswer) <= 3
                ? Number(q.correctAnswer)
                : null,
            difficulty: DIFFICULTY_LEVELS.includes(q.difficulty)
              ? q.difficulty
              : 'Intermediate',
          }))
          .filter((q) =>
            q.type === 'technical' ||
            (q.options.length === 4 && q.correctAnswer !== null)
          );
      }
    } catch (error) {
      console.error(`Question generation failed for ${skillName}:`, error.message);
    }

    if (questions.length === 0) {
      throw new Error(
        `Unable to generate questions for ${skillName}. Please try again.`
      );
    }

    results.push({
      skillName,
      category,
      questions,
    });
  }

  if (results.length === 0) {
    throw new Error('No valid skills were provided.');
  }

  return results;
};

/**
 * Extract JSON safely from AI response.
 */
const extractJSON = (content = '') => {
  try {
    const match = content.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (match) return JSON.parse(match[1].trim());

    const start = content.indexOf('{');
    const end = content.lastIndexOf('}');

    if (start !== -1 && end !== -1) {
      return JSON.parse(content.slice(start, end + 1));
    }

    return JSON.parse(content);
  } catch (error) {
    return null;
  }
};

/**
 * Evaluate submitted assessment answers.
 */
const evaluateAssessment = async (assessmentSkills, submittedAnswers) => {
  if (!Array.isArray(assessmentSkills) || !Array.isArray(submittedAnswers)) {
    throw new Error('Invalid assessment submission.');
  }

  const evaluatedSkills = [];

  for (const skill of assessmentSkills) {
    const questionResults = [];

    for (const question of skill.questions || []) {
      const submitted = submittedAnswers.find(
        (answer) =>
          answer.questionId === question.questionId
      );

      const answerText = String(submitted?.answer ?? '').trim();

      let score = 0;
      let feedback = '';
      let isCorrect = false;

      if (question.type === 'mcq') {
        const selectedIndex = Number(answerText);

        isCorrect =
          answerText !== '' &&
          Number.isInteger(selectedIndex) &&
          selectedIndex === question.correctAnswer;

        score = isCorrect ? 100 : 0;

        feedback = isCorrect
          ? 'Correct answer. Good understanding of this concept.'
          : 'Incorrect answer. Review this concept and practise similar questions.';
      } else {
        const evaluation = await evaluateAnswer(
          question.question,
          answerText,
          question.difficulty === 'Beginner' ? 2 :
            question.difficulty === 'Advanced' ? 5 : 3,
          skill.skillName
        );

        score = Math.round((evaluation.score / 10) * 100);
        feedback = evaluation.evaluation;
      }

      questionResults.push({
        questionId: question.questionId,
        score,
        isCorrect,
        feedback,
        answerProvided: answerText.length > 0,
      });
    }

    const totalQuestions = questionResults.length;

    const overallSkillScore = totalQuestions
      ? Math.round(
          questionResults.reduce((sum, item) => sum + item.score, 0) /
          totalQuestions
        )
      : 0;

    const correctAnswers = questionResults.filter(
      (item) => item.isCorrect
    ).length;

    evaluatedSkills.push({
      skillName: skill.skillName,
      category: skill.category,
      score: overallSkillScore,
      totalQuestions,
      correctAnswers,
      feedback: createSkillFeedback(overallSkillScore),
      questionResults,
    });
  }

  const overallScore = evaluatedSkills.length
    ? Math.round(
        evaluatedSkills.reduce((sum, skill) => sum + skill.score, 0) /
        evaluatedSkills.length
      )
    : 0;

  return {
    skills: evaluatedSkills,
    overallScore,
    recommendations: createRecommendations(evaluatedSkills),
  };
};

/**
 * Generate feedback for individual skills.
 */
const createSkillFeedback = (score) => {
  if (score >= 85) {
    return 'Excellent understanding. Continue practising advanced concepts and real-world applications.';
  }

  if (score >= 70) {
    return 'Good understanding. Practise advanced topics to improve your technical confidence.';
  }

  if (score >= 50) {
    return 'Average understanding. Revise core concepts and solve more practical problems.';
  }

  return 'Needs improvement. Start with fundamentals and practise basic technical questions regularly.';
};

/**
 * Generate improvement recommendations.
 */
const createRecommendations = (skills) => {
  return skills
    .filter((skill) => skill.score < 70)
    .map((skill) => ({
      skillName: skill.skillName,
      recommendation:
        `Focus on ${skill.skillName} fundamentals, practise coding exercises, ` +
        'and revise the concepts where you lost marks.',
      priority: skill.score < 50 ? 'high' : 'medium',
    }));
};

module.exports = {
  generateQuestions,
  evaluateAssessment,
};
