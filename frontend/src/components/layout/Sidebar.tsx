import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, FlaskConical, Shield, Target,
  BarChart3, Lightbulb, Brain, GraduationCap, Search, TrendingUp,
  Bell, FileText, Settings, LogOut, Trophy
} from 'lucide-react';

const navItems = {
  admin: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { to: '/employees', icon: Users, label: 'Employees' },
    { to: '/departments', icon: Building2, label: 'Departments' },
    { to: '/labs', icon: FlaskConical, label: 'Labs' },
    { to: '/mitre', icon: Shield, label: 'MITRE ATT&CK' },
    { to: '/nist', icon: Target, label: 'NIST CSF' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/recommendations', icon: Lightbulb, label: 'Recommendations' },
    { to: '/ai-advisor', icon: Brain, label: 'AI Security Advisor' },
    { to: '/training-plans', icon: GraduationCap, label: 'Training Plans' },
    { to: '/gap-explorer', icon: Search, label: 'Gap Explorer' },
    { to: '/forecast', icon: TrendingUp, label: 'Risk Forecast' },
    { to: '/alerts', icon: Bell, label: 'Alert Center' },
    { to: '/export', icon: FileText, label: 'Export & Reports' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  ciso: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { to: '/departments', icon: Building2, label: 'Departments' },
    { to: '/mitre', icon: Shield, label: 'MITRE ATT&CK' },
    { to: '/nist', icon: Target, label: 'NIST CSF' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/recommendations', icon: Lightbulb, label: 'Recommendations' },
    { to: '/ai-advisor', icon: Brain, label: 'AI Security Advisor' },
    { to: '/training-plans', icon: GraduationCap, label: 'Training Plans' },
    { to: '/gap-explorer', icon: Search, label: 'Gap Explorer' },
    { to: '/forecast', icon: TrendingUp, label: 'Risk Forecast' },
    { to: '/alerts', icon: Bell, label: 'Alert Center' },
    { to: '/export', icon: FileText, label: 'Export & Reports' },
  ],
  manager: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { to: '/employees', icon: Users, label: 'Employees' },
    { to: '/departments', icon: Building2, label: 'Departments' },
    { to: '/labs', icon: FlaskConical, label: 'Labs' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/recommendations', icon: Lightbulb, label: 'Recommendations' },
    { to: '/training-plans', icon: GraduationCap, label: 'Training Plans' },
    { to: '/alerts', icon: Bell, label: 'Alerts' },
  ],
  team_lead: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { to: '/employees', icon: Users, label: 'Team Members' },
    { to: '/labs', icon: FlaskConical, label: 'Labs' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/training-plans', icon: GraduationCap, label: 'Training Plans' },
    { to: '/alerts', icon: Bell, label: 'Alerts' },
  ],
  employee: [
    { to: '/', icon: LayoutDashboard, label: 'My Dashboard' },
    { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    { to: '/labs', icon: FlaskConical, label: 'My Labs' },
    { to: '/recommendations', icon: Lightbulb, label: 'Recommended' },
    { to: '/training-plans', icon: GraduationCap, label: 'Training Plan' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || 'employee';
  const items = navItems[role as keyof typeof navItems] || navItems.employee;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-dark-950 border-r border-dark-700 flex flex-col z-50">
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-crimson-500 to-crimson-700 flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">RiskView360</h1>
            <p className="text-xs text-gray-400">Security Platform</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {items.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary-500 text-dark-950 shadow-[0_0_15px_rgba(52,224,143,0.3)]'
                  : 'text-dark-400 hover:text-white hover:bg-dark-900'
              }`
            }
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-dark-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-dark-900 w-full transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
