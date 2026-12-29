
const express = require('express');
const router = express.Router();

const {
  generateSkillQuestions,
  submitSkillAssessment,
  getSkillAssessmentHistory,
} = require('../controllers/skillAssessmentController');

const { protect } = require('../middleware/auth');

// Generate questions for selected skills
router.post('/generate', protect, generateSkillQuestions);

// Submit answers and evaluate assessment
router.post('/submit', protect, submitSkillAssessment);

// Get previous skill assessment results
router.get('/history', protect, getSkillAssessmentHistory);

module.exports = router;
