const express = require('express');
const router = express.Router();
const {
  startInterview,
  submitAnswer,
  skipQuestion,
  endInterview,
  getInterviewHistory,
  getInterviewById,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');

router.post('/start', protect, startInterview);
router.get('/history', protect, getInterviewHistory);
router.get('/:id', protect, getInterviewById);
router.post('/:id/answer', protect, submitAnswer);
router.post('/:id/skip', protect, skipQuestion);
router.post('/:id/end', protect, endInterview);

module.exports = router;
