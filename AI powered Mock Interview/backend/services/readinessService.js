const Resume = require('../models/Resume');
const Interview = require('../models/Interview');
const SkillAssessment = require('../models/SkillAssessment');
const { analyzePlacementReadiness } = require('./groqService');

const {
  SCORING_WEIGHTS,
  CLASSIFICATION_RULES,
} = require('./readinessConfig');


const calculateAverage = (values) => {
  if (!values.length) return null;

  const total = values.reduce((sum, value) => sum + value, 0);
  return Number((total / values.length).toFixed(2));
};

// Resume score based on available resume information
const calculateResumeScore = (resume) => {
  if (!resume) return null;

  let score = 0;

  if (resume.parsedText) score += 30;
  if (resume.skills?.length) score += 30;
  if (resume.experience) score += 15;
  if (resume.summary) score += 15;
  if (resume.suggestedTopics?.length) score += 10;

  return Math.min(score, 100);
};

// Interview score from completed interview reports
const calculateInterviewScore = (interviews) => {
  const scores = interviews
    .filter(
      (interview) =>
        interview.status === 'completed' &&
        interview.finalReport?.overallScore !== undefined &&
        interview.finalReport?.overallScore !== null
    )
    .map((interview) =>
      Math.max(0, Math.min(100, Number(interview.finalReport.overallScore) * 10))
    )
    .filter(Number.isFinite);

  return calculateAverage(scores);
};

// Technical skill assessment score
const calculateSkillScore = (assessment) => {
  if (!assessment || !assessment.skills?.length) return null;

  const scores = assessment.skills
    .map((skill) => Number(skill.score))
    .filter((score) => Number.isFinite(score));

  return calculateAverage(scores);
};

// Calculate weighted overall score using available components
const calculateOverallScore = (componentScores) => {
  let weightedTotal = 0;
  let availableWeight = 0;

  Object.entries(SCORING_WEIGHTS).forEach(([component, weight]) => {
    const score = componentScores[component];

    if (score !== null && Number.isFinite(score)) {
      weightedTotal += score * weight;
      availableWeight += weight;
    }
  });

  if (availableWeight === 0) return null;

  return Number((weightedTotal / availableWeight).toFixed(2));
};

// Identify candidate classification
const classifyCandidate = (overallScore, isComplete) => {
  if (!isComplete || overallScore === null) {
    return 'Assessment Incomplete';
  }

  if (overallScore >= CLASSIFICATION_RULES.placementReady) {
    return 'Placement Ready';
  }

  if (overallScore >= CLASSIFICATION_RULES.highPotential) {
    return 'High Potential Candidate';
  }

  return 'Needs Improvement';
};

// Identify weak areas from interview reports
const identifyWeakAreas = (interviews) => {
  const weakAreas = [];

  interviews.forEach((interview) => {
    if (interview.status !== 'completed') return;

    (interview.finalReport?.weaknesses || []).forEach((weakness) => {
      if (!weakAreas.includes(weakness)) {
        weakAreas.push(weakness);
      }
    });

    (interview.answers || []).forEach((answer) => {
      if (answer.skipped) {
        if (!weakAreas.includes('Question handling and confidence')) {
          weakAreas.push('Question handling and confidence');
        }
      }

      (answer.weakPoints || []).forEach((point) => {
        if (!weakAreas.includes(point)) {
          weakAreas.push(point);
        }
      });
    });
  });

  return weakAreas;
};


// Industry skill profiles for different candidate types.
const INDUSTRY_SKILL_PROFILES = {
  fresher: [
    'JavaScript',
    'Programming Fundamentals',
    'OOP',
    'Data Structures and Algorithms',
    'Git',
    'SQL',
    'REST APIs',
    'React',
  ],

  internship: [
    'JavaScript',
    'React',
    'Node.js',
    'Express.js',
    'MongoDB',
    'REST APIs',
    'Git',
    'SQL',
    'Authentication',
    'Deployment',
  ],

  experienced: [
    'System Design',
    'Software Architecture',
    'API Design',
    'Database Optimization',
    'Application Security',
    'Cloud Computing',
    'Testing',
    'CI/CD',
  ],
};

// Identify weak technical skills from assessment scores.
const identifyWeakSkillAreas = (assessment) => {
  if (!assessment?.skills?.length) return [];

  return assessment.skills
    .filter((skill) => {
      const score = Number(skill.score);
      return Number.isFinite(score) && score < 60;
    })
    .map(
      (skill) =>
        `${skill.skillName} (${Number(skill.score)}/100)`
    );
};

