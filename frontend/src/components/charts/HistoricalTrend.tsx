import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HistoryEntry } from '../../types';

interface HistoricalTrendProps {
  history: HistoryEntry[];
}

export default function HistoricalTrend({ history = [] }: HistoricalTrendProps) {
  const data = history.map(h => ({
    date: new Date(h.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    score: h.score,
    rawDate: h.date,
  }));

  const uniqueData = data.filter((item, index, self) =>
    index === self.findIndex(t => t.date === item.date)
  );

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Historical Posture Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={uniqueData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-dark-900)" />
          <XAxis dataKey="date" tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-dark-900)',
              border: '1px solid var(--bg-dark-800)',
              borderRadius: '8px',
              color: 'var(--color-page-text)',
            }}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--color-primary-500)"
            strokeWidth={2}
            dot={{ fill: 'var(--color-primary-500)', r: 4 }}
            activeDot={{ r: 6, fill: 'var(--color-primary-400)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
