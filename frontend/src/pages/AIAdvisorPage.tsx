import { useEffect, useState } from 'react';
import { getAISummary } from '../api/client';
import { AISummary } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Brain, AlertTriangle, TrendingUp, Target, Lightbulb, Building2, Shield } from 'lucide-react';

export default function AIIAdvisorPage() {
  const [data, setData] = useState<AISummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAISummary().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-white text-center py-20">No data available</div>;

  const priorityColor = (p: string) => p === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' : p === 'high' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : p === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3"><Brain className="w-7 h-7 text-purple-400" /> AI Security Advisor</h1>
        <p className="text-sm text-dark-400 mt-1">Intelligent analysis and actionable recommendations</p>
      </div>

      <div className="bg-gradient-to-r from-purple-500/10 to-crimson-500/10 border border-purple-500/30 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-purple-400 uppercase tracking-wider mb-3">Business Summary</h3>
        <p className="text-dark-300 text-sm leading-relaxed">{data.business_summary}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.organization_score}</p>
          <p className="text-xs text-dark-400">Organization Score</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.total_employees}</p>
          <p className="text-xs text-dark-400">Employees</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.labs_completed}</p>
          <p className="text-xs text-dark-400">Labs Completed</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className={`text-2xl font-bold ${data.training_priority === 'Critical' ? 'text-red-500' : data.training_priority === 'High' ? 'text-orange-400' : 'text-amber-400'}`}>{data.training_priority}</p>
          <p className="text-xs text-dark-400">Training Priority</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider mb-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Top Risks</h3>
          <div className="space-y-3">
            {data.top_risks.length === 0 ? <p className="text-sm text-dark-400">No critical risks detected.</p> :
            data.top_risks.map((risk, i) => (
              <div key={i} className="p-3 bg-dark-800 rounded-lg border border-dark-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white">{risk.area}</span>
                  <span className="text-sm text-red-400">{risk.gap}% gap</span>
                </div>
                <p className="text-xs text-dark-400 mt-1">Coverage: {risk.coverage}% | Affected: {risk.affected_employees} employees</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {risk.recommended_labs.map((lab, j) => (
                    <span key={j} className="px-2 py-0.5 bg-dark-700 rounded text-xs text-dark-300">{lab}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Lightbulb className="w-4 h-4" /> Recommended Actions</h3>
          <div className="space-y-3">
            {data.recommendations.map((rec, i) => (
              <div key={i} className="p-3 bg-dark-800 rounded-lg border border-dark-700">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium border ${priorityColor(rec.priority)}`}>{rec.priority}</span>
                  <span className="text-sm font-medium text-white">{rec.area}</span>
                </div>
                <p className="text-sm text-dark-300">{rec.action}</p>
                <p className="text-xs text-green-400 mt-1">{rec.impact}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Building2 className="w-4 h-4" /> Weak Departments</h3>
          {data.weak_departments.length === 0 ? <p className="text-sm text-dark-400">All departments performing well</p> :
          data.weak_departments.map((d, i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-dark-700 last:border-0">
              <div><p className="text-sm font-medium text-white">{d.name}</p><p className="text-xs text-dark-400">{d.completion}% completion</p></div>
              <span className="text-lg font-bold text-amber-400">{d.score}</span>
            </div>
          ))}
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-green-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Shield className="w-4 h-4" /> Strong Departments</h3>
          {data.strong_departments.length === 0 ? <p className="text-sm text-dark-400">No departments above 80</p> :
          data.strong_departments.map((d, i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-dark-700 last:border-0">
              <div><p className="text-sm font-medium text-white">{d.name}</p><p className="text-xs text-dark-400">{d.completion}% completion</p></div>
              <span className="text-lg font-bold text-green-400">{d.score}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-dark-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Target className="w-4 h-4" /> Estimated Improvement: +{data.estimated_improvement} points</h3>
      </div>
    </div>
  );
}
