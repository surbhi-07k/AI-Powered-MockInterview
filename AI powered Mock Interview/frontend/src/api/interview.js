import api from './axios';

export const startInterview = async (data) => {
  return await api.post('/interview/start', data);
};

export const submitAnswer = async (id, data) => {
  return await api.post(`/interview/${id}/answer`, data);
};

export const skipQuestion = async (id, data = {}) => {
  return await api.post(`/interview/${id}/skip`, data);
};

export const endInterview = async (id) => {
  return await api.post(`/interview/${id}/end`);
};

export const getInterviewHistory = async () => {
  return await api.get('/interview/history');
};

export const getInterviewById = async (id) => {
  return await api.get(`/interview/${id}`);
};
