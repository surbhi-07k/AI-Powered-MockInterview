
const { safeGroqChat } = require('./groqService');

// Candidate-specific fallback roadmaps.
// These are used if AI generation fails.
const FALLBACK_ROADMAPS = {
  fresher: [
    {
      category: 'technology',
      title: 'Strengthen Programming Fundamentals',
      description:
        'Revise variables, functions, arrays, objects, OOP concepts and problem-solving fundamentals.',
      priority: 'high',
    },
    {
      category: 'technology',
      title: 'Practise Data Structures and Algorithms',
      description:
        'Practise arrays, strings, linked lists, stacks, queues, searching and sorting problems.',
      priority: 'high',
    },
    {
      category: 'project',
      title: 'Build a Practical Development Project',
      description:
        'Build a small full-stack project that demonstrates your programming and database skills.',
      priority: 'medium',
    },
    {
      category: 'interview',
      title: 'Prepare Core Technical Interview Topics',
      description:
        'Practise explaining programming concepts, OOP, DBMS, SQL and your academic projects.',
      priority: 'medium',
    },
    {
      category: 'communication',
      title: 'Improve Interview Communication',
      description:
        'Practise introducing yourself and explaining technical concepts clearly with examples.',
      priority: 'medium',
    },
  ],

  internship: [
    {
      category: 'technology',
      title: 'Strengthen Full-Stack Development Skills',
      description:
        'Practise JavaScript, React, Node.js, Express.js, MongoDB and REST API development.',
      priority: 'high',
    },
    {
      category: 'project',
      title: 'Build and Deploy a Portfolio Project',
      description:
        'Create a full-stack application with authentication, database integration and live deployment.',
      priority: 'high',
    },
    {
      category: 'technology',
      title: 'Practise API Development and Authentication',
      description:
        'Work with REST APIs, JWT authentication, middleware, validation and error handling.',
      priority: 'medium',
    },
    {
      category: 'certification',
      title: 'Complete an Industry-Relevant Certification',
      description:
        'Complete a practical certification in web development, cloud fundamentals or a relevant technology.',
      priority: 'medium',
    },
    {
      category: 'interview',
      title: 'Prepare for Internship Coding Interviews',
      description:
        'Practise JavaScript questions, React concepts, debugging and project-based interview questions.',
      priority: 'medium',
    },
  ],

  experienced: [
    {
      category: 'technology',
      title: 'Advance System Design Knowledge',
      description:
        'Study scalable architecture, distributed systems, caching, load balancing and design trade-offs.',
      priority: 'high',
    },
    {
      category: 'technology',
      title: 'Improve Database and API Optimization',
      description:
        'Practise database indexing, query optimization, API performance and application security.',
      priority: 'high',
    },
    {
      category: 'project',
      title: 'Build a Scalable Technical Solution',
      description:
        'Design and implement a production-oriented application demonstrating architecture and scalability.',
      priority: 'medium',
    },
    {
      category: 'certification',
      title: 'Explore Advanced Cloud and DevOps Certification',
      description:
        'Consider an appropriate cloud, DevOps or architecture certification based on your experience.',
      priority: 'medium',
    },
    {
      category: 'interview',
      title: 'Practise Advanced Technical Interviews',
      description:
        'Prepare system design, architecture, optimization and evidence-based technical decision-making questions.',
      priority: 'medium',
    },
  ],
};

// Create a useful progress summary from historical assessments.
const buildProgressSummary = (candidateData) => {
  const progressContext = candidateData.progressContext || {};
  const previousAssessments = progressContext.previousAssessments || [];

  if (!previousAssessments.length) {
    return {
      historyAvailable: false,
      message:
        'No previous readiness assessments are available. Use the current assessment as the baseline.',
    };
  }

  const latestPrevious = previousAssessments[0];
  const previousScore = Number(latestPrevious.overallScore);
  const currentScore = Number(candidateData.overallScore);

  let scoreChange = null;
  let trend = 'insufficient data';

  if (
    Number.isFinite(previousScore) &&
    Number.isFinite(currentScore)
  ) {
    scoreChange = Number((currentScore - previousScore).toFixed(2));

    if (scoreChange > 1) {
      trend = 'improving';
    } else if (scoreChange < -1) {
      trend = 'declining';
    } else {
      trend = 'stable';
    }
  }

  return {
    historyAvailable: true,
    previousAssessmentCount: previousAssessments.length,
    previousScore: Number.isFinite(previousScore)
      ? previousScore
      : null,
    currentScore: candidateData.overallScore,
    scoreChange,
    trend,
    completedTasks: progressContext.completedTasks || [],
    previousComponentScores: latestPrevious.componentScores || {},
    currentComponentScores: candidateData.componentScores || {},
  };
};

