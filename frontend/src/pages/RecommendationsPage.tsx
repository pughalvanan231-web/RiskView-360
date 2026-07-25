import { useState, useEffect } from 'react';
import { getRecommendations } from '../api/client';
import { Recommendation } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function RecommendationsPage() {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getRecommendations();
        setRecs(res || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const highRecs = recs.filter(r => r.priority === 'high');
  const medRecs = recs.filter(r => r.priority === 'medium');
  const lowRecs = recs.filter(r => r.priority === 'low');

  const chartData = [
    { name: 'High', count: highRecs.length, color: '#ef4444' }, // text-red-500
    { name: 'Medium', count: medRecs.length, color: '#f59e0b' }, // text-amber-500
    { name: 'Low', count: lowRecs.length, color: '#10b981' }, // text-emerald-500
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Recommendations</h1>
        <p className="text-dark-400 mt-1">AI-driven training recommendations based on coverage gaps</p>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6 h-64">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Recommendation Priorities</h2>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af' }} />
            <YAxis hide />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ color: '#fff' }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={60}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {highRecs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            High Priority Recommendations
          </h2>
          <div className="space-y-3">
            {highRecs.map((rec) => (
              <div key={rec.id} className="bg-dark-900 border border-red-500/30 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{rec.recommended_lab}</h3>
                    <p className="text-xs text-dark-400 mt-1">{rec.risk_area}</p>
                    <p className="text-xs text-dark-500 mt-2">{rec.reason}</p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 font-medium">
                    HIGH
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {medRecs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-amber-400 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
            Medium Priority Recommendations
          </h2>
          <div className="space-y-3">
            {medRecs.map((rec) => (
              <div key={rec.id} className="bg-dark-900 border border-amber-500/30 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{rec.recommended_lab}</h3>
                    <p className="text-xs text-dark-400 mt-1">{rec.risk_area}</p>
                    <p className="text-xs text-dark-500 mt-2">{rec.reason}</p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium">
                    MEDIUM
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {lowRecs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            Low Priority Recommendations
          </h2>
          <div className="space-y-3">
            {lowRecs.map((rec) => (
              <div key={rec.id} className="bg-dark-900 border border-emerald-500/30 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{rec.recommended_lab}</h3>
                    <p className="text-xs text-dark-400 mt-1">{rec.risk_area}</p>
                    <p className="text-xs text-dark-500 mt-2">{rec.reason}</p>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">
                    LOW
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
