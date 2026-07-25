import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DepartmentBarProps {
  departments: { department: string; average_score: number; completion_rate: number; user_count: number }[];
}

const barColors = ['var(--color-primary-500)', 'var(--color-primary-400)', 'var(--text-dark-400)', 'var(--color-border)', 'var(--bg-dark-800)'];

export default function DepartmentBar({ departments }: DepartmentBarProps) {
  const data = departments.map(d => ({
    department: d.department,
    score: d.average_score,
    completion: d.completion_rate,
  }));

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Department Comparison</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-dark-900)" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-dark-400)', fontSize: 11 }} />
          <YAxis type="category" dataKey="department" tick={{ fill: 'var(--text-dark-400)', fontSize: 12 }} width={90} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-dark-900)',
              border: '1px solid var(--bg-dark-800)',
              borderRadius: '8px',
              color: 'var(--color-page-text)',
            }}
          />
          <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={24}>
            {data.map((_, index) => (
              <Cell key={index} fill={barColors[index % barColors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
