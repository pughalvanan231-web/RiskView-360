interface OverallScoreProps {
  score: number;
  riskLevel: string;
}

const riskColors: Record<string, { bg: string; text: string; ring: string }> = {
  Low: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', ring: 'stroke-emerald-400' },
  Medium: { bg: 'bg-amber-500/20', text: 'text-amber-400', ring: 'stroke-amber-400' },
  High: { bg: 'bg-red-500/20', text: 'text-red-400', ring: 'stroke-red-400' },
  Critical: { bg: 'bg-red-700/20', text: 'text-red-500', ring: 'stroke-red-500' },
};

export default function OverallScore({ score, riskLevel }: OverallScoreProps) {
  const colors = riskColors[riskLevel] || riskColors.Medium;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6 flex flex-col items-center">
      <h3 className="text-sm font-medium text-dark-400 mb-4">Overall Security Posture</h3>
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--bg-dark-900)" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            className={colors.ring}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{Math.round(score)}</span>
          <span className="text-xs text-dark-400">/ 100</span>
        </div>
      </div>
      <div className={`mt-4 px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text}`}>
        Risk Level: {riskLevel}
      </div>
    </div>
  );
}
