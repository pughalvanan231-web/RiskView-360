import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { NistFunction } from '../../types';

interface NISTRadarProps {
  functions: NistFunction[];
}

export default function NISTRadar({ functions }: NISTRadarProps) {
  const data = functions.map(f => ({
    function: f.function,
    score: f.score,
    fullMark: 100,
  }));

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">NIST CSF Maturity</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="var(--bg-dark-800)" />
          <PolarAngleAxis
            dataKey="function"
            tick={{ fill: 'var(--text-dark-400)', fontSize: 12, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: 'var(--text-dark-400)', fontSize: 10 }}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="var(--color-primary-500)"
            fill="var(--color-primary-500)"
            fillOpacity={0.3}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-dark-900)',
              border: '1px solid var(--bg-dark-800)',
              borderRadius: '8px',
              color: 'var(--color-page-text)',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
