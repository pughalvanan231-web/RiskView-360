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
    if (gap > 60) return 'var(--color-red-500)';
    if (gap > 40) return 'var(--color-yellow-500)';
    if (gap > 20) return 'var(--color-yellow-500)';
    return 'var(--color-green-500)';
  };

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Coverage Gap Analysis</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-dark-900)" />
          <XAxis dataKey="name" tick={{ fill: 'var(--text-dark-400)', fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
          <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-dark-900)',
              border: '1px solid var(--bg-dark-800)',
              borderRadius: '8px',
              color: 'var(--color-page-text)',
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
