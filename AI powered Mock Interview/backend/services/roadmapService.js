
const { safeGroqChat } = require('./groqService');

const generateLearningRoadmap = async (candidateData) => {
  const fallbackRoadmap = [
    {
      category: 'technology',
      title: 'Strengthen Core Technical Skills',
      description:
        'Revise important programming concepts and practise technical questions regularly.',
      priority: 'high',
      completed: false,
    },
    {
      category: 'interview',
      title: 'Practise Technical Interviews',
      description:
        'Practise explaining technical concepts with examples and real-world applications.',
      priority: 'high',
      completed: false,
    },
    {
      category: 'project',
      title: 'Build a Practical Project',
      description:
        'Build and deploy a project demonstrating your technical skills.',
      priority: 'medium',
      completed: false,
    },
  ];

  try {
    const response = await safeGroqChat({
      messages: [
        {
          role: 'system',
          content: `You are an expert IT placement mentor.

Create a personalized learning roadmap using the candidate's actual assessment data.

Consider:
1. Candidate type.
2. Weak technical areas.
3. Missing industry skills.
4. Technical assessment scores.
5. Interview performance.
6. AI recommendations.

Create 5 to 8 practical roadmap tasks.

Prioritize important weaknesses first.

Each roadmap item must have:
- category: technology, project, certification, interview, or communication
- title: short task title
- description: clear actionable learning instructions
- priority: high, medium, or low
- completed: always false

Do not invent candidate achievements or claim completed work.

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
          content: JSON.stringify(candidateData).substring(0, 12000),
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

    const roadmap = parsed.roadmap
      .filter(
        (item) =>
          item &&
          typeof item.title === 'string' &&
          typeof item.description === 'string'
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
    console.error('Learning roadmap generation failed:', error.message);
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
};
