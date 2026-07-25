import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import LabsPage from './pages/LabsPage';
import MITREPage from './pages/MITREPage';
import NISTPage from './pages/NISTPage';
import AnalyticsPage from './pages/AnalyticsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import ExportPage from './pages/ExportPage';
import SettingsPage from './pages/SettingsPage';
import DepartmentsPage from './pages/DepartmentsPage';
import AIIAdvisorPage from './pages/AIAdvisorPage';
import TrainingPlansPage from './pages/TrainingPlansPage';
import GapExplorerPage from './pages/GapExplorerPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ForecastPage from './pages/ForecastPage';
import AlertsPage from './pages/AlertsPage';
import MitreCoveragePage from './pages/MitreCoveragePage';
import LabExecutionPage from './pages/LabExecutionPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="departments" element={<DepartmentsPage />} />
        <Route path="labs" element={<LabsPage />} />
        <Route path="labs/:labId/execute" element={<LabExecutionPage />} />
        <Route path="mitre" element={<MITREPage />} />
        <Route path="nist" element={<NISTPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="recommendations" element={<RecommendationsPage />} />
        <Route path="ai-advisor" element={<AIIAdvisorPage />} />
        <Route path="training-plans" element={<TrainingPlansPage />} />
        <Route path="gap-explorer" element={<GapExplorerPage />} />
        <Route path="forecast" element={<ForecastPage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="export" element={<ExportPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
