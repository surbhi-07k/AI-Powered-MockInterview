const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const FALLBACK_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
];

const parseJSON = (text) => {
  try {
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) return JSON.parse(jsonMatch[1].trim());
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      return JSON.parse(text.slice(start, end + 1));
    }
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
};

/**
 * Execute Groq call with model fallback chain
 */
const safeGroqChat = async (params) => {
  let lastError = null;
  for (const modelName of FALLBACK_MODELS) {
    try {
      const res = await groq.chat.completions.create({
        ...params,
        model: modelName,
      });
      return res;
    } catch (err) {
      console.warn(
  `Groq model ${modelName} failed:`,
  err.status || '',
  err.error?.error?.code || err.message
);
      lastError = err;
    }
  }
  console.error('All Groq models failed. Engaging heuristic fallback mode.', lastError?.message);
  return null;
};

/**
 * Heuristic fallback for resume extraction
 */
const heuristicResumeAnalysis = (text) => {
  const commonTech = [
    'JavaScript', 'TypeScript', 'React', 'React Native', 'Node.js', 'Express',
    'Python', 'Django', 'Flask', 'Java', 'Spring Boot', 'C++', 'C#', '.NET',
    'Go', 'Golang', 'Rust', 'PHP', 'Laravel', 'Ruby', 'Rails',
    'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Cassandra',
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux', 'Git',
    'GraphQL', 'REST APIs', 'Microservices', 'System Design', 'Data Structures',
    'Algorithms', 'Tailwind', 'CSS', 'HTML', 'Next.js', 'Redux', 'Vue.js', 'Angular'
  ];

  const lowerText = text.toLowerCase();
  const matched = commonTech.filter((tech) => {
    const regex = new RegExp(`\\b${tech.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}\\b`, 'i');
    return regex.test(lowerText);
  });

  const skills = matched.length > 0 ? matched.slice(0, 12) : ['JavaScript', 'React', 'Node.js', 'Web Development'];
  const suggestedTopics = skills.slice(0, 6);

  let experience = '1-3 years (Junior to Mid Level)';
  if (lowerText.includes('senior') || lowerText.includes('lead') || lowerText.includes('architect') || lowerText.includes('5+ years') || lowerText.includes('6 years')) {
    experience = '5+ years (Senior / Staff Level)';
  } else if (lowerText.includes('intern') || lowerText.includes('student') || lowerText.includes('graduate') || lowerText.includes('entry level')) {
    experience = '0-1 year (Entry / Graduate Level)';
  }

  return {
    skills,
    experience,
    suggestedTopics,
    summary: `Candidate profile demonstrating practical technical proficiency in ${skills.slice(0, 4).join(', ')}. Solid foundation in core software engineering paradigms.`,
  };
};

/**
 * Analyze resume text using Groq AI with graceful heuristic fallback
 */
