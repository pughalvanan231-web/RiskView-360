import { useEffect, useState } from 'react';
import { getDashboard, getMitreCoverage, getNistScores, getHistory } from '../api/client';
import { DashboardData } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Search, Bell, MoreHorizontal, Paperclip, ChevronRight, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getMitreCoverage(), getNistScores(), getHistory()])
      .then(([d, m, n, h]) => { setData(d); setHistory(h); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-white text-center py-20">No data available</div>;

  return (
    <div className="min-h-screen bg-dark-950 p-6 md:p-8 font-sans">
      
      {/* Header Search Bar */}
      <div className="flex justify-start mb-8 max-w-7xl mx-auto">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input 
            type="text" 
            placeholder="Enter your search request" 
            className="w-full bg-dark-900 border border-dark-700 rounded-full py-2.5 pl-11 pr-4 text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500/50"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* TOP ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[340px]">
          
          {/* Timeline Widget (Matches "December 23" Calendar) */}
          <div className="lg:col-span-2 bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-3xl p-6 flex flex-col relative overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <button className="px-4 py-1.5 rounded-full bg-dark-800 text-xs font-medium text-dark-300 hover:text-white transition-colors">Last Week</button>
              <h2 className="text-lg font-bold text-white">Security Timeline</h2>
              <button className="px-4 py-1.5 rounded-full bg-dark-800 text-xs font-medium text-dark-300 hover:text-white transition-colors">Next Week</button>
            </div>
            
            <div className="flex-1 relative">
              {/* Day Headers */}
              <div className="grid grid-cols-6 mb-4 text-center">
                <div><p className="text-xs text-dark-400">Mon</p><p className="text-sm text-dark-300 mt-1">22</p></div>
                <div><p className="text-xs text-primary-500 font-bold">Tue</p><p className="text-sm text-white font-bold mt-1">23</p></div>
                <div><p className="text-xs text-dark-400">Wed</p><p className="text-sm text-dark-300 mt-1">24</p></div>
                <div><p className="text-xs text-dark-400">Thu</p><p className="text-sm text-dark-300 mt-1">25</p></div>
                <div><p className="text-xs text-dark-400">Fri</p><p className="text-sm text-dark-300 mt-1">26</p></div>
                <div><p className="text-xs text-dark-400">Sat</p><p className="text-sm text-dark-300 mt-1">27</p></div>
              </div>
              
              {/* Timeline Grid Lines */}
              <div className="absolute inset-0 top-14 grid grid-cols-6 pointer-events-none">
                <div className="border-r border-dark-700/50" />
                <div className="border-r border-dark-700/50" />
                <div className="border-r border-dark-700/50" />
                <div className="border-r border-dark-700/50" />
                <div className="border-r border-dark-700/50" />
                <div />
              </div>

              {/* Mock Events mapped to Alerts */}
              <div className="relative mt-8 h-full">
                {/* Event 1 */}
                <div className="absolute top-0 left-[16.6%] w-[33%] p-3 rounded-xl bg-primary-500 shadow-[0_0_20px_rgba(52,224,143,0.3)] z-10 flex items-center justify-between">
                  <div>
                    <h4 className="text-dark-950 font-bold text-sm">Critical Alert</h4>
                    <p className="text-dark-950/70 text-xs">Phishing Campaign</p>
                  </div>
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-dark-950/20 border-2 border-primary-500" />
                    <div className="w-6 h-6 rounded-full bg-dark-950/40 border-2 border-primary-500" />
                  </div>
                </div>

                {/* Event 2 */}
                <div className="absolute top-16 left-[50%] w-[33%] p-3 rounded-xl bg-white shadow-xl z-10 flex items-center justify-between">
                  <div>
                    <h4 className="text-dark-950 font-bold text-sm">Training Block</h4>
                    <p className="text-black text-xs">Identity Security</p>
                  </div>
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white" />
                  </div>
                </div>
              </div>
            </div>
            
            <button className="absolute bottom-6 right-6 w-8 h-8 rounded-full bg-dark-800 flex items-center justify-center hover:bg-dark-700 transition-colors">
              <ChevronRight className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Growth Points Widget (Matches Silhouette / Sliders) */}
          <div className="bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-3xl relative overflow-hidden flex flex-col p-8 shadow-2xl h-full">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-900/20 to-transparent z-10 pointer-events-none" />
            
            {/* Background Image generated from AI */}
            <img src="/assets/green_silhouette.png" alt="Cyber Background" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity pointer-events-none" />
            
            {/* Black Opacity Overlay for Text Readability */}
            <div className="absolute inset-0 bg-dark-950/60 z-10 pointer-events-none" />
            
            <div className="relative z-20 h-full flex flex-col items-center justify-center">
              <h2 className="text-2xl font-bold text-white mb-8 drop-shadow-md text-center">Department Growth</h2>
              
              <div className="space-y-6 w-3/4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white text-sm font-semibold border border-white/20 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md">Identity</span>
                  </div>
                  <div className="h-1.5 w-full bg-white rounded-full relative shadow-[0_0_5px_rgba(255,255,255,0.8)]">
                    <div className="absolute top-1/2 -translate-y-1/2 left-[70%] w-5 h-5 rounded-full bg-primary-500 shadow-[0_0_15px_rgba(52,224,143,1)] border-2 border-white" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white text-sm font-semibold border border-white/20 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md">Network</span>
                  </div>
                  <div className="h-1.5 w-full bg-white rounded-full relative shadow-[0_0_5px_rgba(255,255,255,0.8)]">
                    <div className="absolute top-1/2 -translate-y-1/2 left-[40%] w-5 h-5 rounded-full bg-primary-500 shadow-[0_0_15px_rgba(52,224,143,1)] border-2 border-white" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white text-sm font-semibold border border-white/20 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md">Cloud</span>
                  </div>
                  <div className="h-1.5 w-full bg-white rounded-full relative shadow-[0_0_5px_rgba(255,255,255,0.8)]">
                    <div className="absolute top-1/2 -translate-y-1/2 left-[85%] w-5 h-5 rounded-full bg-primary-500 shadow-[0_0_15px_rgba(52,224,143,1)] border-2 border-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-[420px]">
          
          {/* Documents / Goal Widget */}
          <div className="bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-3xl p-6 flex flex-col shadow-2xl overflow-hidden h-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Executive Summary</h3>
              <MoreHorizontal className="w-5 h-5 text-dark-400" />
            </div>
            
            {/* Mock Documents */}
            <div className="flex gap-3 mb-6 overflow-hidden">
              <div className="w-24 h-32 bg-white rounded-md flex-shrink-0 p-2 shadow-inner">
                <div className="w-full h-1 bg-gray-200 mb-2 rounded" />
                <div className="w-3/4 h-1 bg-gray-200 mb-1 rounded" />
                <div className="w-full h-1 bg-gray-200 mb-1 rounded" />
                <div className="w-5/6 h-1 bg-gray-200 rounded" />
              </div>
              <div className="w-24 h-32 bg-white rounded-md flex-shrink-0 p-2 shadow-inner">
                <div className="w-1/2 h-1 bg-gray-200 mb-2 rounded" />
                <div className="w-full h-1 bg-gray-200 mb-1 rounded" />
                <div className="w-full h-1 bg-gray-200 mb-1 rounded" />
                <div className="w-3/4 h-1 bg-gray-200 rounded" />
              </div>
              <div className="w-24 h-32 bg-white rounded-md flex-shrink-0 p-2 shadow-inner relative flex flex-col justify-end">
                <span className="text-[10px] text-crimson-500 font-bold self-end absolute top-2 right-2">PDF</span>
                <div className="w-full h-1 bg-gray-200 mb-1 rounded" />
                <div className="w-3/4 h-1 bg-gray-200 rounded" />
              </div>
            </div>
            
            <div className="bg-dark-800/50 rounded-2xl p-5 flex-1 relative border border-dark-700">
              <h4 className="text-white font-bold mb-2 flex justify-between items-center">
                Action Plan <Paperclip className="w-4 h-4 text-dark-400" />
              </h4>
              <p className="text-sm text-dark-300 leading-relaxed overflow-y-auto h-[100px] pr-2">
                We are driving a <strong className="text-white">secure expansion</strong> through aggressive phishing simulations. 
                Our focus lies in reinforcing <strong className="text-white">Identity Access Management</strong> while maintaining peak workforce productivity. 
                {data.executive_summary?.recommended_action || "Ensure that ambitious studio growth is powered by a resilient, high-security mindset."}
              </p>
            </div>
          </div>

          {/* Center Column: Score & Main Task */}
          <div className="flex flex-col gap-6 h-full">
            
            {/* Current Score Widget */}
            <div className="bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex-1">
              <h3 className="text-sm text-dark-300 mb-1">Current Score</h3>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl font-bold text-white">{data.overall_score}</span>
                <span className="text-sm text-dark-400">/ 100</span>
              </div>
              <div className="flex gap-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                ))}
                {[...Array(2)].map((_, i) => (
                  <div key={`g-${i}`} className="w-1.5 h-1.5 rounded-full bg-dark-700" />
                ))}
              </div>
              
              {/* SVG Donut Chart */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 w-20 h-20">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="var(--bg-dark-800)" strokeWidth="12" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="none" 
                    stroke="var(--color-primary-500)" 
                    strokeWidth="12" 
                    strokeLinecap="round" 
                    strokeDasharray="251.3" 
                    strokeDashoffset={251.3 - (251.3 * data.overall_score) / 100} 
                    className="transition-all duration-1000 ease-out" 
                  />
                </svg>
              </div>
            </div>

            {/* Main Task / Circular Progress Widget */}
            <div className="bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-3xl p-6 shadow-2xl flex flex-col items-center flex-[2] relative">
              <h3 className="text-sm text-white font-bold self-start mb-6">NIST Readiness</h3>
              
              <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                {/* SVG Arc for Orange Progress */}
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle cx="80" cy="80" r="70" fill="none" stroke="var(--bg-dark-800)" strokeWidth="12" strokeLinecap="round" />
                  <circle cx="80" cy="80" r="70" fill="none" stroke="var(--color-crimson-500)" strokeWidth="12" strokeLinecap="round" strokeDasharray="439.8" strokeDashoffset={439.8 - (439.8 * data.nist_maturity) / 100} className="transition-all duration-1000 ease-out" />
                </svg>
                <div className="text-center">
                  <span className="text-3xl font-bold text-white block">{data.nist_maturity}%</span>
                  <span className="text-xs text-dark-300">Excellent</span>
                </div>
              </div>
              
              <button className="w-full py-3 bg-primary-500 hover:bg-primary-400 transition-colors rounded-xl text-dark-950 font-bold text-sm shadow-[0_0_20px_rgba(52,224,143,0.2)]">
                Details
              </button>
            </div>
          </div>

          {/* AI Co-Pilot Widget */}
          <div className="bg-dark-900/50 backdrop-blur-xl border border-dark-700 rounded-3xl p-6 flex flex-col shadow-2xl h-full relative overflow-hidden">
            <div className="flex justify-between items-start mb-4 relative z-10">
              <h3 className="text-lg font-bold text-white">AI Co-pilot</h3>
              <MoreHorizontal className="w-5 h-5 text-dark-400" />
            </div>
            
            <p className="text-sm text-dark-300 leading-relaxed mb-6 relative z-10 pr-12">
              A strategic review of your enterprise risk metrics and active threats is ready.
            </p>

            <div className="flex items-end gap-3 mb-6 relative z-10">
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Coverage Goals <span className="text-xs ml-2 bg-primary-500/20 text-primary-500 px-2 py-0.5 rounded-full">{data.total_labs} \u2197</span></h4>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">{data.attack_coverage_pct}%</span>
                  <span className="text-sm text-dark-400">this week</span>
                </div>
              </div>
            </div>

            {/* Simulated Dot Matrices */}
            <div className="flex gap-2 mb-8 relative z-10">
              {[...Array(3)].map((_, gridIdx) => (
                <div key={gridIdx} className="grid grid-cols-3 gap-1">
                  {[...Array(9)].map((_, i) => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < 4 ? (gridIdx === 0 ? 'bg-primary-500' : gridIdx === 1 ? 'bg-crimson-500' : 'bg-blue-400') : 'bg-dark-700'}`} />
                  ))}
                </div>
              ))}
            </div>

            {/* Active Goals List */}
            <div className="space-y-2 mt-auto relative z-10">
              {data.top_risks?.slice(0, 3).map((risk, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 rounded-lg hover:bg-dark-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-dark-400">Goal {idx + 1}</span>
                    <span className="text-sm text-white font-medium truncate w-32">{risk.area}</span>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${
                    idx === 0 ? 'bg-primary-500/10 text-primary-500 border border-primary-500/20' : 
                    idx === 1 ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {idx === 0 ? 'Done' : idx === 1 ? 'In Progress' : 'Closed'}
                  </span>
                </div>
              ))}
            </div>

            {/* Background Mini Graph Overlay */}
            <div className="absolute right-0 bottom-0 w-full h-32 opacity-20 pointer-events-none z-0 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="aiTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary-500)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--color-primary-500)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="score" stroke="var(--color-primary-500)" fillOpacity={1} fill="url(#aiTrend)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
