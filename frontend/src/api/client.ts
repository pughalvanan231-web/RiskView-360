import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 30000,
});

export const loginUser = (data: any) => 
  api.post('/auth/login', data).then(r => r.data);

export const signupUser = (data: any) => 
  api.post('/auth/signup', data).then(r => r.data);

export const getDashboard = (orgId?: string) =>
  api.get('/dashboard', { params: { org_id: orgId } }).then(r => r.data);

export const getUsers = (params?: { department?: string; role?: string; org_id?: string }) =>
  api.get('/users', { params }).then(r => r.data);

export const getUser = (userId: string) =>
  api.get(`/users/${userId}`).then(r => r.data);

export const getLabs = (params?: { category?: string; difficulty?: string }) =>
  api.get('/labs', { params }).then(r => r.data);

export const getLab = (id: string) =>
  api.get(`/labs/${id}`).then(r => r.data);

export const getLabQuestions = (id: string) =>
  api.get(`/labs/${id}/questions`).then(r => r.data);

export const submitLabResult = (id: string, data: any) =>
  api.post(`/labs/${id}/submit`, data).then(r => r.data);

export const createLab = (data: Partial<import('../types').Lab>) =>
  api.post('/labs', data).then(r => r.data);

export const getLabCategories = () =>
  api.get('/labs/categories').then(r => r.data);

export const getMitreCoverage = (params?: { org_id?: string }) =>
  api.get('/mitre', { params }).then(r => r.data);

export const getMitreTactics = (params?: { org_id?: string }) =>
  api.get('/mitre/tactics', { params }).then(r => r.data);

export const getMitreTechniques = (params?: { tactic?: string; org_id?: string }) =>
  api.get('/mitre/techniques', { params }).then(r => r.data);

export const getMitreGaps = (params?: { org_id?: string }) =>
  api.get('/mitre/gaps', { params }).then(r => r.data);

export const getMitreDepartments = (params?: { org_id?: string }) =>
  api.get('/mitre/departments', { params }).then(r => r.data);

export const getMitreHistory = (params?: { org_id?: string }) =>
  api.get('/mitre/history', { params }).then(r => r.data);

export const getMitreRecommendations = (params?: { org_id?: string }) =>
  api.get('/mitre/recommendations', { params }).then(r => r.data);

export const getNistScores = (params?: { org_id?: string }) =>
  api.get('/nist', { params }).then(r => r.data);

export const getPosture = (params?: { org_id?: string }) =>
  api.get('/posture', { params }).then(r => r.data);

export const getHistory = (params?: { org_id?: string; months?: number }) =>
  api.get('/history', { params }).then(r => r.data);

export const getRecommendations = (params?: { org_id?: string }) =>
  api.get('/recommendations', { params }).then(r => r.data);

export const getPostureExport = (params?: { org_id?: string }) =>
  api.get('/riskview360/posture-export', { params }).then(r => r.data);

export const getDepartments = (params?: { org_id?: string }) =>
  api.get('/departments', { params }).then(r => r.data);

export const getDepartment = (deptId: string) =>
  api.get(`/departments/${deptId}`).then(r => r.data);

export const getAnalytics = (params?: { org_id?: string }) =>
  api.get('/analytics', { params }).then(r => r.data);

export const getForecast = (params?: { org_id?: string }) =>
  api.get('/forecast', { params }).then(r => r.data);

export const getAlerts = (params?: { org_id?: string }) =>
  api.get('/alerts', { params }).then(r => r.data);

export const getAISummary = (params?: { org_id?: string }) =>
  api.get('/ai-advisor', { params }).then(r => r.data);

export const getTrainingPlans = (params?: { org_id?: string }) =>
  api.get('/training-plans', { params }).then(r => r.data);

export const getCoverageGaps = (params?: { org_id?: string }) =>
  api.get('/coverage-gaps', { params }).then(r => r.data);

export const generateAllData = () =>
  api.post('/generate/data').then(r => r.data);

export const generateUsers = () =>
  api.post('/generate/users').then(r => r.data);

export const generateLabs = () =>
  api.post('/generate/labs').then(r => r.data);

export const getLeaderboard = (params?: { role?: string; org_id?: string }) =>
  api.get('/leaderboard', { params }).then(r => r.data);

export default api;
