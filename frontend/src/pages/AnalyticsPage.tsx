import { useEffect, useState } from 'react';
import { getAnalytics } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import HistoricalTrend from '../components/charts/HistoricalTrend';
import DepartmentBar from '../components/charts/DepartmentBar';
import CoverageGaps from '../components/charts/CoverageGaps';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { BarChart3, TrendingUp, Shield, Target } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-white text-center py-20">No analytics data</div>;

  const skillColors = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];
  const skillDist = Object.entries(data.skill_distribution || {}).map(([key, value]) => ({
    name: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), value: value as number,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3"><BarChart3 className="w-7 h-7 text-blue-400" /> Analytics</h1>
        <p className="text-sm text-gray-400 mt-1">Comprehensive security analytics and insights</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.average_score}</p><p className="text-xs text-gray-400">Average Score</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className={`text-2xl font-bold ${data.improvement > 0 ? 'text-green-400' : 'text-red-500'}`}>{data.improvement > 0 ? '+' : ''}{data.improvement}</p><p className="text-xs text-gray-400">Improvement</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.current_posture}</p><p className="text-xs text-gray-400">Current Posture</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.risk_level}</p><p className="text-xs text-gray-400">Risk Level</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Historical Trend</h3>
          <HistoricalTrend data={data.historical_dates?.map((d: string, i: number) => ({ date: d, score: data.historical_scores[i] })) || []} />
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Department Comparison</h3>
          <DepartmentBar departments={data.department_comparison || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Coverage Gaps</h3>
          <CoverageGaps gaps={data.coverage_gaps || []} />
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Skill Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={skillDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                {skillDist.map((_, i) => <Cell key={i} fill={skillColors[i % skillColors.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {skillDist.map((s, i) => (
              <span key={i} className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: skillColors[i % skillColors.length] }} />{s.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider mb-3">Top Weak Skills</h3>
          {(data.top_weak_skills || []).map((s: string, i: number) => (
            <div key={i} className="flex items-center gap-2 py-2 border-b border-dark-700 last:border-0">
              <span className="w-2 h-2 rounded-full bg-red-500" /><span className="text-sm text-white">{s}</span>
            </div>
          ))}
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-3">Top Strong Skills</h3>
          {(data.top_strong_skills || []).map((s: string, i: number) => (
            <div key={i} className="flex items-center gap-2 py-2 border-b border-dark-700 last:border-0">
              <span className="w-2 h-2 rounded-full bg-green-400" /><span className="text-sm text-white">{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
