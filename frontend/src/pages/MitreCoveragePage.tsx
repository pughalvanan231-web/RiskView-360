import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getMitreCoverage, getMitreTactics, getMitreTechniques, 
  getMitreGaps, getMitreDepartments, getMitreHistory, getMitreRecommendations 
} from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip 
} from 'recharts';

export default function MitreCoveragePage() {
  const [loading, setLoading] = useState(true);
  const [coverage, setCoverage] = useState<any>(null);
  const [tactics, setTactics] = useState<any[]>([]);
  const [techniques, setTechniques] = useState<any[]>([]);
  const [gaps, setGaps] = useState<any[]>([]);
  const [deptData, setDeptData] = useState<any[]>([]);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [recs, setRecs] = useState<any[]>([]);
  
  const [selectedTactic, setSelectedTactic] = useState<any | null>(null);

  useEffect(() => {
    Promise.all([
      getMitreCoverage(),
      getMitreTactics(),
      getMitreTechniques(),
      getMitreGaps(),
      getMitreDepartments(),
      getMitreHistory(),
      getMitreRecommendations()
    ]).then(([covRes, tacRes, techRes, gapsRes, deptRes, histRes, recRes]) => {
      setCoverage(covRes);
      setTactics(tacRes);
      setTechniques(techRes);
      setGaps(gapsRes);
      setDeptData(deptRes);
      setHistoryData(histRes);
      setRecs(recRes);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">MITRE ATT&CK® Enterprise Coverage</h1>
          <p className="text-dark-400">Measure workforce readiness and training coverage across the attack lifecycle.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-4 shadow-lg">
          <h3 className="text-dark-400 text-xs font-bold uppercase tracking-wider mb-2">Coverage</h3>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-white">{coverage?.coverage_percentage}%</span>
            <span className="text-xs text-dark-400 mb-1">{coverage?.covered} / {coverage?.total}</span>
          </div>
        </div>
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-4 shadow-lg">
          <h3 className="text-dark-400 text-xs font-bold uppercase tracking-wider mb-2">Covered Techs</h3>
          <span className="text-2xl font-bold text-green-400">{coverage?.covered}</span>
        </div>
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-4 shadow-lg">
          <h3 className="text-dark-400 text-xs font-bold uppercase tracking-wider mb-2">Missing Techs</h3>
          <span className="text-2xl font-bold text-red-400">{coverage?.total - coverage?.covered}</span>
        </div>
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-4 shadow-lg">
          <h3 className="text-dark-400 text-xs font-bold uppercase tracking-wider mb-2">Total Tactics</h3>
          <span className="text-2xl font-bold text-blue-400">{coverage?.total_tactics}</span>
        </div>
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-4 shadow-lg">
          <h3 className="text-dark-400 text-xs font-bold uppercase tracking-wider mb-2">Highest Cov.</h3>
          <div className="text-sm font-bold text-white">{coverage?.highest_coverage?.name}</div>
          <div className="text-xs text-green-400">{coverage?.highest_coverage?.percentage}%</div>
        </div>
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-4 shadow-lg">
          <h3 className="text-dark-400 text-xs font-bold uppercase tracking-wider mb-2">Weakest Cov.</h3>
          <div className="text-sm font-bold text-white">{coverage?.weakest_coverage?.name}</div>
          <div className="text-xs text-red-400">{coverage?.weakest_coverage?.percentage}%</div>
        </div>
      </div>

      {/* AI Advisor */}
      <div className="bg-primary-900/20 border border-primary-500/30 rounded-xl p-6 mb-8 flex items-start gap-4 shadow-lg">
        <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>
        <div>
          <h3 className="text-white font-bold mb-1">AI Security Advisor</h3>
          <p className="text-primary-100/70 text-sm leading-relaxed">
            Overall MITRE ATT&CK coverage is currently {coverage?.coverage_percentage}%. 
            The '{coverage?.highest_coverage?.name}' tactic demonstrates strong workforce readiness. 
            However, '{coverage?.weakest_coverage?.name}' remains weak and represents the highest organizational training risk. 
            Completing the recommended PWNDORA Identity Security labs is expected to increase coverage significantly.
          </p>
        </div>
      </div>

      {/* Interactive Heatmap Matrix */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4">ATT&CK Tactic Matrix</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
          {tactics.map((tac: any) => {
            let bgColor = "bg-dark-800/80 hover:bg-dark-700 border-white/5";
            let textColor = "text-dark-300";
            if (tac.coverage_percentage > 70) {
              bgColor = "bg-green-500/20 hover:bg-green-500/30 border-green-500/30";
              textColor = "text-green-400";
            } else if (tac.coverage_percentage > 30) {
              bgColor = "bg-yellow-500/20 hover:bg-yellow-500/30 border-yellow-500/30";
              textColor = "text-yellow-400";
            } else if (tac.total > 0 && tac.coverage_percentage <= 30) {
              bgColor = "bg-red-500/20 hover:bg-red-500/30 border-red-500/30";
              textColor = "text-red-400";
            }

            return (
              <motion.div 
                key={tac.tactic}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedTactic(tac)}
                className={`p-3 rounded-lg border backdrop-blur-sm cursor-pointer transition-colors shadow-sm flex flex-col justify-between h-24 ${bgColor}`}
              >
                <div className="text-[10px] font-bold text-white/50">{tac.tactic_id}</div>
                <div className={`text-xs font-semibold leading-tight ${textColor}`}>{tac.tactic}</div>
                <div className="flex justify-between items-end mt-2">
                  <div className="text-[10px] text-white/40">{tac.covered}/{tac.total}</div>
                  <div className="text-[10px] font-bold text-white/70">{tac.coverage_percentage}%</div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Department Radar */}
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-6 shadow-lg lg:col-span-1">
          <h3 className="text-white font-bold mb-6">Department Coverage</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={deptData}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="department" tick={{ fill: 'var(--text-dark-400)', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-dark-300)', fontSize: 10 }} />
                <Radar name="Coverage" dataKey="coverage" stroke="var(--color-primary-500)" fill="var(--color-primary-500)" fillOpacity={0.3} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark-900)', borderColor: 'var(--color-border)' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historical Trend */}
        <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-6 shadow-lg lg:col-span-2">
          <h3 className="text-white font-bold mb-6">Historical Coverage Trend (12 Months)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCov" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary-500)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-primary-500)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--text-dark-400)" tick={{fontSize: 12}} />
                <YAxis stroke="var(--text-dark-400)" tick={{fontSize: 12}} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-dark-900)', borderColor: 'var(--color-border)' }} />
                <Area type="monotone" dataKey="coverage" stroke="var(--color-primary-500)" strokeWidth={2} fillOpacity={1} fill="url(#colorCov)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gaps Explorer Table */}
      <div className="bg-dark-800/50 backdrop-blur-md border border-white/5 rounded-xl p-6 shadow-lg mb-8">
        <h3 className="text-white font-bold mb-4">Coverage Gap Explorer</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5">
                <th className="py-3 px-4 text-xs font-bold text-dark-400 uppercase">ID</th>
                <th className="py-3 px-4 text-xs font-bold text-dark-400 uppercase">Technique</th>
                <th className="py-3 px-4 text-xs font-bold text-dark-400 uppercase">Risk Level</th>
                <th className="py-3 px-4 text-xs font-bold text-dark-400 uppercase">Recommended Lab</th>
                <th className="py-3 px-4 text-xs font-bold text-dark-400 uppercase">Expected Imp.</th>
              </tr>
            </thead>
            <tbody>
              {gaps.slice(0, 10).map((gap, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 px-4 text-sm text-dark-300 font-mono">{gap.technique_id}</td>
                  <td className="py-3 px-4 text-sm text-white font-medium">{gap.technique_name}</td>
                  <td className="py-3 px-4 text-sm">
                    <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded font-bold">High</span>
                  </td>
                  <td className="py-3 px-4 text-sm text-primary-400 cursor-pointer hover:underline">{gap.recommended_lab}</td>
                  <td className="py-3 px-4 text-sm text-green-400 font-bold">{gap.expected_improvement}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {gaps.length > 10 && <div className="text-center mt-4 text-sm text-dark-400">Showing top 10 gaps...</div>}
        </div>
      </div>

      {/* Tactic Drawer Overlay */}
      <AnimatePresence>
        {selectedTactic && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedTactic(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-dark-900 border-l border-white/10 z-50 p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <div className="text-primary-500 text-sm font-bold mb-1">{selectedTactic.tactic_id}</div>
                  <h2 className="text-2xl font-bold text-white">{selectedTactic.tactic}</h2>
                </div>
                <button onClick={() => setSelectedTactic(null)} className="p-2 bg-dark-800 hover:bg-dark-700 rounded-lg text-white">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="bg-dark-800 rounded-xl p-4 mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-dark-300">Coverage</span>
                  <span className="text-white font-bold">{selectedTactic.coverage_percentage}%</span>
                </div>
                <div className="w-full bg-dark-900 rounded-full h-2 mb-4">
                  <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${selectedTactic.coverage_percentage}%` }}></div>
                </div>
                <div className="flex justify-between text-xs text-dark-400">
                  <span>{selectedTactic.covered} Covered</span>
                  <span>{selectedTactic.total - selectedTactic.covered} Missing</span>
                </div>
              </div>

              <h4 className="font-bold text-white mb-3">Mapped Techniques</h4>
              <div className="space-y-2 mb-6">
                {techniques.filter(t => t.tactic === selectedTactic.tactic).map(t => (
                  <div key={t.technique_id} className="p-3 bg-dark-800/50 border border-white/5 rounded-lg flex items-center justify-between">
                    <div>
                      <div className="text-xs text-dark-400 font-mono mb-0.5">{t.technique_id}</div>
                      <div className="text-sm text-white">{t.technique_name}</div>
                    </div>
                    {t.is_covered ? 
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold rounded uppercase">Covered</span> :
                      <span className="px-2 py-1 bg-dark-700 text-dark-300 text-[10px] font-bold rounded uppercase">Missing</span>
                    }
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
