import { useEffect, useState } from 'react';
import { getUsers, getUser } from '../api/client';
import { User, UserDetail } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Search, ChevronLeft, Award, AlertTriangle, BookOpen } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function EmployeesPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 8;

  useEffect(() => {
    getUsers().then(setUsers).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())) &&
    (!filterDept || u.department === filterDept)
  );
  const pages = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const departments = [...new Set(users.map(u => u.department))];

  const loadDetail = (id: string) => {
    setLoading(true);
    getUser(id).then(setSelected).finally(() => setLoading(false));
  };

  if (loading && !selected) return <LoadingSpinner />;

  if (selected) {
    const riskColor = selected.risk_level === 'Low' ? 'text-green-400' : selected.risk_level === 'Medium' ? 'text-amber-400' : selected.risk_level === 'High' ? 'text-orange-400' : 'text-red-500';
    return (
      <div className="space-y-6">
        <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to Employees
        </button>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-crimson-500 to-crimson-700 flex items-center justify-center text-white text-2xl font-bold">
              {selected.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-white">{selected.name}</h2>
              <p className="text-sm text-dark-400">{selected.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="px-2 py-1 bg-dark-800 border border-dark-700 rounded text-xs text-dark-300">{selected.department}</span>
                <span className="px-2 py-1 bg-dark-800 border border-dark-700 rounded text-xs text-dark-300">{selected.employee_role}</span>
                <span className="px-2 py-1 bg-dark-800 border border-dark-700 rounded text-xs text-dark-300">{selected.experience}</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${riskColor}`}>{selected.risk_level} Risk</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-white">{selected.average_score}</p>
              <p className="text-xs text-dark-400">Avg Score</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="bg-dark-800 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-white">{selected.completed_labs}</p>
              <p className="text-xs text-dark-400">Labs Completed</p>
            </div>
            <div className="bg-dark-800 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-white">{selected.completion_rate}%</p>
              <p className="text-xs text-dark-400">Completion Rate</p>
            </div>
            <div className="bg-dark-800 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-white">{selected.total_labs}</p>
              <p className="text-xs text-dark-400">Total Labs</p>
            </div>
            <div className="bg-dark-800 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-white">{selected.skill_level ? (selected.skill_level * 100).toFixed(0) : '—'}%</p>
              <p className="text-xs text-dark-400">Skill Level</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {selected.skill_radar && selected.skill_radar.length > 0 && (
            <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-dark-400 uppercase tracking-wider mb-4">Skill Radar</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={selected.skill_radar}>
                  <PolarGrid stroke="var(--bg-dark-800)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-dark-400)', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-dark-400)', fontSize: 10 }} />
                  <Radar name="Score" dataKey="value" stroke="var(--color-crimson-500)" fill="var(--color-crimson-500)" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="space-y-6">
            {selected.strengths && selected.strengths.length > 0 && (
              <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-3 flex items-center gap-2"><Award className="w-4 h-4" /> Strengths</h3>
                {selected.strengths.map((s, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-dark-700 last:border-0">
                    <span className="text-sm text-white">{s.category}</span>
                    <span className="text-sm font-medium text-green-400">{s.score}/100</span>
                  </div>
                ))}
              </div>
            )}
            {selected.weak_areas && selected.weak_areas.length > 0 && (
              <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Weak Areas</h3>
                {selected.weak_areas.map((w, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-dark-700 last:border-0">
                    <span className="text-sm text-white">{w.category}</span>
                    <span className="text-sm font-medium text-red-400">{w.score}/100</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {selected.learning_path && selected.learning_path.length > 0 && (
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> Learning Path</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {selected.learning_path.map((lp, i) => (
                <div key={i} className="bg-dark-800 border border-dark-700 rounded-lg p-3">
                  <p className="text-sm font-medium text-white">{lp.title}</p>
                  <p className="text-xs text-dark-400 mt-1">{lp.category} - {lp.difficulty}</p>
                  <p className="text-xs text-blue-400 mt-2">{lp.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {selected.lab_history && selected.lab_history.length > 0 && (
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-dark-400 uppercase tracking-wider mb-4">Lab History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-dark-700">
                  <th className="text-left py-2 text-dark-400 font-medium">Lab</th>
                  <th className="text-left py-2 text-dark-400 font-medium">Category</th>
                  <th className="text-left py-2 text-dark-400 font-medium">Score</th>
                  <th className="text-left py-2 text-dark-400 font-medium">Status</th>
                  <th className="text-left py-2 text-dark-400 font-medium">Time</th>
                </tr></thead>
                <tbody>
                  {selected.lab_history.slice(0, 15).map((lh, i) => (
                    <tr key={i} className="border-b border-dark-700/50">
                      <td className="py-2 text-white">{lh.lab_title}</td>
                      <td className="py-2 text-dark-400">{lh.category}</td>
                      <td className="py-2 font-medium text-white">{lh.score}</td>
                      <td className="py-2"><span className={`px-2 py-0.5 rounded text-xs ${lh.completed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{lh.completed ? 'Passed' : 'Failed'}</span></td>
                      <td className="py-2 text-dark-400">{lh.completion_time}min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Employees</h1>
        <p className="text-sm text-dark-400 mt-1">Manage and analyze team security performance</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input type="text" placeholder="Search employees..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500 shadow-xl" />
        </div>
        <select value={filterDept} onChange={e => { setFilterDept(e.target.value); setPage(1); }}
          className="px-4 py-2.5 bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500 shadow-xl">
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-dark-700">
            <th className="text-left px-5 py-3 text-dark-400 font-medium">Employee</th>
            <th className="text-left px-5 py-3 text-dark-400 font-medium">Department</th>
            <th className="text-left px-5 py-3 text-dark-400 font-medium">Role</th>
            <th className="text-left px-5 py-3 text-dark-400 font-medium">Experience</th>
            <th className="text-left px-5 py-3 text-dark-400 font-medium">Skill</th>
          </tr></thead>
          <tbody>
            {paged.map(u => (
              <tr key={u.id} onClick={() => loadDetail(u.id)} className="border-b border-dark-700/50 hover:bg-dark-800 cursor-pointer transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-crimson-500 to-crimson-700 flex items-center justify-center text-white text-xs font-bold">{u.name.charAt(0)}</div>
                    <div><p className="text-white font-medium">{u.name}</p><p className="text-xs text-dark-400">{u.email}</p></div>
                  </div>
                </td>
                <td className="px-5 py-3 text-dark-300">{u.department}</td>
                <td className="px-5 py-3 text-dark-300">{u.employee_role}</td>
                <td className="px-5 py-3"><span className="px-2 py-0.5 bg-dark-800 border border-dark-700 rounded text-xs text-dark-300">{u.experience}</span></td>
                <td className="px-5 py-3"><span className="text-white font-medium">{(u.skill_level * 100).toFixed(0)}%</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`w-8 h-8 rounded-lg text-sm ${page === i + 1 ? 'bg-crimson-500 text-white' : 'bg-dark-900 text-dark-400 hover:bg-dark-800 border border-dark-700'}`}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  );
}
