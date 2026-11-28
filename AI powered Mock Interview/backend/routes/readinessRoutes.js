
const express = require('express');
const router = express.Router();

const {
  analyzeCandidateReadiness,
  getReadiness,
  getReadinessHistory,
} = require('../controllers/readinessController');

const { protect } = require('../middleware/auth');

// All routes require authentication
router.post('/analyze', protect, analyzeCandidateReadiness);
router.get('/history', protect, getReadinessHistory);
router.get('/', protect, getReadiness);

module.exports = router;
