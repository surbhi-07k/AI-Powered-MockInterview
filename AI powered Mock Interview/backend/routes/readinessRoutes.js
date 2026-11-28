
const express = require('express');
const router = express.Router();

const {
  analyzeCandidateReadiness,
  getReadiness,
  getReadinessHistory,
  getLearningRoadmap,
  updateRoadmapProgress,
} = require('../controllers/readinessController');

const { protect } = require('../middleware/auth');

// All routes require authentication
router.post('/analyze', protect, analyzeCandidateReadiness);
router.get('/history', protect, getReadinessHistory);
router.get('/', protect, getReadiness);
router.get('/roadmap', protect, getLearningRoadmap);
router.patch('/roadmap/:itemId', protect, updateRoadmapProgress);

module.exports = router;
