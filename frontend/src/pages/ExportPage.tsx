import { useState, useEffect } from 'react';
import { getPostureExport } from '../api/client';
import { ExportData } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function ExportPage() {
  const [data, setData] = useState<ExportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getPostureExport();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const downloadJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'riskview360_posture.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPdf = () => {
    window.open('/api/riskview360/posture-export/pdf', '_blank');
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-dark-400 p-8">No export data available.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports & Export</h1>
          <p className="text-dark-400 mt-1">RiskView360 posture export (Schema v{data.schema_version})</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={downloadJson}
            className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Export JSON
          </button>
          <button
            onClick={downloadPdf}
            className="px-4 py-2 bg-dark-700 text-white text-sm font-medium rounded-lg hover:bg-dark-600 transition-colors"
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-dark-400 mb-4">Organization</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-dark-300">Name</span>
              <span className="text-sm text-white font-medium">{data.organization.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-dark-300">Industry</span>
              <span className="text-sm text-white">{data.organization.industry}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-dark-300">Export Date</span>
              <span className="text-sm text-white">{data.export_date.slice(0, 10)}</span>
            </div>
          </div>
        </div>

        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-dark-400 mb-4">Overall Posture</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-dark-300">Score</span>
              <span className="text-sm text-white font-bold">{data.overall_posture.score}/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-dark-300">Risk Level</span>
              <span className="text-sm text-white">{data.overall_posture.risk_level}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-dark-300">Lab Completion</span>
              <span className="text-sm text-white">{data.overall_posture.lab_completion_pct}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-medium text-dark-400 mb-4">ATT&CK Coverage by Tactic</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {Object.entries(data.attack_coverage.by_tactic).map(([tactic, pct]) => (
            <div key={tactic} className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-lg font-bold text-white">{pct as number}%</p>
              <p className="text-xs text-dark-400 mt-1 capitalize">{String(tactic).replace(/-/g, ' ')}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-medium text-dark-400 mb-4">NIST CSF Scores</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(data.nist_csf_scores).map(([func, score]) => (
            <div key={func} className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-lg font-bold text-white">{score as number}%</p>
              <p className="text-xs text-dark-400 mt-1">{func}</p>
            </div>
          ))}
        </div>
      </div>

      {data.coverage_gaps.length > 0 && (
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-sm font-medium text-dark-400 mb-4">Coverage Gaps</h3>
          <div className="space-y-2">
            {data.coverage_gaps.map((gap, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-dark-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-white">{gap.tactic}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-dark-400">{gap.coverage_pct}% covered</span>
                  <span className="text-xs text-red-400 font-medium">{gap.gap_pct}% gap</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-medium text-dark-400 mb-4">Raw JSON Preview</h3>
        <pre className="bg-dark-950 border border-dark-700 rounded-lg p-4 text-xs text-dark-300 overflow-x-auto max-h-64 overflow-y-auto">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}
