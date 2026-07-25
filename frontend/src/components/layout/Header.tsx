import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';

interface HeaderProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
}

const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  ciso: 'CISO / Executive',
  manager: 'Security Manager',
  employee: 'Employee',
};

const roleColors: Record<Role, string> = {
  admin: 'bg-purple-600',
  ciso: 'bg-blue-600',
  manager: 'bg-emerald-600',
  employee: 'bg-amber-600',
};

const roleAvatarColors: Record<Role, string> = {
  admin: 'from-purple-500 to-violet-600',
  ciso: 'from-blue-500 to-cyan-600',
  manager: 'from-emerald-500 to-teal-600',
  employee: 'from-amber-500 to-orange-600',
};

export default function Header({ currentRole, onRoleChange }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700 flex items-center justify-between px-8">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">
          {roleLabels[currentRole]} View
        </h2>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${roleColors[currentRole]}`}>
          {roleLabels[currentRole]}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-sm text-dark-400 hidden md:block">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>

        {/* Notifications */}
        <button className="relative p-2 text-dark-400 hover:text-white transition-colors rounded-lg hover:bg-dark-800">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-dark-800 transition-all group"
          >
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleAvatarColors[currentRole]} flex items-center justify-center shadow-md`}>
              <span className="text-white text-sm font-bold">
                {user?.name?.charAt(0) || currentRole.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-white group-hover:text-primary-300 transition-colors">{user?.name || 'User'}</p>
              <p className="text-xs text-dark-400">{user?.email}</p>
            </div>
            <svg className={`w-4 h-4 text-dark-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown menu */}
          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-64 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl shadow-black/40 z-50 overflow-hidden">
                <div className="p-4 border-b border-dark-700">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${roleAvatarColors[currentRole]} flex items-center justify-center`}>
                      <span className="text-white font-bold">{user?.name?.charAt(0) || 'U'}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{user?.name}</p>
                      <p className="text-xs text-dark-400">{user?.email}</p>
                    </div>
                  </div>
                </div>
                <div className="p-2">
                  <div className="px-3 py-2 text-xs text-dark-500 uppercase tracking-wider">Role</div>
                  <div className="px-3 py-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white ${roleColors[currentRole]}`}>
                      <span className="w-1.5 h-1.5 bg-white/60 rounded-full"></span>
                      {roleLabels[currentRole]}
                    </span>
                  </div>
                </div>
                <div className="border-t border-dark-700 p-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
