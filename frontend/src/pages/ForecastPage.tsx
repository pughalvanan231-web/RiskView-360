import { useEffect, useState } from 'react';
import { getForecast } from '../api/client';
import { ForecastData } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { TrendingUp, TrendingDown, Minus, Target, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';

export default function ForecastPage() {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getForecast().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-white text-center py-20">No forecast data available</div>;

  const TrendIcon = data.trend === 'improving' ? TrendingUp : data.trend === 'declining' ? TrendingDown : Minus;
  const trendColor = data.trend === 'improving' ? 'text-green-400' : data.trend === 'declining' ? 'text-red-500' : 'text-gray-400';

  const chartData = [
    ...data.historical_dates.map((d, i) => ({ date: d, score: data.historical_scores[i], type: 'historical' })),
    ...data.forecasts.map(f => ({ date: `+${f.month_offset}mo`, score: f.predicted_score, type: 'forecast', confidence: f.confidence })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3"><TrendingUp className="w-7 h-7 text-green-400" /> Risk Forecast</h1>
        <p className="text-sm text-gray-400 mt-1">Predicted security posture trajectory</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.current_score}</p>
          <p className="text-xs text-gray-400">Current Score</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className={`text-2xl font-bold flex items-center justify-center gap-2 ${trendColor}`}>
            <TrendIcon className="w-5 h-5" /> {data.trend}
          </p>
          <p className="text-xs text-gray-400">Trend</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{(data.confidence * 100).toFixed(0)}%</p>
          <p className="text-xs text-gray-400">Confidence</p>
        </div>
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{data.forecasts.length > 0 ? data.forecasts[data.forecasts.length - 1].predicted_score : '—'}</p>
          <p className="text-xs text-gray-400">Predicted Score</p>
        </div>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Score Forecast</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-crimson-500)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-crimson-500)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark-950)', border: '1px solid var(--bg-dark-800)', borderRadius: '8px', color: 'var(--color-page-text)' }} />
            <ReferenceLine y={90} stroke="var(--color-green-500)" strokeDasharray="3 3" label={{ value: 'Low Risk', fill: 'var(--color-green-500)', fontSize: 10 }} />
            <ReferenceLine y={75} stroke="var(--color-yellow-500)" strokeDasharray="3 3" />
            <ReferenceLine y={60} stroke="var(--color-red-500)" strokeDasharray="3 3" />
            <Area type="monotone" dataKey="score" stroke="var(--color-crimson-500)" fill="url(#colorScore)" strokeWidth={2} dot={{ fill: 'var(--color-crimson-500)', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Calendar className="w-4 h-4" /> Monthly Predictions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.forecasts.map(f => (
            <div key={f.month_offset} className="bg-dark-800 border border-dark-700 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-400 mb-2">+{f.month_offset} Month{f.month_offset > 1 ? 's' : ''}</p>
              <p className="text-3xl font-bold text-white">{f.predicted_score}</p>
              <p className="text-xs text-gray-400 mt-1">Confidence: {(f.confidence * 100).toFixed(0)}%</p>
              <div className="w-full bg-dark-700 rounded-full h-1.5 mt-3">
                <div className="h-1.5 rounded-full bg-crimson-500" style={{ width: `${f.confidence * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
