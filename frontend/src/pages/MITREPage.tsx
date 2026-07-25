import { useState, useEffect } from 'react';
import { getMitreCoverage, getMitreTechniques } from '../api/client';
import { MitreTactic, MitreTechnique } from '../types';
import AttackHeatmap from '../components/charts/AttackHeatmap';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function MITREPage() {
  const [tactics, setTactics] = useState<MitreTactic[]>([]);
  const [techniques, setTechniques] = useState<MitreTechnique[]>([]);
  const [selectedTactic, setSelectedTactic] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tacticsRes, techniquesRes] = await Promise.all([
          getMitreCoverage(),
          getMitreTechniques(),
        ]);
        setTactics(tacticsRes.data.tactics);
        setTechniques(techniquesRes.data.techniques);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredTechniques = selectedTactic
    ? techniques.filter(t => t.tactic === selectedTactic)
    : techniques;

  const totalCovered = tactics.reduce((acc, t) => acc + t.covered_count, 0);
  const totalTechniques = tactics.reduce((acc, t) => acc + t.technique_count, 0);
  const overallPct = totalTechniques > 0 ? ((totalCovered / totalTechniques) * 100).toFixed(1) : '0';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">MITRE ATT&CK Coverage</h1>
        <p className="text-dark-400 mt-1">
          Enterprise ATT&CK matrix coverage: {totalCovered}/{totalTechniques} techniques ({overallPct}%)
        </p>
      </div>

      {/* AI Insight Message */}
      <div className="bg-dark-900/80 backdrop-blur-xl border border-primary-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(52,224,143,0.1)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-transparent pointer-events-none" />
        <div className="flex gap-4 items-start relative z-10">
          <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-500 flex-shrink-0 shadow-[0_0_15px_rgba(52,224,143,0.4)]">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
          </div>
          <div>
            <h3 className="text-white font-bold mb-1">AI Analyst Insight</h3>
            <p className="text-dark-300 text-sm leading-relaxed">
              Based on the completed PWNDORA labs mapped against the MITRE ATT&CK framework, the <strong className="text-primary-400 font-semibold drop-shadow-md">Threat Intelligence</strong> department is exceptionally strong in <strong className="text-white">Credential Access</strong> and <strong className="text-white">Execution</strong> tactics.
              <br />
              <span className="text-dark-400 mt-2 block">Recommendation: Deploy additional labs targeting <strong className="text-crimson-500 font-semibold drop-shadow-md">Defense Evasion</strong> to the Application Security team to close their current 42% coverage gap.</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {tactics.map((t) => (
          <button
            key={t.shortname}
            onClick={() => setSelectedTactic(selectedTactic === t.shortname ? '' : t.shortname)}
            className={`p-3 rounded-xl text-center transition-all ${
              selectedTactic === t.shortname
                ? 'bg-primary-600/30 border-2 border-primary-500'
                : 'bg-dark-900 border border-dark-700 hover:border-dark-600'
            }`}
          >
            <p className="text-2xl font-bold text-white">{t.coverage_pct}%</p>
            <p className="text-xs text-dark-400 mt-1 leading-tight">{t.name}</p>
          </button>
        ))}
      </div>

      <AttackHeatmap tactics={tactics} />

      <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-dark-400">
            Techniques {selectedTactic ? `in ${selectedTactic.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}` : '(All)'}
          </h3>
          <span className="text-xs text-dark-500">{filteredTechniques.length} techniques</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Technique ID</th>
                <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Name</th>
                <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Tactic</th>
                <th className="text-left text-xs font-medium text-dark-400 pb-3 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {filteredTechniques.map((t, i) => (
                <tr key={i} className="hover:bg-dark-800/50">
                  <td className="py-3 text-sm text-primary-400 font-mono">{t.technique_id}</td>
                  <td className="py-3 text-sm text-white">{t.technique_name}</td>
                  <td className="py-3 text-sm text-dark-300 capitalize">{t.tactic.replace(/-/g, ' ')}</td>
                  <td className="py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      t.covered ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}>{t.covered ? 'Covered' : 'Gap'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
