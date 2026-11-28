
import api from './axios';

// Get the latest placement readiness report
export const getReadiness = async () => {
  return await api.get('/readiness');
};

// Generate a new placement readiness report
export const analyzeReadiness = async (candidateType = 'fresher') => {
  return await api.post('/readiness/analyze', { candidateType });
};

// Get personalized learning roadmap
// Get personalized learning roadmap
export const getLearningRoadmap = async () => {
  return await api.get('/readiness/roadmap');
};

// Update roadmap task completion status
export const updateRoadmapProgress = async (itemId, completed) => {
  return await api.patch(`/readiness/roadmap/${itemId}`, {
    completed,
  });
};

// Get readiness assessment history
export const getReadinessHistory = async () => {
  return await api.get('/readiness/history');
};
