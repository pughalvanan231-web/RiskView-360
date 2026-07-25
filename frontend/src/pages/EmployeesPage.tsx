import { useState, useEffect } from 'react';
import { getUsers, getUser } from '../api/client';
import { User, UserDetail } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const PAGE_SIZE = 10;

export default function EmployeesPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterDept, setFilterDept] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<'name' | 'department' | 'role'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const params: Record<string, string> = {};
        if (filterDept) params.department = filterDept;
        if (filterRole) params.role = filterRole;
        const res = await getUsers(params);
        setUsers(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [filterDept, filterRole]);

  const handleSelectUser = async (userId: string) => {
    try {
      const res = await getUser(userId);
      setSelectedUser(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSort = (field: 'name' | 'department' | 'role') => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  if (loading) return <LoadingSpinner />;

  const departments = [...new Set(users.map(u => u.department))].sort();
  const roles = [...new Set(users.map(u => u.role))].sort();

  const filtered = users.filter(u => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department.toLowerCase().includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortField].toLowerCase();
    const bVal = b[sortField].toLowerCase();
    return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 70) return 'text-amber-400';
    return 'text-red-400';
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2);

  if (selectedUser) {
    const completionRate = selectedUser.total_labs > 0
      ? ((selectedUser.completed_labs / selectedUser.total_labs) * 100).toFixed(0)
      : '0';

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button onClick={() => setSelectedUser(null)} className="p-2 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors">
            <svg className="w-5 h-5 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
              {getInitials(selectedUser.name)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{selectedUser.name}</h1>
              <p className="text-dark-400 text-sm">{selectedUser.email}</p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-600/20 text-primary-400 ml-auto">
            {selectedUser.department}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
            selectedUser.role === 'ciso' ? 'bg-blue-500/20 text-blue-400' :
            selectedUser.role === 'manager' ? 'bg-emerald-500/20 text-emerald-400' :
            'bg-amber-500/20 text-amber-400'
          }`}>{selectedUser.role}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <p className="text-xs text-dark-400 uppercase tracking-wider">Completed</p>
            <p className="text-2xl font-bold text-white mt-1">{selectedUser.completed_labs}</p>
            <p className="text-xs text-dark-500 mt-0.5">of {selectedUser.total_labs} labs</p>
          </div>
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <p className="text-xs text-dark-400 uppercase tracking-wider">Completion</p>
            <p className={`text-2xl font-bold mt-1 ${Number(completionRate) >= 70 ? 'text-emerald-400' : Number(completionRate) >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
              {completionRate}%
            </p>
          </div>
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <p className="text-xs text-dark-400 uppercase tracking-wider">Avg Score</p>
            <p className={`text-2xl font-bold mt-1 ${getScoreColor(selectedUser.average_score || 0)}`}>
              {selectedUser.average_score}%
            </p>
          </div>
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <p className="text-xs text-dark-400 uppercase tracking-wider">Risk Level</p>
            <p className={`text-2xl font-bold mt-1 ${
              (selectedUser.average_score || 0) >= 85 ? 'text-emerald-400' :
              (selectedUser.average_score || 0) >= 70 ? 'text-amber-400' : 'text-red-400'
            }`}>
              {(selectedUser.average_score || 0) >= 85 ? 'Low' : (selectedUser.average_score || 0) >= 70 ? 'Medium' : 'High'}
            </p>
          </div>
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden mt-4">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-400 transition-all"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="text-xs text-dark-500 mt-2 text-center">Progress</p>
          </div>
        </div>

        {selectedUser.weak_areas && selectedUser.weak_areas.length > 0 && (
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
            <h3 className="text-sm font-medium text-dark-400 mb-3">Weak Areas</h3>
            <div className="flex flex-wrap gap-2">
              {selectedUser.weak_areas.map((area, i) => (
                <span key={i} className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">{area}</span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-dark-400 mb-4">Lab History ({selectedUser.lab_history?.length || 0} labs)</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Lab</th>
                  <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Category</th>
                  <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Difficulty</th>
                  <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Score</th>
                  <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Status</th>
                  <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Attempts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {selectedUser.lab_history?.map((lab, i) => (
                  <tr key={i} className="hover:bg-dark-800/50">
                    <td className="py-3 text-sm text-white">{lab.lab_title}</td>
                    <td className="py-3 text-sm text-dark-300">{lab.category}</td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        lab.difficulty === 'expert' ? 'bg-red-500/20 text-red-400' :
                        lab.difficulty === 'advanced' ? 'bg-orange-500/20 text-orange-400' :
                        lab.difficulty === 'intermediate' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-emerald-500/20 text-emerald-400'
                      }`}>{lab.difficulty}</span>
                    </td>
                    <td className="py-3">
                      <span className={`text-sm font-medium ${getScoreColor(lab.score)}`}>{lab.score}%</span>
                    </td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        lab.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}>{lab.completed ? 'Passed' : 'Failed'}</span>
                    </td>
                    <td className="py-3 text-sm text-dark-300">{lab.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Employees</h1>
          <p className="text-dark-400 mt-1">{users.length} team members across {departments.length} departments</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4">
          <p className="text-xs text-dark-400 uppercase tracking-wider">Total</p>
          <p className="text-2xl font-bold text-white">{users.length}</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4">
          <p className="text-xs text-dark-400 uppercase tracking-wider">CISOs</p>
          <p className="text-2xl font-bold text-blue-400">{users.filter(u => u.role === 'ciso').length}</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4">
          <p className="text-xs text-dark-400 uppercase tracking-wider">Managers</p>
          <p className="text-2xl font-bold text-emerald-400">{users.filter(u => u.role === 'manager').length}</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4">
          <p className="text-xs text-dark-400 uppercase tracking-wider">Analysts</p>
          <p className="text-2xl font-bold text-amber-400">{users.filter(u => u.role === 'employee').length}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Search by name, email, department..."
            className="w-full bg-dark-800 border border-dark-600 text-white text-sm rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-primary-500/50"
          />
        </div>
        <select
          value={filterDept}
          onChange={(e) => { setFilterDept(e.target.value); setCurrentPage(1); }}
          className="bg-dark-800 border border-dark-600 text-white text-sm rounded-lg px-4 py-2.5"
        >
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={filterRole}
          onChange={(e) => { setFilterRole(e.target.value); setCurrentPage(1); }}
          className="bg-dark-800 border border-dark-600 text-white text-sm rounded-lg px-4 py-2.5"
        >
          <option value="">All Roles</option>
          {roles.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-dark-900 border border-dark-700 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-700">
              <th className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider">Employee</th>
              <th onClick={() => handleSort('role')} className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider cursor-pointer hover:text-white">
                Role {sortField === 'role' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('department')} className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider cursor-pointer hover:text-white">
                Department {sortField === 'department' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800">
            {paginated.map((user) => (
              <tr key={user.id} className="hover:bg-dark-800/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500/20 to-purple-500/20 flex items-center justify-center text-xs font-bold text-primary-400">
                      {getInitials(user.name)}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{user.name}</p>
                      <p className="text-xs text-dark-500">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                    user.role === 'ciso' ? 'bg-blue-500/20 text-blue-400' :
                    user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                    user.role === 'manager' ? 'bg-emerald-500/20 text-emerald-400' :
                    'bg-amber-500/20 text-amber-400'
                  }`}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
                </td>
                <td className="px-6 py-4 text-sm text-dark-300">{user.department}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handleSelectUser(user.id)}
                    className="text-primary-400 hover:text-primary-300 text-sm font-medium flex items-center gap-1"
                  >
                    View Details
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-dark-400">
            Showing {(currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, sorted.length)} of {sorted.length}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm bg-dark-800 border border-dark-600 rounded-lg text-dark-300 hover:bg-dark-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = currentPage <= 3 ? i + 1 : currentPage + i - 2;
              if (page < 1 || page > totalPages) return null;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1.5 text-sm rounded-lg ${
                    page === currentPage
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-800 border border-dark-600 text-dark-300 hover:bg-dark-700'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm bg-dark-800 border border-dark-600 rounded-lg text-dark-300 hover:bg-dark-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
