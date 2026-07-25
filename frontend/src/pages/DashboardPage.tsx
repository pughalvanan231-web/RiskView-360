import { useEffect, useState } from 'react';
import { getDashboard, getMitreCoverage, getNistScores, getHistory } from '../api/client';
import { DashboardData } from '../types';
import OverallScore from '../components/dashboard/OverallScore';
import KPICards from '../components/dashboard/KPICards';
import TopRisks from '../components/dashboard/TopRisks';
import TeamScoreTable from '../components/dashboard/TeamScoreTable';
import AttackHeatmap from '../components/charts/AttackHeatmap';
import NISTRadar from '../components/charts/NISTRadar';
import HistoricalTrend from '../components/charts/HistoricalTrend';
import DepartmentBar from '../components/charts/DepartmentBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Shield, Users, FlaskConical, Target, AlertTriangle, TrendingUp, FileText, Clock } from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [mitre, setMitre] = useState<any>(null);
  const [nist, setNist] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getMitreCoverage(), getNistScores(), getHistory()])
      .then(([d, m, n, h]) => { setData(d); setMitre(m); setNist(n); setHistory(h); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-white text-center py-20">No data available</div>;

  const riskColor = data.risk_level === 'Low' ? 'text-green-400' : data.risk_level === 'Medium' ? 'text-amber-400' : data.risk_level === 'High' ? 'text-orange-400' : 'text-red-500';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Security Posture Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Enterprise security intelligence overview</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-dark-900 border border-dark-700 rounded-lg">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-400">Last updated: {new Date().toLocaleString()}</span>
        </div>
      </div>

      {data.executive_summary && (
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Executive Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><p className="text-xs text-gray-500">Current Posture</p><p className="text-lg font-bold text-white">{data.executive_summary.current_posture}/100</p></div>
            <div><p className="text-xs text-gray-500">Top Risk</p><p className="text-lg font-bold text-crimson-400">{data.executive_summary.top_risk_area}</p></div>
            <div><p className="text-xs text-gray-500">Weakest Dept</p><p className="text-lg font-bold text-amber-400">{data.executive_summary.highest_risk_department}</p></div>
            <div><p className="text-xs text-gray-500">Est. Improvement</p><p className="text-lg font-bold text-green-400">+{data.executive_summary.estimated_improvement} pts</p></div>
          </div>
          <p className="text-sm text-gray-400 mt-3 border-t border-dark-700 pt-3">
            <span className="font-semibold text-white">Recommended Action:</span> {data.executive_summary.recommended_action}
          </p>
        </div>
      )}

      <KPICards
        cards={[
          { title: 'Posture Score', value: `${data.overall_score}`, subtitle: data.risk_level, icon: <Shield className="w-5 h-5" />, color: riskColor },
          { title: 'Employees', value: `${data.total_users}`, subtitle: 'Active', icon: <Users className="w-5 h-5" />, color: 'text-blue-400' },
          { title: 'Labs Completed', value: `${data.labs_completed}`, subtitle: `of ${data.total_labs}`, icon: <FlaskConical className="w-5 h-5" />, color: 'text-green-400' },
          { title: 'Critical Gaps', value: `${data.critical_gaps}`, subtitle: 'Below 40%', icon: <AlertTriangle className="w-5 h-5" />, color: 'text-red-500' },
          { title: 'ATT&CK Coverage', value: `${data.attack_coverage_pct}%`, subtitle: 'Enterprise', icon: <Shield className="w-5 h-5" />, color: 'text-crimson-400' },
          { title: 'NIST Maturity', value: `${data.nist_maturity}%`, subtitle: 'CSF 2.0', icon: <Target className="w-5 h-5" />, color: 'text-purple-400' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <OverallScore score={data.overall_score} riskLevel={data.risk_level} />
        <div className="lg:col-span-2 bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">MITRE ATT&CK Coverage</h3>
          {mitre && <AttackHeatmap tactics={mitre.tactics || []} />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {nist && <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">NIST CSF 2.0 Maturity</h3>
          <NISTRadar functions={nist.functions || []} />
        </div>}
        {history.length > 0 && <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Historical Trend</h3>
          <HistoricalTrend data={history} />
        </div>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Department Performance</h3>
          <DepartmentBar departments={data.departments || []} />
        </div>
        <TeamScoreTable departments={data.departments || []} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopRisks risks={data.top_risks || []} />
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Top Recommendations</h3>
          <div className="space-y-3">
            {(data.recommendations || []).map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-dark-800 rounded-lg border border-dark-700">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${rec.priority === 'high' ? 'bg-red-500' : rec.priority === 'medium' ? 'bg-amber-500' : 'bg-green-500'}`} />
                <div>
                  <p className="text-sm font-medium text-white">{rec.recommended_lab}</p>
                  <p className="text-xs text-gray-400">{rec.risk_area}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {data.recent_alerts && data.recent_alerts.length > 0 && (
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Recent Alerts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.recent_alerts.map(alert => (
              <div key={alert.id} className={`p-3 rounded-lg border ${
                alert.severity === 'critical' ? 'bg-red-500/10 border-red-500/30' :
                alert.severity === 'high' || alert.severity === 'medium' ? 'bg-amber-500/10 border-amber-500/30' :
                'bg-dark-800 border-dark-700'
              }`}>
                <p className="text-sm font-medium text-white">{alert.title}</p>
                <p className="text-xs text-gray-400 mt-1">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