// Identify missing industry skills based on candidate type.
const identifyMissingSkills = (resume, candidateType = 'fresher') => {
  const industrySkills =
    INDUSTRY_SKILL_PROFILES[candidateType] ||
    INDUSTRY_SKILL_PROFILES.fresher;

  const candidateSkills = (resume?.skills || [])
    .filter((skill) => typeof skill === 'string')
    .map((skill) => skill.toLowerCase().trim())
    .filter(Boolean);

  return industrySkills.filter(
    (skill) =>
      !candidateSkills.some(
        (candidateSkill) =>
          candidateSkill.includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(candidateSkill)
      )
  );
};


// Main readiness calculation

const analyzeReadiness = async (userId, candidateType = 'fresher') => {
  const [resume, interviews, skillAssessment] = await Promise.all([
    Resume.findOne({ userId }).sort({ uploadedAt: -1 }).lean(),

    Interview.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .lean(),

    SkillAssessment.findOne({ userId })
      .sort({ completedAt: -1 })
      .lean(),
  ]);

  const componentScores = {
    resume: calculateResumeScore(resume),
    interview: calculateInterviewScore(interviews),
    skills: calculateSkillScore(skillAssessment),
  };

  const availableComponents = Object.values(componentScores).filter(
    (score) => score !== null
  ).length;

  const isComplete = availableComponents === 3;
  const overallScore = calculateOverallScore(componentScores);
  const classification = classifyCandidate(overallScore, isComplete);

  // Existing data-based analysis
  const weakAreas = [
  ...new Set([
    ...identifyWeakAreas(interviews),
    ...identifyWeakSkillAreas(skillAssessment),
  ]),
];

const missingSkills = identifyMissingSkills(resume, candidateType);

  const strengths = [];

  Object.entries(componentScores).forEach(([component, score]) => {
    if (score !== null && score >= 75) {
      strengths.push(`${component} performance`);
    }
  });

  // Prepare compact candidate information for AI
  const candidateData = {
    candidateType,

    resume: resume
      ? {
          skills: resume.skills || [],
          experience: resume.experience || '',
          summary: resume.summary || '',
          suggestedTopics: resume.suggestedTopics || [],
        }
      : null,

    interviews: interviews.map((interview) => ({
      topic: interview.topic,
      overallScore: interview.finalReport?.overallScore ?? null,
      strengths: interview.finalReport?.strengths || [],
      weaknesses: interview.finalReport?.weaknesses || [],
      answers: (interview.answers || []).slice(-10).map((answer) => ({
        question: answer.questionText || '',
        answer: (answer.answerText || '').slice(0, 500),
        score: answer.score,
        evaluation: (answer.evaluation || '').slice(0, 500),
        skipped: answer.skipped,
        strengths: answer.strengthPoints || [],
        weakPoints: answer.weakPoints || [],
        })),
    })),

    skillAssessment: skillAssessment
      ? {
          overallScore: skillAssessment.overallScore,
          skills: (skillAssessment.skills || []).map((skill) => ({
            skillName: skill.skillName,
            category: skill.category,
            score: skill.score,
            feedback: skill.feedback,
          })),
        }
      : null,
  };

  // Generate AI-powered candidate analysis
  const aiAnalysis = await analyzePlacementReadiness(candidateData);

  // Combine existing findings with AI findings
  const combinedWeakAreas = [
    ...new Set([...weakAreas, ...aiAnalysis.weakAreas]),
  ];

  const combinedMissingSkills = [
    ...new Set([...missingSkills, ...aiAnalysis.missingSkills]),
  ];

  const combinedStrengths = [
    ...new Set([...strengths, ...aiAnalysis.strengths]),
  ];

  return {
    overallScore,
    componentScores,
    classification,
    assessmentStatus: isComplete ? 'completed' : 'incomplete',

    strengths: combinedStrengths,
    weakAreas: combinedWeakAreas,
    missingSkills: combinedMissingSkills,

    aiAnalysis,

    availableComponents,
    totalComponents: 3,
  };
};


module.exports = {
  SCORING_WEIGHTS,
  CLASSIFICATION_RULES,
  calculateResumeScore,
  calculateInterviewScore,
  calculateSkillScore,
  calculateOverallScore,
  classifyCandidate,
  analyzeReadiness,
  identifyWeakSkillAreas,
  identifyMissingSkills,
  INDUSTRY_SKILL_PROFILES,
};