const analyzeResume = async (text) => {
  const sanitizedText = (text || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  try {
    const response = await safeGroqChat({
      messages: [
        {
          role: 'system',
          content:
            'You are an expert resume analyzer. Analyze the resume and return ONLY valid JSON with these fields: skills (array of strings), experience (string describing years/level), suggestedTopics (array of 6-8 technical interview topics), summary (2-3 sentence overview of the candidate). No additional text.',
        },
        {
          role: 'user',
          content: `Analyze this resume:\n\n${sanitizedText.substring(0, 3500)}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 1024,
    });

    if (response) {
      const content = response.choices[0].message.content;
      const parsed = parseJSON(content);
      if (parsed && Array.isArray(parsed.skills) && parsed.skills.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Groq resume analysis failed:', err);
  }

  // Graceful heuristic fallback ensures upload NEVER crashes
  return heuristicResumeAnalysis(sanitizedText);
};

/**
 * Subtopics to ensure questions cover diverse angles and never repeat
 */
const FOCUS_AREAS = [
  'Internal execution engine & memory management',
  'Asynchronous control flow, event loop & race conditions',
  'Performance profiling, caching strategies & bottleneck optimization',
  'Component architecture, clean code principles & separation of concerns',
  'Robust error handling, circuit breakers & fault tolerance',
  'Data flow, state consistency & cache invalidation',
  'Security vulnerabilities, sanitization & defensive coding',
  'Microservices, distributed transaction boundaries & API design',
  'Real-world production debugging & incident triage',
  'Concurrency control, deadlock prevention & locking models',
];

/**
 * Generate a unique interview question guaranteed not to repeat
 */

const normalizeQuestion = (value = '') =>
  value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/).filter((word) => word.length > 2)
    .filter((word) => !['what','how','why','when','where','would','could','should','explain','describe','discuss','your','this','that','with','from','about','into','have','does','using'].includes(word));

const isSimilarQuestion = (candidate, previousQuestions = []) => {
  const candidateTokens = new Set(normalizeQuestion(candidate));
  if (!candidateTokens.size) return true;
  return previousQuestions.some((previous) => {
    const previousTokens = new Set(normalizeQuestion(previous));
    if (!previousTokens.size) return false;
    const intersection = [...candidateTokens].filter((token) => previousTokens.has(token)).length;
    const union = new Set([...candidateTokens, ...previousTokens]).size;
    return intersection / Math.max(union, 1) >= 0.62 ||
      candidate.toLowerCase().trim() === String(previous).toLowerCase().trim();
  });
};

const buildFallbackQuestion = (topic, difficulty, askedQuestions = []) => {
  const scenarios = [
    `A production application built with ${topic} suddenly becomes slow after a new release. How would you investigate the cause and verify the fix?`,
    `You are reviewing a teammate's ${topic} implementation that works locally but fails under real user traffic. What would you inspect first, and why?`,
    `Design a small real-world feature using ${topic}. Explain the data flow, important components, and how you would test it.`,
    `A system using ${topic} receives malformed input and starts returning inconsistent results. How would you make the implementation reliable?`,
    `Your team needs to improve the security of an existing ${topic} application. Which risks would you prioritize and how would you mitigate them?`,
    `Two developers propose different approaches to solve the same problem in ${topic}. How would you compare maintainability, performance, and complexity?`,
    `An API or module built with ${topic} is called thousands of times per minute. How would you identify bottlenecks and improve its performance?`,
    `A bug in a ${topic} application occurs only intermittently and cannot be reproduced easily. Describe your debugging strategy.`,
    `You need to add automated tests to an existing ${topic} project. What would you test first, and how would you isolate dependencies?`,
    `A feature built with ${topic} must handle network failures and partial service outages. How would you design graceful failure and recovery?`,
    `Explain a situation where choosing a simpler ${topic} solution is better than introducing a more complex architecture. What trade-offs would you consider?`,
    `How would you design validation and error handling for a user-facing feature implemented with ${topic}?`,
    `A ${topic} application has inconsistent data between its user interface and backend. How would you trace and correct the data-flow problem?`,
    `You are asked to review a ${topic} codebase before it goes live. What areas would you audit, and what issues would block deployment?`,
    `A new requirement changes the behaviour of an existing ${topic} feature. How would you modify it without breaking existing functionality?`,
    `How would you explain the most important performance or memory trade-off in ${topic} to a junior developer, using a practical example?`,
    `Imagine you must migrate an older application to a newer ${topic} approach. How would you plan the migration and reduce deployment risk?`,
    `A user reports that a ${topic} feature behaves differently across browsers or environments. How would you isolate the cause?`,
    `How would you design logging and monitoring for a critical ${topic} feature so that production issues can be diagnosed quickly?`,
    `Describe how you would handle concurrent updates to shared data in a system that uses ${topic}.`,
    `What are two common misconceptions about ${topic}, and how would you demonstrate the correct behaviour with a small example?`,
    `You have limited time to deliver a ${topic} feature. How would you decide what to implement now, what to test, and what to defer?`,
    `How would you make a ${topic} module reusable without coupling it too tightly to the rest of the application?`,
    `A recent change causes a regression in a ${topic} project. Walk through your process for finding the commit, understanding the impact, and preventing recurrence.`,
    `How would you choose between two data-handling approaches in ${topic} when one is faster but harder to maintain?`,
  ];
  const levelPrompts = {
    1: 'Focus on the basic concept and give a simple practical example.',
    2: 'Focus on a common development task and the steps you would take.',
    3: 'Include a realistic edge case and ask for a reasoned technical solution.',
    4: 'Include scale, reliability, security, or performance trade-offs.',
    5: 'Include architectural constraints and ask for a defensible engineering decision.',
  };
  const available = scenarios.filter((q) => !isSimilarQuestion(q, askedQuestions));
  if (available.length) {
    return `${available[Math.floor(Math.random() * available.length)]} ${levelPrompts[difficulty] || levelPrompts[3]}`;
  }
  const angles = ['backward compatibility and versioning','accessibility and user experience','data privacy and compliance','deployment automation and rollback','observability and incident response','team collaboration and code review','resource constraints and cost optimization','testing strategy and release confidence'];
  for (let i = 0; i < angles.length; i += 1) {
    const angle = angles[(askedQuestions.length + i) % angles.length];
    const candidate = `For a ${topic} application, explain how you would address ${angle} in a real project. Include the decisions you would make, the risks you would watch for, and how you would validate the result.`;
    if (!isSimilarQuestion(candidate, askedQuestions)) return candidate;
  }
  return `For a new ${topic} project, describe a practical engineering decision about architecture, testing, or production readiness and justify it with a concrete scenario (${askedQuestions.length + 1}).`;
};

const generateQuestion = async (topic, difficulty, askedQuestions = [], interviewHistory = [], resumeProfile = null) => {
  const difficultyLabels = { 1: 'Beginner', 2: 'Easy', 3: 'Intermediate', 4: 'Hard', 5: 'Expert' };
  const previousList = [...new Set([...(askedQuestions || []), ...(interviewHistory || [])].filter(Boolean))];
  const randomFocus = FOCUS_AREAS[Math.floor(Math.random() * FOCUS_AREAS.length)];
  const resumeContext = resumeProfile
    ? `\nCandidate resume context (use only when relevant):\nSkills: ${(resumeProfile.skills || []).join(', ') || 'Not specified'}\nExperience: ${resumeProfile.experience || 'Not specified'}\nProfile summary: ${resumeProfile.summary || 'Not specified'}\nSuggested topics: ${(resumeProfile.suggestedTopics || []).join(', ') || 'Not specified'}\nCreate questions that connect the selected topic to the candidate's actual skills, projects, and experience. Do not invent details that are not in this profile.`
    : '';

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await safeGroqChat({
        messages: [
          {
            role: 'system',
            content: `You are a senior technical interviewer for ${topic}. Difficulty: ${difficultyLabels[difficulty] || 'Intermediate'} (${difficulty}/5). Question angle: ${randomFocus}.${resumeContext} Generate ONE specific, answerable interview question. Vary the subject and scenario; do not use generic wording. Do not repeat or paraphrase any question in this list:\n${previousList.slice(-35).map((q, i) => `${i + 1}. ${q}`).join('\n')}\nReturn only the question text, without numbering or introduction.`,
          },
          { role: 'user', content: `Create a fresh ${difficultyLabels[difficulty]} interview question about ${topic}. Attempt ${attempt + 1}.` },
        ],
        temperature: 1.0,
        max_tokens: 260,
      });
      const question = response?.choices?.[0]?.message?.content?.trim().replace(/^["']|["']$/g, '');
      if (question && question.length > 20 && !isSimilarQuestion(question, previousList)) return question;
    } catch (err) {
      console.error('Groq question generation failed:', err.message);
    }
  }
  return buildFallbackQuestion(topic, difficulty, previousList);
};

/**
 * Evaluate a candidate's answer
 */

const evaluateAnswer = async (question, answer, difficulty, topic) => {
  const cleanAnswer = String(answer || '').trim();
  if (cleanAnswer.length < 3) {
    return {
      score: 0,
      evaluation: 'No answer was provided. This question has been scored as unanswered.',
      strengthPoints: [],
      weakPoints: ['No answer provided', 'The concept could not be assessed'],
      suggestedDifficultyChange: -1,
    };
  }

  try {
    const response = await safeGroqChat({
      messages: [
        {
          role: 'system',
          content: `You are a strict but fair technical interviewer assessing a candidate for a ${topic} interview. Question difficulty: ${difficulty}/5.
Evaluate the answer against the exact question. Do NOT reward length, confidence, buzzwords, or generic statements by themselves. Check relevance, technical correctness, reasoning, practical detail, and completeness.
Scoring rubric (use whole-number scores only): 0 = blank or entirely unrelated; 1-2 = mostly unrelated or fundamentally incorrect; 3-4 = incorrect answer with only a small relevant point or major technical errors; 5-6 = partially correct answer with important gaps; 7-8 = correct and relevant with good explanation and only minor omissions; 9-10 = accurate, complete, well-reasoned, and supported by practical detail.
A long irrelevant answer must score 0-2. A fundamentally wrong answer must score 0-3, not 4.5 or 5. A short but correct answer can score well. Return an integer from 0 to 10, never a decimal. Never give a default or average score. Base the score only on evidence in the candidate's answer.
Return ONLY valid JSON: {"score": number, "evaluation": "specific 2-4 sentence feedback", "strengthPoints": ["specific demonstrated strengths"], "weakPoints": ["specific missing or incorrect points"], "suggestedDifficultyChange": -1|0|1}
For score <= 4 use -1; for 5-7 use 0; for >= 8 use 1. If irrelevant or incorrect, strengthPoints must be empty and weakPoints must explain why.`,
        },
        { role: 'user', content: `Topic: ${topic}\nQuestion: ${question}\nCandidate answer: ${cleanAnswer}` },
      ],
      temperature: 0.1,
      max_tokens: 700,
    });
    const parsed = response?.choices?.[0]?.message?.content
      ? parseJSON(response.choices[0].message.content) : null;
    if (parsed && Number.isFinite(Number(parsed.score))) {
      const score = Math.floor(Math.max(0, Math.min(10, Number(parsed.score))));
      return {
        score,
        evaluation: String(parsed.evaluation || 'The answer was evaluated against the question requirements.'),
        strengthPoints: Array.isArray(parsed.strengthPoints) ? parsed.strengthPoints.map(String) : [],
        weakPoints: Array.isArray(parsed.weakPoints) ? parsed.weakPoints.map(String) : [],
        suggestedDifficultyChange: score <= 4 ? -1 : score >= 8 ? 1 : 0,
      };
    }
  } catch (err) {
    console.error('Groq evaluation failed:', err.message);
  }

  // Offline fallback checks relevance rather than rewarding answer length.
  const stopWords = new Set(['the','and','for','with','that','this','from','have','has','had','are','was','were','will','would','could','should','what','when','where','which','while','about','into','your','you','their','them','they','then','than','there','here','how','why','can','does','did','not','but','use','using','used','also','such','like','its','our','out','all','any','one','two','more','some','very','explain','describe','discuss','application','system','question']);
  const tokens = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9.+#]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w));
  const questionTokens = [...new Set(tokens(`${topic} ${question}`))];
  const answerTokens = [...new Set(tokens(cleanAnswer))];
  const overlap = questionTokens.filter((word) => answerTokens.includes(word));
  const relevance = questionTokens.length ? overlap.length / questionTokens.length : 0;
  const technicalPattern = /api|function|class|object|array|database|query|component|state|props|event|loop|async|await|promise|index|schema|http|token|cache|memory|server|client|error|test|security|algorithm|complexity|node|react|javascript|python|sql|mongo|html|css/i;

  let score = 1;
  let evaluation = 'The answer does not demonstrate enough relevant technical understanding to score well. Identify the key concept in the question and explain it accurately with a practical example.';
  let strengthPoints = [];
  let weakPoints = ['The answer does not clearly address the main requirement of the question'];

  if (relevance >= 0.35 && answerTokens.length >= 8 && technicalPattern.test(cleanAnswer)) {
    score = 5;
    evaluation = 'The answer contains relevant technical concepts, but the automated fallback cannot fully verify every technical claim. Add a precise explanation, correct steps, and a practical example.';
    strengthPoints = ['Some relevant technical concepts were mentioned'];
    weakPoints = ['Technical correctness and completeness need further verification'];
  } else if (relevance >= 0.18 && answerTokens.length >= 5) {
    score = 3;
    evaluation = 'The answer is only partially related to the question and does not explain the key concept sufficiently. Focus on the exact requirement and support your response with a correct technical example.';
    weakPoints = ['Important parts of the question were not addressed', 'More accurate technical explanation is needed'];
  }
  return {
    score,
    evaluation,
    strengthPoints,
    weakPoints,
    suggestedDifficultyChange: score <= 4 ? -1 : 0,
  };
};

/**
 * Generate a comprehensive final interview report
 */
const generateFinalReport = async (interview) => {
  const answeredQuestions = interview.answers.filter((a) => !a.skipped);
  const skippedCount = interview.answers.filter((a) => a.skipped).length;
  const totalScore = answeredQuestions.reduce((sum, a) => sum + (a.score || 0), 0);
  const avgScore = answeredQuestions.length > 0 ? (totalScore / answeredQuestions.length).toFixed(1) : 0;

  const qaHistory = interview.answers.map((a, i) => ({
    q: i + 1,
    question: a.questionText,
    answer: a.skipped ? '[SKIPPED]' : a.answerText?.substring(0, 200),
    score: a.score,
    skipped: a.skipped,
  }));

  try {
    const response = await safeGroqChat({
      messages: [
        {
          role: 'system',
          content: `You are an expert interview assessor. Generate a comprehensive final report for a ${interview.topic} interview.

Return ONLY valid JSON with:
- overallScore: number (1-10 calculated from actual scores)
- strengths: array of 3-5 specific strength strings
- weaknesses: array of 3-5 specific weakness strings  
- recommendations: array of 3-5 actionable recommendation strings
- summary: string (3-4 sentences overall assessment mentioning topic, performance level, and growth areas)

Base your analysis on the actual Q&A data provided. No additional text.`,
        },
        {
          role: 'user',
          content: `Topic: ${interview.topic}
Average Score: ${avgScore}/10
Questions Answered: ${answeredQuestions.length}
Questions Skipped: ${skippedCount}
Difficulty Reached: ${interview.difficulty}/5

Q&A Summary:
${JSON.stringify(qaHistory, null, 2)}`,
        },
      ],
      temperature: 0.4,
      max_tokens: 1024,
    });

    if (response) {
      const content = response.choices[0].message.content;
      const parsed = parseJSON(content);
      if (parsed) return { ...parsed, overallScore: Number(avgScore) };
    }
  } catch (err) {
    console.error('Groq final report generation failed:', err);
  }

  const actualAverage = Number(avgScore) || 0;
  const strengths = actualAverage >= 7
    ? ['Several answers demonstrated relevant technical understanding']
    : actualAverage >= 4
      ? ['Some answers included relevant concepts that can be developed further']
      : ['The candidate completed the assessment and identified topics to revisit'];
  const weaknesses = skippedCount > 0
    ? [`${skippedCount} question(s) were skipped`]
    : [];
  if (actualAverage < 7) weaknesses.push('Several responses need stronger relevance, accuracy, or technical detail');
  weaknesses.push('Review the question-by-question feedback for specific knowledge gaps');

  return {
    overallScore: actualAverage,
    strengths,
    weaknesses,
    recommendations: [
      `Review the core concepts and practical use cases of ${interview.topic}`,
      'Practise explaining technical answers with a correct example and clear reasoning',
      'Reattempt questions where the feedback identifies missing or incorrect concepts',
    ],
    summary: `The candidate completed an adaptive ${interview.topic} interview with ${answeredQuestions.length} answered and ${skippedCount} skipped questions. The recorded average score is ${actualAverage}/10. This fallback report is conservative because the AI report service was unavailable; use the individual question feedback for specific guidance.`,
  };
};


/**
 * AI-powered placement readiness analysis
 * Uses resume, interview, and technical skill assessment data.
 */
const analyzePlacementReadiness = async (candidateData) => {
  const safeData = {
    candidateType: candidateData.candidateType || 'fresher',
    resume: candidateData.resume || null,
    interviews: Array.isArray(candidateData.interviews)
      ? candidateData.interviews.slice(0, 5)
      : [],
    skillAssessment: candidateData.skillAssessment || null,
  };

  const fallback = {
    summary: 'AI analysis is currently unavailable. The candidate analysis is based on available assessment data.',
    strengths: [],
    weakAreas: [],
    missingSkills: [],
    communicationGaps: [],
    recommendations: [
      'Review the technical topics covered in previous interviews.',
      'Practise explaining technical concepts with practical examples.',
      'Complete a technical skill assessment to identify knowledge gaps.',
    ],
    resumeAnalysis: 'Resume information is available for further review.',
    interviewAnalysis: 'Review previous interview scores and feedback.',
    skillAnalysis: 'Complete a technical skill assessment for detailed analysis.',
  };

  try {
    const response = await safeGroqChat({
      messages: [
        {
          role: 'system',
          content: `You are an expert IT placement readiness analyst.

Analyze the candidate's actual resume, interview performance, and technical skill assessment.

CANDIDATE TYPE: ${safeData.candidateType}

Apply the following candidate-specific analysis rules:

1. FRESHER:
- Focus on programming fundamentals, OOP, DSA, problem-solving, and basic databases.
- Recommend beginner-friendly technical interview preparation.
- Identify opportunities to build academic and practical projects.
- Recommend Git, basic development tools, and communication practice.
- Do not expect professional work experience.

2. INTERNSHIP:
- Focus on practical development skills and the ability to contribute to real projects.
- Evaluate JavaScript, React, Node.js, APIs, databases, Git, and deployment where relevant.
- Recommend hands-on projects and internship-level coding assignments.
- Identify gaps in practical implementation and technical interview preparation.
- Recommend relevant beginner or intermediate certifications when useful.

3. EXPERIENCED:
- Focus on system design, software architecture, scalability, database optimization, security, testing, and cloud technologies where relevant.
- Evaluate professional-level technical problem-solving.
- Recommend advanced projects and architecture-based interview preparation.
- Identify gaps in leadership, technical decision-making, and domain expertise only when supported by the available data.
- Do not recommend beginner-level topics when the candidate has already demonstrated proficiency.

Identify:
1. Actual technical strengths demonstrated in the data.
2. Technical weak areas based on interview feedback and skill scores.
3. Important industry skills missing from the resume.
4. Communication gaps only when supported by available answer data.
5. Practical recommendations for improving placement readiness.

IMPORTANT RULES:
- Recommendations must match the candidate type.
- Prioritize the candidate's actual weaknesses and missing skills.
- Do not repeat skills already demonstrated unless improvement is needed.
- Do not invent candidate experience, projects, skills, or achievements.
- Do not assume a communication problem just because an answer is short.
- If information is unavailable, clearly mention that it could not be assessed.
- Return actionable recommendations rather than generic advice.

Return ONLY valid JSON with this exact structure:
{
  "summary": "Overall candidate analysis",
  "strengths": ["strength 1"],
  "weakAreas": ["weak area 1"],
  "missingSkills": ["skill 1"],
  "communicationGaps": ["gap 1"],
  "recommendations": ["actionable recommendation 1"],
  "resumeAnalysis": "Resume analysis",
  "interviewAnalysis": "Interview performance analysis",
  "skillAnalysis": "Technical skill analysis"
}

All list fields must be arrays of strings.`
,
        },
        {
          role: 'user',
          content: JSON.stringify(safeData).substring(0, 12000),
        },
      ],
      temperature: 0.3,
      max_tokens: 1500,
    });

    const content = response?.choices?.[0]?.message?.content;
    const parsed = content ? parseJSON(content) : null;

    if (parsed && typeof parsed === 'object') {
      const listFields = [
        'strengths',
        'weakAreas',
        'missingSkills',
        'communicationGaps',
        'recommendations',
      ];

      const result = { ...fallback, ...parsed };

      listFields.forEach((field) => {
        result[field] = Array.isArray(parsed[field])
          ? parsed[field].map(String)
          : fallback[field];
      });

      return result;
    }
  } catch (err) {
    console.error('Placement readiness AI analysis failed:', err.message);
  }

  return fallback;
};


module.exports = {
  safeGroqChat,
  analyzeResume,
  generateQuestion,
  evaluateAnswer,
  generateFinalReport,
  heuristicResumeAnalysis,
  analyzePlacementReadiness,
};