// Generate fallback tasks without repeating completed tasks.
const generateFallbackRoadmap = (candidateData) => {
  const candidateType = candidateData.candidateType || 'fresher';

  const tasks =
    FALLBACK_ROADMAPS[candidateType] || FALLBACK_ROADMAPS.fresher;

  const completedTitles = new Set(
    (candidateData.progressContext?.completedTasks || []).map(
      (title) => title.trim().toLowerCase()
    )
  );

  return tasks
    .filter(
      (task) =>
        !completedTitles.has(task.title.trim().toLowerCase())
    )
    .slice(0, 5)
    .map((task) => ({
      ...task,
      completed: false,
    }));
};

const generateLearningRoadmap = async (candidateData) => {
  const fallbackRoadmap = generateFallbackRoadmap(candidateData);

  try {
    const progressSummary = buildProgressSummary(candidateData);

    const response = await safeGroqChat({
      messages: [
        {
          role: 'system',
          content: `You are an expert IT placement mentor.

Generate a personalized and evolving learning roadmap using the candidate's actual assessment data.

CANDIDATE-SPECIFIC GUIDANCE:

1. FRESHER:
- Focus on programming fundamentals, OOP, DSA and problem-solving.
- Recommend beginner-friendly practical projects.
- Include basic databases, Git and technical interview preparation.
- Do not expect professional work experience.

2. INTERNSHIP SEEKER:
- Focus on practical development and industry-ready skills.
- Recommend technologies relevant to the candidate's skill gaps.
- Include portfolio projects, APIs, Git, deployment and coding practice.
- Recommend relevant certifications where useful.

3. EXPERIENCED:
- Focus on system design, architecture, scalability, database optimization, security, cloud and advanced testing.
- Recommend advanced projects and senior-level interview preparation.
- Do not recommend beginner topics when the candidate already demonstrates proficiency.
- Recommend leadership or management development only when supported by assessment evidence.

HISTORICAL PROGRESS REQUIREMENTS:

- Review previous assessment scores and component score changes.
- Consider whether the candidate is improving, declining or remaining stable.
- Use completedTasks to identify learning activities already completed.
- Do not recommend the same completed task again.
- If a candidate has improved in a topic, recommend a more advanced next step instead of repeating beginner material.
- If a candidate continues to score poorly in an area, recommend additional focused practice.
- If there is no previous history, create a roadmap based on the current assessment only.
- Never claim improvement without historical evidence.

ASSESSMENT REQUIREMENTS:

- Identify weak technical areas.
- Identify missing industry skills.
- Address communication gaps only when supported by evidence.
- Consider resume, interview and skill assessment scores.
- Prioritize important weaknesses first.
- Recommend practical projects, useful certifications and interview topics.

Generate 5 to 8 actionable tasks.

Each roadmap item must have:
- category: technology, project, certification, interview, or communication
- title: short task title
- description: clear actionable learning instructions
- priority: high, medium, or low
- completed: always false

Do not invent achievements or claim completed work.

Return ONLY valid JSON in this format:
{
  "roadmap": [
    {
      "category": "technology",
      "title": "Learn SQL Fundamentals",
      "description": "Study SQL queries, joins, grouping and indexes.",
      "priority": "high",
      "completed": false
    }
  ]
}`,
        },
        {
          role: 'user',
          content: JSON.stringify({
            ...candidateData,
            progressSummary,
          }).substring(0, 12000),
        },
      ],
      temperature: 0.4,
      max_tokens: 2000,
    });

    const content = response?.choices?.[0]?.message?.content;

    if (!content) {
      return fallbackRoadmap;
    }

    const parsed = extractJSON(content);

    if (!Array.isArray(parsed?.roadmap)) {
      return fallbackRoadmap;
    }

    const allowedCategories = [
      'technology',
      'project',
      'certification',
      'interview',
      'communication',
    ];

    const allowedPriorities = ['high', 'medium', 'low'];

    const completedTitles = new Set(
      (candidateData.progressContext?.completedTasks || []).map(
        (title) => title.trim().toLowerCase()
      )
    );

    const roadmap = parsed.roadmap
      .filter(
        (item) =>
          item &&
          typeof item.title === 'string' &&
          typeof item.description === 'string' &&
          item.title.trim() &&
          item.description.trim()
      )
      .filter(
        (item) =>
          !completedTitles.has(item.title.trim().toLowerCase())
      )
      .slice(0, 8)
      .map((item) => ({
        category: allowedCategories.includes(item.category)
          ? item.category
          : 'technology',
        title: item.title.trim().slice(0, 150),
        description: item.description.trim().slice(0, 1000),
        priority: allowedPriorities.includes(item.priority)
          ? item.priority
          : 'medium',
        completed: false,
      }));

    return roadmap.length ? roadmap : fallbackRoadmap;
  } catch (error) {
    console.error(
      'Learning roadmap generation failed:',
      error.message
    );

    return fallbackRoadmap;
  }
};

const extractJSON = (content = '') => {
  try {
    return JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);

    if (!match) return null;

    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
};

module.exports = {
  generateLearningRoadmap,
  buildProgressSummary,
  generateFallbackRoadmap,
};
