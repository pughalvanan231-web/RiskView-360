import { useEffect, useState } from 'react';
import { getTrainingPlans } from '../api/client';
import { TrainingPlan } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { GraduationCap, Clock, Users, TrendingUp, AlertTriangle } from 'lucide-react';

export default function TrainingPlansPage() {
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTrainingPlans().then(d => setPlans(d.plans || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const priorityColor = (p: string) => p === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' : p === 'high' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : p === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3"><GraduationCap className="w-7 h-7 text-blue-400" /> Training Action Plan</h1>
        <p className="text-sm text-gray-400 mt-1">Prioritized training recommendations based on coverage gaps</p>
      </div>

      {plans.length === 0 ? (
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-10 text-center">
          <GraduationCap className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">All areas have adequate coverage. No training plans needed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map(plan => (
            <div key={plan.id} className="bg-dark-900 border border-dark-700 rounded-xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${priorityColor(plan.priority)}`}>{plan.priority.toUpperCase()}</span>
                  <div>
                    <h3 className="text-lg font-bold text-white">{plan.tactic}</h3>
                    <p className="text-xs text-gray-400">{plan.tactic_id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{plan.current_coverage}%</p>
                  <p className="text-xs text-red-400">-{plan.gap}% gap</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="bg-dark-800 rounded-lg p-3 text-center">
                  <Users className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white">{plan.affected_count}</p>
                  <p className="text-xs text-gray-400">Affected</p>
                </div>
                <div className="bg-dark-800 rounded-lg p-3 text-center">
                  <Clock className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white">{plan.estimated_completion_time}</p>
                  <p className="text-xs text-gray-400">Est. Time</p>
                </div>
                <div className="bg-dark-800 rounded-lg p-3 text-center">
                  <TrendingUp className="w-4 h-4 text-green-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-green-400">{plan.expected_improvement}</p>
                  <p className="text-xs text-gray-400">Expected</p>
                </div>
                <div className="bg-dark-800 rounded-lg p-3 text-center">
                  <AlertTriangle className="w-4 h-4 text-crimson-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white">{plan.recommended_labs.length}</p>
                  <p className="text-xs text-gray-400">Labs</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Recommended Labs</p>
                <div className="flex flex-wrap gap-2">
                  {plan.recommended_labs.map(lab => (
                    <span key={lab.id} className="px-3 py-1.5 bg-dark-800 border border-dark-700 rounded-lg text-xs text-gray-300">
                      {lab.title} <span className="text-gray-500">({lab.difficulty}, {lab.estimated_time}min)</span>
                    </span>
                  ))}
                </div>
              </div>

              {plan.affected_employees.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Affected Employees</p>
                  <div className="flex flex-wrap gap-2">
                    {plan.affected_employees.map(emp => (
                      <span key={emp.id} className="px-2 py-1 bg-dark-800 border border-dark-700 rounded text-xs text-gray-300">{emp.name} ({emp.department})</span>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-400 border-t border-dark-700 pt-3">{plan.business_impact}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
