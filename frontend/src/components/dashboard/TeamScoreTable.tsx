interface TeamScoreTableProps {
  departments: { department: string; average_score: number; completion_rate: number; user_count: number }[];
}

export default function TeamScoreTable({ departments }: TeamScoreTableProps) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 70) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Team Performance</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-700">
              <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase tracking-wider">Department</th>
              <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase tracking-wider">Score</th>
              <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase tracking-wider">Completion</th>
              <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase tracking-wider">Members</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-800">
            {departments.map((dept, i) => (
              <tr key={i} className="hover:bg-dark-800/50">
                <td className="py-3 text-sm text-white font-medium">{dept.department}</td>
                <td className="py-3">
                  <span className={`text-sm font-bold ${getScoreColor(dept.average_score)}`}>
                    {dept.average_score}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full"
                        style={{ width: `${dept.completion_rate}%` }}
                      />
                    </div>
                    <span className="text-xs text-dark-400">{dept.completion_rate}%</span>
                  </div>
                </td>
                <td className="py-3 text-sm text-dark-300">{dept.user_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
