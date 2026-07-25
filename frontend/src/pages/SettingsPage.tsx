import { useState } from 'react';
import { generateAllData, generateUsers, generateLabs } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Database, Users, FlaskConical, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleGenerate = async (fn: () => Promise<any>, label: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const result = await fn();
      setMessage({ type: 'success', text: `${label} completed successfully!` });
    } catch (err: any) {
      setMessage({ type: 'error', text: `${label} failed: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Data generation and system configuration</p>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Data Generation</h3>
        <p className="text-sm text-gray-400 mb-6">Regenerate simulated data for the platform. This will overwrite existing data.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick={() => handleGenerate(generateAllData, 'Full data generation')} disabled={loading}
            className="flex items-center gap-3 p-4 bg-dark-800 border border-dark-700 rounded-xl hover:border-crimson-500 transition-colors disabled:opacity-50">
            <Database className="w-8 h-8 text-crimson-400" />
            <div className="text-left"><p className="text-sm font-medium text-white">Generate All Data</p><p className="text-xs text-gray-400">Org, employees, labs, results, history</p></div>
          </button>
          <button onClick={() => handleGenerate(generateUsers, 'User generation')} disabled={loading}
            className="flex items-center gap-3 p-4 bg-dark-800 border border-dark-700 rounded-xl hover:border-crimson-500 transition-colors disabled:opacity-50">
            <Users className="w-8 h-8 text-blue-400" />
            <div className="text-left"><p className="text-sm font-medium text-white">Generate Employees</p><p className="text-xs text-gray-400">Regenerate employee data only</p></div>
          </button>
          <button onClick={() => handleGenerate(generateLabs, 'Lab generation')} disabled={loading}
            className="flex items-center gap-3 p-4 bg-dark-800 border border-dark-700 rounded-xl hover:border-crimson-500 transition-colors disabled:opacity-50">
            <FlaskConical className="w-8 h-8 text-green-400" />
            <div className="text-left"><p className="text-sm font-medium text-white">Generate Labs</p><p className="text-xs text-gray-400">Regenerate lab data only</p></div>
          </button>
        </div>
        {message && (
          <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
            {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span className="text-sm">{message.text}</span>
          </div>
        )}
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Scoring Configuration</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'ATT&CK Coverage', weight: '35%' },
            { label: 'NIST Maturity', weight: '30%' },
            { label: 'Lab Completion', weight: '20%' },
            { label: 'Average Score', weight: '15%' },
          ].map(item => (
            <div key={item.label} className="bg-dark-800 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-white">{item.weight}</p>
              <p className="text-xs text-gray-400">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">API Endpoints</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          {['GET /api/dashboard', 'GET /api/users', 'GET /api/users/{id}', 'GET /api/departments', 'GET /api/labs', 'GET /api/mitre', 'GET /api/mitre/techniques', 'GET /api/nist', 'GET /api/posture', 'GET /api/history', 'GET /api/analytics', 'GET /api/forecast', 'GET /api/alerts', 'GET /api/ai-advisor', 'GET /api/training-plans', 'GET /api/coverage-gaps', 'GET /api/recommendations', 'GET /api/riskview360/posture-export', 'GET /api/riskview360/posture-export/json', 'GET /api/riskview360/posture-export/pdf', 'GET /api/riskview360/posture-export/csv', 'POST /api/generate/data', 'POST /api/generate/users', 'POST /api/generate/labs'].map(ep => (
            <div key={ep} className="flex items-center gap-2 py-1.5">
              <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${ep.startsWith('POST') ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{ep.split(' ')[0]}</span>
              <span className="text-gray-300 font-mono text-xs">{ep.split(' ')[1]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
