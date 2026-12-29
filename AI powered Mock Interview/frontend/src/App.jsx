import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ResumeUpload from './pages/ResumeUpload.jsx';
import InterviewSetup from './pages/InterviewSetup.jsx';
import InterviewRoom from './pages/InterviewRoom.jsx';
import InterviewReport from './pages/InterviewReport.jsx';
import History from './pages/History.jsx';
import Analytics from './pages/Analytics.jsx';
import Readiness from './pages/Readiness.jsx';
import ReadinessHistory from './pages/ReadinessHistory.jsx';
import RecruiterSimulator from './pages/RecruiterSimulator.jsx';
import ChallengeArena from './pages/ChallengeArena.jsx';
import RoleWorkspace from './pages/RoleWorkspace.jsx';
import SecurityCenter from './pages/SecurityCenter.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import PasswordReset from './pages/PasswordReset.jsx';
import MentorFeedback from './pages/MentorFeedback.jsx';

function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<PasswordReset />} />
          <Route path="/reset-password" element={<PasswordReset />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume"
            element={
              <ProtectedRoute>
                <ResumeUpload />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/setup"
            element={
              <ProtectedRoute>
                <InterviewSetup />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/:id"
            element={
              <ProtectedRoute>
                <InterviewRoom />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/:id/report"
            element={
              <ProtectedRoute>
                <InterviewReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/readiness"
            element={
              <ProtectedRoute>
                <Readiness />
              </ProtectedRoute>
            }
          />
          <Route
            path="/readiness-history"
            element={
              <ProtectedRoute>
                <ReadinessHistory />
              </ProtectedRoute>
            }
          />

          <Route path="/recruiter-simulator" element={<ProtectedRoute><RecruiterSimulator /></ProtectedRoute>} />
          <Route path="/challenge-arena" element={<ProtectedRoute><ChallengeArena /></ProtectedRoute>} />
          <Route path="/security" element={<ProtectedRoute><SecurityCenter /></ProtectedRoute>} />
          <Route path="/mentor-feedback" element={<ProtectedRoute><MentorFeedback /></ProtectedRoute>} />
          <Route path="/workspace" element={<ProtectedRoute><RoleWorkspace /></ProtectedRoute>} />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
