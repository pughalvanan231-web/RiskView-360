import { useEffect, useState } from 'react';
import { getCoverageGaps } from '../api/client';
import { CoverageGap } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Search, AlertTriangle, Shield, Users, Building2, ChevronDown, ChevronUp } from 'lucide-react';

export default function GapExplorerPage() {
  const [gaps, setGaps] = useState<CoverageGap[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    getCoverageGaps().then(d => setGaps(d.gaps || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const riskColor = (r: string) => r === 'Critical' ? 'text-red-500 bg-red-500/10 border-red-500/30' : r === 'High' ? 'text-orange-400 bg-orange-500/10 border-orange-500/30' : r === 'Medium' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' : 'text-green-400 bg-green-500/10 border-green-500/30';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3"><Search className="w-7 h-7 text-crimson-400" /> Coverage Gap Explorer</h1>
        <p className="text-sm text-gray-400 mt-1">Detailed MITRE ATT&CK coverage gap analysis</p>
      </div>

      <div className="space-y-3">
        {gaps.map(gap => (
          <div key={gap.shortname} className="bg-dark-900 border border-dark-700 rounded-xl overflow-hidden">
            <button onClick={() => setExpanded(expanded === gap.shortname ? null : gap.shortname)}
              className="w-full flex items-center justify-between p-5 hover:bg-dark-800 transition-colors">
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${riskColor(gap.risk_level)}`}>{gap.risk_level}</span>
                <div className="text-left">
                  <h3 className="text-sm font-bold text-white">{gap.tactic}</h3>
                  <p className="text-xs text-gray-400">{gap.tactic_id}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right"><p className="text-lg font-bold text-white">{gap.coverage}%</p><p className="text-xs text-gray-400">Coverage</p></div>
                <div className="w-32 bg-dark-700 rounded-full h-2">
                  <div className="h-2 rounded-full" style={{ width: `${gap.coverage}%`, backgroundColor: gap.coverage >= 80 ? 'var(--color-green-500)' : gap.coverage >= 60 ? 'var(--color-yellow-500)' : 'var(--color-red-500)' }} />
                </div>
                {expanded === gap.shortname ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
              </div>
            </button>

            {expanded === gap.shortname && (
              <div className="px-5 pb-5 border-t border-dark-700 pt-4 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-dark-800 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-white">{gap.covered_techniques}/{gap.total_techniques}</p>
                    <p className="text-xs text-gray-400">Techniques Covered</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-white">{gap.employees_covered}/{gap.total_employees}</p>
                    <p className="text-xs text-gray-400">Employees Covered</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-white">{gap.departments_covered}/{gap.total_departments}</p>
                    <p className="text-xs text-gray-400">Departments</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-red-400">{gap.missing_techniques.length}</p>
                    <p className="text-xs text-gray-400">Missing Techniques</p>
                  </div>
                </div>

                {gap.missing_techniques.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Missing Techniques</p>
                    <div className="flex flex-wrap gap-2">
                      {gap.missing_techniques.map(tech => (
                        <span key={tech.id} className="px-2 py-1 bg-red-500/10 border border-red-500/30 rounded text-xs text-red-400">{tech.id} - {tech.name}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs text-white uppercase tracking-wider mb-2">Mapped Labs ({gap.mapped_labs.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {gap.mapped_labs.map(lab => (
                      <span key={lab.id} className="px-2 py-1 bg-dark-800 border border-dark-700 rounded text-xs text-white">{lab.title} ({lab.difficulty})</span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white uppercase tracking-wider mb-2">Mitigation Suggestions</p>
                  <ul className="space-y-1">
                    {gap.mitigation_suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-white flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-crimson-500" />{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
