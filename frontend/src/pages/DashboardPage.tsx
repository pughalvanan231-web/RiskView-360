import { useState, useEffect } from 'react';
import { getDashboard, getHistory, getMitreCoverage, getNistScores } from '../api/client';
import { DashboardData, HistoryEntry, MitreTactic, NistFunction } from '../types';
import KPICards from '../components/dashboard/KPICards';
import OverallScore from '../components/dashboard/OverallScore';
import TopRisks from '../components/dashboard/TopRisks';
import TeamScoreTable from '../components/dashboard/TeamScoreTable';
import AttackHeatmap from '../components/charts/AttackHeatmap';
import NISTRadar from '../components/charts/NISTRadar';
import HistoricalTrend from '../components/charts/HistoricalTrend';
import DepartmentBar from '../components/charts/DepartmentBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CyberBackground from '../components/CyberBackground';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [tactics, setTactics] = useState<MitreTactic[]>([]);
  const [nist, setNist] = useState<NistFunction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, histRes, mitreRes, nistRes] = await Promise.all([
          getDashboard(),
          getHistory(),
          getMitreCoverage(),
          getNistScores(),
        ]);
        setData(dashRes.data);
        setHistory(histRes.data);
        setTactics(mitreRes.data.tactics);
        setNist(nistRes.data.functions);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-dark-400 p-8">No data available. Generate data from Settings.</div>;

  return (
    <div className="relative">
      {/* Cyber Background Animation */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <CyberBackground />
      </div>

      {/* Dashboard Content */}
      <div className="relative z-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Security Posture Dashboard</h1>
          <p className="text-dark-400 mt-1">Real-time organizational security overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICards
          title="Overall Score"
          value={`${Math.round(data.overall_score)}/100`}
          subtitle={`Risk: ${data.risk_level}`}
          color="bg-primary-600/20"
          icon={<svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
        />
        <KPICards
          title="ATT&CK Coverage"
          value={`${data.attack_coverage_pct}%`}
          subtitle="Enterprise techniques"
          color="bg-emerald-600/20"
          icon={<svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
        />
        <KPICards
          title="NIST CSF Maturity"
          value={`${data.nist_maturity}%`}
          subtitle="Framework compliance"
          color="bg-amber-600/20"
          icon={<svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>}
        />
        <KPICards
          title="Team Members"
          value={data.total_users}
          subtitle={`${data.total_labs} active labs`}
          color="bg-cyan-600/20"
          icon={<svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <OverallScore score={data.overall_score} riskLevel={data.risk_level} />
        <div className="lg:col-span-2">
          <TeamScoreTable departments={data.departments} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttackHeatmap tactics={tactics} />
        <NISTRadar functions={nist} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HistoricalTrend history={history} />
        <DepartmentBar departments={data.departments} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopRisks risks={data.top_risks} />
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-dark-400 mb-4">Top Recommendations</h3>
          <div className="space-y-3">
            {data.recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-dark-800 rounded-lg">
                <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                  rec.priority === 'high' ? 'bg-red-500' : rec.priority === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                }`}></div>
                <div>
                  <p className="text-sm text-white font-medium">{rec.recommended_lab}</p>
                  <p className="text-xs text-dark-400 mt-1">{rec.risk_area}</p>
                </div>
                <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
                  rec.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                  rec.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                  'bg-emerald-500/20 text-emerald-400'
                }`}>{rec.priority}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
