interface TopRisksProps {
  risks: { area: string; coverage: number; gap: number }[];
}

export default function TopRisks({ risks }: TopRisksProps) {
  if (!risks.length) {
    return (
      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <h3 className="text-sm font-medium text-dark-400 mb-4">Top Risks</h3>
        <p className="text-dark-500 text-sm">No significant risks identified.</p>
      </div>
    );
  }

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Top Risks</h3>
      <div className="space-y-3">
        {risks.map((risk, i) => (
          <div key={i} className="flex items-center justify-between p-3 bg-dark-800 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-sm text-white font-medium">{risk.area}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-dark-400">{risk.coverage}% covered</span>
              <span className="text-xs text-red-400 font-medium">{risk.gap}% gap</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
