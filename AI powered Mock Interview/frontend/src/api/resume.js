import api from './axios';

export const uploadResume = async (formData) => {
  return await api.post('/resume/upload', formData);
};

export const getResume = async () => {
  return await api.get('/resume');
};
