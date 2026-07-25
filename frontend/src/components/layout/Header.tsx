import { useAuth } from '../../context/AuthContext';
import { Bell, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const roleBadgeColors: Record<string, string> = {
  admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  ciso: 'bg-crimson-500/20 text-crimson-500 border-crimson-500/30',
  manager: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  team_lead: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  employee: 'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function Header() {
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const role = user?.role || 'employee';

  return (
    <header className="sticky top-0 z-40 bg-dark-950/80 backdrop-blur-lg border-b border-dark-700 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${roleBadgeColors[role] || roleBadgeColors.employee}`}>
          {role.replace('_', ' ').toUpperCase()}
        </span>
        <span className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <button onClick={() => alert('All caught up! No new notifications.')} className="relative p-2 text-gray-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-crimson-500 rounded-full" />
        </button>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-dark-900 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-crimson-500 to-crimson-700 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-white">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-400">{user?.email || ''}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-dark-900 border border-dark-700 rounded-lg shadow-xl py-2">
              <div className="px-4 py-2 border-b border-dark-700">
                <p className="text-xs text-gray-400">Signed in as</p>
                <p className="text-sm text-white font-medium">{user?.name}</p>
              </div>
              <button
                onClick={() => { logout(); setShowMenu(false); }}
                className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-dark-800"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
