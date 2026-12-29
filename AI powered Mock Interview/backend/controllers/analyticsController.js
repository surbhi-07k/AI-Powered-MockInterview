const Interview = require('../models/Interview');

// @desc    Get holistic candidate analytics
// @route   GET /api/analytics
// @access  Private
const getAnalytics = async (req, res) => {
  const interviews = await Interview.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .lean();

  const totalInterviews = interviews.length;

  if (totalInterviews === 0) {
    return res.json({
      success: true,
      data: {
        totalInterviews: 0,
        averageScore: 0,
        bestTopic: 'None',
        currentStreak: 0,
        scoreOverTime: [],
        topicPerformance: [],
        difficultyDistribution: [
          { name: 'Beginner (L1)', value: 0 },
          { name: 'Easy (L2)', value: 0 },
          { name: 'Intermediate (L3)', value: 0 },
          { name: 'Hard (L4)', value: 0 },
          { name: 'Expert (L5)', value: 0 },
        ],
        recentInterviews: [],
      },
    });
  }

  // Calculate scores per interview
  const scores = [];
  const topicScores = {};
  const difficultyCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  interviews.forEach((item) => {
    // Collect difficulties
    const diff = item.difficulty || 2;
    if (difficultyCounts[diff] !== undefined) {
      difficultyCounts[diff]++;
    }

    // Determine interview overall score
    let score = null;
    if (item.finalReport && item.finalReport.overallScore !== undefined) {
      score = Number(item.finalReport.overallScore);
    } else if (item.answers && item.answers.length > 0) {
      const answered = item.answers.filter((a) => !a.skipped && a.score !== undefined);
      if (answered.length > 0) {
        score = answered.reduce((s, a) => s + a.score, 0) / answered.length;
      }
    }

    if (score !== null && !isNaN(score)) {
      scores.push(score);

      const topic = item.topic || 'General';
      if (!topicScores[topic]) {
        topicScores[topic] = [];
      }
      topicScores[topic].push(score);
    }
  });

  const averageScore =
    scores.length > 0
      ? (scores.reduce((sum, s) => sum + s, 0) / scores.length).toFixed(1)
      : 0;

  // Best topic
  let bestTopic = 'General';
  let highestAvg = -1;

  Object.entries(topicScores).forEach(([topic, tScores]) => {
    const avg = tScores.reduce((s, x) => s + x, 0) / tScores.length;
    if (avg > highestAvg) {
      highestAvg = avg;
      bestTopic = topic;
    }
  });

  // Topic performance for chart
  const topicPerformance = Object.entries(topicScores).map(([topic, tScores]) => ({
    topic,
    avgScore: Number((tScores.reduce((s, x) => s + x, 0) / tScores.length).toFixed(1)),
    count: tScores.length,
  }));

  // Score over time (chronological order)
  const scoreOverTime = [...interviews]
    .reverse()
    .slice(-10)
    .map((item, idx) => {
      let score = 5;
      if (item.finalReport && item.finalReport.overallScore !== undefined) {
        score = Number(item.finalReport.overallScore);
      } else if (item.answers && item.answers.length > 0) {
        const answered = item.answers.filter((a) => !a.skipped && a.score !== undefined);
        if (answered.length > 0) {
          score = answered.reduce((s, a) => s + a.score, 0) / answered.length;
        }
      }
      return {
        session: `S${idx + 1}`,
        score: Number(score.toFixed(1)),
        topic: item.topic,
        date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      };
    });

  // Difficulty distribution
  const difficultyDistribution = [
    { name: 'Beginner (L1)', value: difficultyCounts[1] },
    { name: 'Easy (L2)', value: difficultyCounts[2] },
    { name: 'Intermediate (L3)', value: difficultyCounts[3] },
    { name: 'Hard (L4)', value: difficultyCounts[4] },
    { name: 'Expert (L5)', value: difficultyCounts[5] },
  ];

  // Calculate streak (days with at least 1 interview)
  let currentStreak = 0;
  if (interviews.length > 0) {
    const interviewDates = [
      ...new Set(
        interviews.map((i) => new Date(i.createdAt).toISOString().split('T')[0])
      ),
    ].sort().reverse();

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (interviewDates.includes(today) || interviewDates.includes(yesterday)) {
      currentStreak = 1;
      let checkDate = new Date(interviewDates[0]);
      for (let i = 1; i < interviewDates.length; i++) {
        checkDate.setDate(checkDate.getDate() - 1);
        const expected = checkDate.toISOString().split('T')[0];
        if (interviewDates[i] === expected) {
          currentStreak++;
        } else {
          break;
        }
      }
    }
  }

  // Format recent interviews
  const recentInterviews = interviews.slice(0, 5).map((item) => {
    let score = null;
    if (item.finalReport && item.finalReport.overallScore !== undefined) {
      score = Number(item.finalReport.overallScore);
    } else if (item.answers && item.answers.length > 0) {
      const answered = item.answers.filter((a) => !a.skipped && a.score !== undefined);
      if (answered.length > 0) {
        score = answered.reduce((s, a) => s + a.score, 0) / answered.length;
      }
    }

    return {
      _id: item._id,
      id: item._id,
      topic: item.topic,
      difficulty: item.difficulty,
      status: item.status,
      overallScore: score ? Number(score.toFixed(1)) : null,
      totalQuestions: item.totalQuestions || 10,
      createdAt: item.createdAt,
    };
  });

  res.json({
    success: true,
    data: {
      totalInterviews,
      averageScore: Number(averageScore),
      bestTopic,
      currentStreak,
      scoreOverTime,
      topicPerformance,
      difficultyDistribution,
      recentInterviews,
    },
  });
};

module.exports = { getAnalytics };
