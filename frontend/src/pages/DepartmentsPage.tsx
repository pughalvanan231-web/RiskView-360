import { useEffect, useState } from 'react';
import { getDepartments } from '../api/client';
import { Department } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Building2, Users, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['var(--color-primary-500)', 'var(--color-primary-500)', 'var(--color-primary-400)', 'var(--text-dark-400)', 'var(--color-crimson-500)'];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDepartments().then(d => setDepartments(d.departments || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const chartData = departments.map(d => ({ name: d.department_name.split(' ').slice(0, 2).join(' '), score: d.average_score, completion: d.completion_rate }));

  return (
    <div className="space-y-6 relative">
      {/* Background glowing animation */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10 rounded-3xl">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-crimson-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDuration: '6s' }} />
      </div>

      <div>
        <h1 className="text-2xl font-bold text-white">Departments</h1>
        <p className="text-sm text-dark-400 mt-1">Department security performance overview</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Department Scores</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} layout="vertical">
              <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-dark-400)', fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
              <Tooltip 
                cursor={{ fill: 'var(--bg-dark-800)', opacity: 0.4 }}
                contentStyle={{ backgroundColor: '#071510', border: '1px solid var(--bg-dark-700)', borderRadius: '8px', color: '#ffffff' }} 
                itemStyle={{ color: '#34e08f', fontWeight: 'bold' }}
                labelStyle={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}
              />
              <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} style={{ filter: 'drop-shadow(0px 0px 8px rgba(52,224,143,0.5))' }} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Department Ranking</h3>
          <div className="space-y-3">
            {departments.sort((a, b) => b.average_score - a.average_score).map((dept, i) => (
              <div key={dept.id} className="flex items-center gap-4 p-3 bg-dark-800 rounded-lg border border-dark-700">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-dark-700 text-gray-400'}`}>
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{dept.department_name}</p>
                  <p className="text-xs text-gray-400">Manager: {dept.manager}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">{dept.average_score}</p>
                  <p className="text-xs text-gray-400">{dept.employee_count} members</p>
                </div>
                <div className="w-24">
                  <div className="w-full bg-dark-700 rounded-full h-2">
                    <div className="h-2 rounded-full" style={{ width: `${dept.completion_rate}%`, backgroundColor: dept.average_score >= 80 ? 'var(--color-green-500)' : dept.average_score >= 60 ? 'var(--color-yellow-500)' : 'var(--color-red-500)' }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{dept.completion_rate}% complete</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
