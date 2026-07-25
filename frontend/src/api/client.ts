import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

export const getDashboard = () => api.get('/dashboard');
export const getUsers = (params?: Record<string, string>) => api.get('/users', { params });
export const getUser = (id: string) => api.get(`/users/${id}`);
export const getLabs = (params?: Record<string, string>) => api.get('/labs', { params });
export const getLabCategories = () => api.get('/labs/categories');
export const getLabDetail = (id: string) => api.get(`/labs/${id}`);
export const getMitreCoverage = (params?: Record<string, string>) => api.get('/mitre', { params });
export const getMitreTechniques = (params?: Record<string, string>) => api.get('/mitre/techniques', { params });
export const getNistScores = (params?: Record<string, string>) => api.get('/nist', { params });
export const getPosture = (params?: Record<string, string>) => api.get('/posture', { params });
export const getHistory = (params?: Record<string, string>) => api.get('/history', { params });
export const getRecommendations = (params?: Record<string, string>) => api.get('/recommendations', { params });
export const getPostureExport = (params?: Record<string, string>) => api.get('/riskview360/posture-export', { params });
export const generateAllData = () => api.post('/generate/data');
export const generateUsers = () => api.post('/generate/users');
export const generateLabs = () => api.post('/generate/labs');

export default api;
