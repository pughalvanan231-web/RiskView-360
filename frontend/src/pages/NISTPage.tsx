import { useState, useEffect } from 'react';
import { getNistScores } from '../api/client';
import { NistFunction } from '../types';
import NISTRadar from '../components/charts/NISTRadar';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function NISTPage() {
  const [functions, setFunctions] = useState<NistFunction[]>([]);
  const [overall, setOverall] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getNistScores();
        setFunctions(res.data.functions);
        setOverall(res.data.overall);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const functionColors: Record<string, string> = {
    GOVERN: 'bg-blue-500',
    IDENTIFY: 'bg-purple-500',
    PROTECT: 'bg-emerald-500',
    DETECT: 'bg-amber-500',
    RESPOND: 'bg-orange-500',
    RECOVER: 'bg-red-500',
  };

  const functionDescriptions: Record<string, string> = {
    GOVERN: 'Establish and monitor cybersecurity strategy, expectations, and policy',
    IDENTIFY: 'Understand current cybersecurity risks to assets and data',
    PROTECT: 'Implement safeguards to manage cybersecurity risks',
    DETECT: 'Find and analyze possible cybersecurity attacks',
    RESPOND: 'Take action regarding detected cybersecurity incidents',
    RECOVER: 'Restore assets and operations affected by an incident',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">NIST Cybersecurity Framework 2.0</h1>
        <p className="text-dark-400 mt-1">Framework maturity assessment: {overall}% overall</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {functions.map((f) => (
          <div key={f.function} className="bg-dark-900 border border-dark-700 rounded-xl p-5 text-center">
            <div className={`w-3 h-3 rounded-full ${functionColors[f.function]} mx-auto mb-3`}></div>
            <p className="text-2xl font-bold text-white">{f.score}%</p>
            <p className="text-sm font-medium text-dark-300 mt-1">{f.function}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NISTRadar functions={functions} />

        <div className="space-y-4">
          {functions.map((f) => (
            <div key={f.function} className="bg-dark-900 border border-dark-700 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-3 h-3 rounded-full ${functionColors[f.function]}`}></div>
                <h3 className="text-sm font-semibold text-white">{f.function}</h3>
                <span className="text-sm font-bold text-dark-300 ml-auto">{f.score}%</span>
              </div>
              <p className="text-xs text-dark-400 mb-3">{functionDescriptions[f.function]}</p>
              <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${functionColors[f.function]}`}
                  style={{ width: `${f.score}%` }}
                />
              </div>
              {f.categories.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {f.categories.map((cat) => (
                    <div key={cat.id} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-dark-500 rounded-full"></div>
                      <span className="text-xs text-dark-400">{cat.id}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
