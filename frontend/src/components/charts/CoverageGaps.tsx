import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CoverageGapsProps {
  gaps: { area: string; coverage: number; gap: number }[];
}

export default function CoverageGaps({ gaps }: CoverageGapsProps) {
  const data = gaps.map(g => ({
    name: g.area.length > 12 ? g.area.slice(0, 12) + '..' : g.area,
    fullName: g.area,
    coverage: g.coverage,
    gap: g.gap,
  }));

  const getBarColor = (gap: number) => {
    if (gap > 60) return '#ef4444';
    if (gap > 40) return '#f97316';
    if (gap > 20) return '#f59e0b';
    return '#84cc16';
  };

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Coverage Gap Analysis</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
          <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#e2e8f0',
            }}
            formatter={(value: number, name: string) => [`${value}%`, name === 'gap' ? 'Gap' : 'Coverage']}
            labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
          />
          <Bar dataKey="gap" radius={[4, 4, 0, 0]} barSize={32}>
            {data.map((entry, index) => (
              <Cell key={index} fill={getBarColor(entry.gap)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
