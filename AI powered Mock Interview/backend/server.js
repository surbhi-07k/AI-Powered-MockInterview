require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const readinessRoutes = require('./routes/readinessRoutes');
const skillAssessmentRoutes = require('./routes/skillAssessmentRoutes');
const companyRoutes = require('./routes/companyRoutes');
const challengeRoutes = require('./routes/challengeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const mentorRoutes = require('./routes/mentorRoutes');

const app = express();

// Connect to MongoDB Atlas
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root Welcome endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Adaptive Mock Interview Engine Backend API is live!',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      resume: '/api/resume',
      interview: '/api/interview',
      analytics: '/api/analytics',
      readiness: '/api/readiness',
      skillAssessment: '/api/skill-assessment',
      company: '/api/company', challenges: '/api/challenges', admin: '/api/admin', mentor: '/api/mentor',
    },
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Adaptive Interview Engine API', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/readiness', readinessRoutes);
app.use('/api/skill-assessment', skillAssessmentRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/mentor', mentorRoutes);

// Catch-all 404 handler for unknown routes
app.use('*', (req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.originalUrl}` });
});

// Central Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Adaptive Interview Engine backend running on http://localhost:${PORT}`);
});
