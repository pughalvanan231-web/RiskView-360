import { useEffect, useState } from 'react';
import { getAlerts } from '../api/client';
import { Alert } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Bell, AlertTriangle, AlertCircle, Info, CheckCircle, Filter } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [summary, setSummary] = useState({ total: 0, critical: 0, warnings: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    getAlerts().then(d => { setAlerts(d.alerts || []); setSummary({ total: d.total, critical: d.critical, warnings: d.warnings }); }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);

  const severityIcon = (s: string) => {
    if (s === 'critical') return <AlertTriangle className="w-5 h-5 text-red-500" />;
    if (s === 'high' || s === 'medium') return <AlertCircle className="w-5 h-5 text-amber-400" />;
    if (s === 'low') return <Info className="w-5 h-5 text-blue-400" />;
    return <CheckCircle className="w-5 h-5 text-green-400" />;
  };

  const severityBg = (s: string) => {
    if (s === 'critical') return 'border-red-500/30 bg-red-500/5';
    if (s === 'high') return 'border-orange-500/30 bg-orange-500/5';
    if (s === 'medium') return 'border-amber-500/30 bg-amber-500/5';
    if (s === 'low') return 'border-blue-500/30 bg-blue-500/5';
    return 'border-green-500/30 bg-green-500/5';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3"><Bell className="w-7 h-7 text-amber-400" /> Alert Center</h1>
        <p className="text-sm text-gray-400 mt-1">Security alerts and notifications</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{summary.total}</p>
          <p className="text-xs text-gray-400">Total Alerts</p>
        </div>
        <div className="bg-dark-900 border border-red-500/30 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-red-500">{summary.critical}</p>
          <p className="text-xs text-gray-400">Critical</p>
        </div>
        <div className="bg-dark-900 border border-amber-500/30 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-amber-400">{summary.warnings}</p>
          <p className="text-xs text-gray-400">Warnings</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-gray-400" />
        {['all', 'critical', 'high', 'medium', 'low', 'info'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? 'bg-crimson-500 text-white' : 'bg-dark-900 text-gray-400 hover:text-white border border-dark-700'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(alert => (
          <div key={alert.id} className={`flex items-start gap-4 p-4 bg-dark-900 border rounded-xl ${severityBg(alert.severity)}`}>
            {severityIcon(alert.severity)}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-white">{alert.title}</h4>
                <span className="px-2 py-0.5 rounded text-xs bg-dark-800 text-gray-400 border border-dark-700">{alert.category}</span>
              </div>
              <p className="text-sm text-gray-400 mt-1">{alert.message}</p>
            </div>
            <span className="text-xs text-gray-500 whitespace-nowrap">{new Date(alert.timestamp).toLocaleString()}</span>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-gray-400 py-10">No alerts matching filter</p>}
      </div>
    </div>
  );
}
