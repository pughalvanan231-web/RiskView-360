import { useState, useEffect } from 'react';
import { getHistory, getPosture, getMitreCoverage } from '../api/client';
import { HistoryEntry, PostureData, MitreTactic } from '../types';
import HistoricalTrend from '../components/charts/HistoricalTrend';
import DepartmentBar from '../components/charts/DepartmentBar';
import CoverageGaps from '../components/charts/CoverageGaps';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function AnalyticsPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [posture, setPosture] = useState<PostureData | null>(null);
  const [tactics, setTactics] = useState<MitreTactic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [histRes, postRes, mitreRes] = await Promise.all([
          getHistory(),
          getPosture(),
          getMitreCoverage(),
        ]);
        setHistory(histRes.data);
        setPosture(postRes.data);
        setTactics(mitreRes.data.tactics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const gaps = tactics
    .filter(t => t.coverage_pct < 70)
    .map(t => ({
      area: t.name,
      coverage: t.coverage_pct,
      gap: 100 - t.coverage_pct,
    }))
    .sort((a, b) => b.gap - a.gap);

  const avgScore = history.length > 0
    ? (history.reduce((acc, h) => acc + h.score, 0) / history.length).toFixed(1)
    : '0';

  const latestScore = history.length > 0 ? history[history.length - 1].score : 0;
  const firstScore = history.length > 0 ? history[0].score : 0;
  const improvement = (latestScore - firstScore).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-dark-400 mt-1">Comprehensive security posture analytics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <p className="text-sm text-dark-400">Average Score (12 months)</p>
          <p className="text-3xl font-bold text-white mt-2">{avgScore}%</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <p className="text-sm text-dark-400">Total Improvement</p>
          <p className={`text-3xl font-bold mt-2 ${Number(improvement) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {Number(improvement) >= 0 ? '+' : ''}{improvement}%
          </p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <p className="text-sm text-dark-400">Current Posture</p>
          <p className="text-3xl font-bold text-white mt-2">{posture?.overall_score || 0}/100</p>
          <p className="text-sm text-dark-400 mt-1">Risk: {posture?.risk_level || 'Unknown'}</p>
        </div>
      </div>

      <HistoricalTrend history={history} />

      {posture && <DepartmentBar departments={posture.departments} />}

      {gaps.length > 0 && <CoverageGaps gaps={gaps} />}

      {posture && (
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-dark-400 mb-4">NIST CSF Function Scores</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(posture.nist_scores).map(([func, score]) => (
              <div key={func} className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-2">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="35" fill="none" stroke="#1e293b" strokeWidth="6" />
                    <circle
                      cx="40" cy="40" r="35" fill="none"
                      stroke="#6366f1"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 35}
                      strokeDashoffset={2 * Math.PI * 35 * (1 - (score as number) / 100)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">{Math.round(score as number)}%</span>
                  </div>
                </div>
                <p className="text-xs text-dark-300 font-medium">{func}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
