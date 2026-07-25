import { useState } from 'react';
import { generateAllData, generateUsers, generateLabs } from '../api/client';

export default function SettingsPage() {
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');
  const [lastResult, setLastResult] = useState<Record<string, unknown> | null>(null);

  const handleGenerateAll = async () => {
    setGenerating(true);
    setMessage('');
    try {
      const res = await generateAllData();
      setLastResult(res.data);
      setMessage('All data generated successfully!');
    } catch (err) {
      setMessage('Error generating data. Check console.');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateUsers = async () => {
    setGenerating(true);
    try {
      const res = await generateUsers();
      setMessage(res.data.message || 'Users generated');
    } catch (err) {
      setMessage('Error generating users');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateLabs = async () => {
    setGenerating(true);
    try {
      const res = await generateLabs();
      setMessage(res.data.message || 'Labs generated');
    } catch (err) {
      setMessage('Error generating labs');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-400 mt-1">Data generation and system configuration</p>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Data Generation</h3>
        <p className="text-sm text-dark-400 mb-6">
          Generate simulated PWNDORA learner data for the dashboard. This creates users, labs,
          lab results, MITRE ATT&CK mappings, NIST CSF mappings, and historical data.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={handleGenerateAll}
            disabled={generating}
            className="p-4 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 text-left"
          >
            <p className="font-semibold">Generate All Data</p>
            <p className="text-xs text-primary-200 mt-1">Users + Labs + Results + History + Mappings</p>
          </button>
          <button
            onClick={handleGenerateUsers}
            disabled={generating}
            className="p-4 bg-dark-800 text-white rounded-xl hover:bg-dark-700 transition-colors disabled:opacity-50 text-left border border-dark-600"
          >
            <p className="font-semibold">Generate Users Only</p>
            <p className="text-xs text-dark-400 mt-1">10 users across 5 departments</p>
          </button>
          <button
            onClick={handleGenerateLabs}
            disabled={generating}
            className="p-4 bg-dark-800 text-white rounded-xl hover:bg-dark-700 transition-colors disabled:opacity-50 text-left border border-dark-600"
          >
            <p className="font-semibold">Generate Labs Only</p>
            <p className="text-xs text-dark-400 mt-1">40 labs with ATT&CK + NIST mappings</p>
          </button>
        </div>

        {message && (
          <div className="mt-4 p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-400">
            {message}
          </div>
        )}

        {generating && (
          <div className="mt-4 flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm text-dark-400">Generating data...</span>
          </div>
        )}
      </div>

      {lastResult && (
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Generation Results</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-2xl font-bold text-white">{lastResult.users as number}</p>
              <p className="text-xs text-dark-400 mt-1">Users</p>
            </div>
            <div className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-2xl font-bold text-white">{lastResult.labs as number}</p>
              <p className="text-xs text-dark-400 mt-1">Labs</p>
            </div>
            <div className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-2xl font-bold text-white">{lastResult.results as number}</p>
              <p className="text-xs text-dark-400 mt-1">Results</p>
            </div>
            <div className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-2xl font-bold text-white">{lastResult.history_months as number}</p>
              <p className="text-xs text-dark-400 mt-1">Months History</p>
            </div>
            <div className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-2xl font-bold text-primary-400">{lastResult.overall_score as number}</p>
              <p className="text-xs text-dark-400 mt-1">Score</p>
            </div>
            <div className="text-center p-3 bg-dark-800 rounded-lg">
              <p className="text-2xl font-bold text-white">{lastResult.risk_level as string}</p>
              <p className="text-xs text-dark-400 mt-1">Risk Level</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Scoring Configuration</h3>
        <p className="text-sm text-dark-400 mb-4">
          The scoring engine uses configurable weights stored in <code className="bg-dark-800 px-1.5 py-0.5 rounded text-primary-400">data/scoring_config.json</code>.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'ATT&CK Coverage', weight: '35%' },
            { label: 'NIST Maturity', weight: '30%' },
            { label: 'Lab Completion', weight: '20%' },
            { label: 'Score Average', weight: '15%' },
          ].map((item) => (
            <div key={item.label} className="p-3 bg-dark-800 rounded-lg">
              <p className="text-sm text-dark-300">{item.label}</p>
              <p className="text-lg font-bold text-white">{item.weight}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">API Endpoints</h3>
        <div className="space-y-2">
          {[
            'GET  /api/dashboard',
            'GET  /api/users',
            'GET  /api/users/{id}',
            'GET  /api/labs',
            'GET  /api/mitre',
            'GET  /api/nist',
            'GET  /api/posture',
            'GET  /api/history',
            'GET  /api/recommendations',
            'GET  /api/riskview360/posture-export',
            'GET  /api/riskview360/posture-export/json',
            'GET  /api/riskview360/posture-export/pdf',
            'POST /api/generate/data',
          ].map((endpoint) => (
            <div key={endpoint} className="flex items-center gap-3 p-2 bg-dark-800 rounded-lg">
              <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                endpoint.startsWith('POST') ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                {endpoint.split(' ')[0]}
              </span>
              <span className="text-sm text-dark-300 font-mono">{endpoint.split(' ')[1]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
