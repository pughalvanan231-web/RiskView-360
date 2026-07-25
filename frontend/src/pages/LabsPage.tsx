import { useState, useEffect } from 'react';
import { getLabs, getLabCategories } from '../api/client';
import { Lab } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const PAGE_SIZE = 12;

export default function LabsPage() {
  const [labs, setLabs] = useState<Lab[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [labsRes, catsRes] = await Promise.all([
          getLabs(),
          getLabCategories(),
        ]);
        setLabs(labsRes.data);
        setCategories(catsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const filtered = labs.filter(lab => {
    const matchCat = !filterCat || lab.category === filterCat;
    const matchDiff = !filterDiff || lab.difficulty === filterDiff;
    const matchSearch = !searchQuery || lab.title.toLowerCase().includes(searchQuery.toLowerCase()) || lab.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchDiff && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const getDiffColor = (diff: string) => {
    switch (diff) {
      case 'expert': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'advanced': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'intermediate': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  const getCatIcon = (cat: string) => {
    const icons: Record<string, string> = {
      'Credential Access': 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
      'Initial Access': 'M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1',
      'Execution': 'M13 10V3L4 14h7v7l9-11h-7z',
      'Persistence': 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
      'Privilege Escalation': 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
      'Defense Evasion': 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      'Discovery': 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
      'Lateral Movement': 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
      'Collection': 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
      'Command and Control': 'M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0',
      'Exfiltration': 'M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10',
      'Impact': 'M13 10V3L4 14h7v7l9-11h-7z',
      'Reconnaissance': 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
      'Resource Development': 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
      'Detection': 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
    };
    return icons[cat] || 'M9 12l2 2 4-4';
  };

  const catCounts = categories.reduce((acc, cat) => {
    acc[cat] = labs.filter(l => l.category === cat).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Security Labs</h1>
          <p className="text-dark-400 mt-1">PWNDORA training lab catalog</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary-600/20 text-primary-400' : 'bg-dark-800 text-dark-400 hover:text-white'}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button onClick={() => setViewMode('table')} className={`p-2 rounded-lg ${viewMode === 'table' ? 'bg-primary-600/20 text-primary-400' : 'bg-dark-800 text-dark-400 hover:text-white'}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {['beginner', 'intermediate', 'advanced', 'expert'].map(diff => (
          <div key={diff} className="bg-dark-900 border border-dark-700 rounded-xl p-3 text-center">
            <p className={`text-lg font-bold ${
              diff === 'expert' ? 'text-red-400' : diff === 'advanced' ? 'text-orange-400' :
              diff === 'intermediate' ? 'text-amber-400' : 'text-emerald-400'
            }`}>{labs.filter(l => l.difficulty === diff).length}</p>
            <p className="text-xs text-dark-400 capitalize">{diff}</p>
          </div>
        ))}
        <div className="bg-dark-900 border border-dark-700 rounded-xl p-3 text-center">
          <p className="text-lg font-bold text-primary-400">{labs.length}</p>
          <p className="text-xs text-dark-400">Total Labs</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Search labs..."
            className="w-full bg-dark-800 border border-dark-600 text-white text-sm rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-primary-500/50"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => { setFilterCat(e.target.value); setCurrentPage(1); }}
          className="bg-dark-800 border border-dark-600 text-white text-sm rounded-lg px-4 py-2.5"
        >
          <option value="">All Categories ({labs.length})</option>
          {categories.sort().map(c => <option key={c} value={c}>{c} ({catCounts[c]})</option>)}
        </select>
        <select
          value={filterDiff}
          onChange={(e) => { setFilterDiff(e.target.value); setCurrentPage(1); }}
          className="bg-dark-800 border border-dark-600 text-white text-sm rounded-lg px-4 py-2.5"
        >
          <option value="">All Difficulties</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
          <option value="expert">Expert</option>
        </select>
      </div>

      <p className="text-sm text-dark-400">{filtered.length} labs found</p>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginated.map((lab) => (
            <div key={lab.id} className="bg-dark-900 border border-dark-700 rounded-xl p-5 hover:border-primary-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/5 group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-8 h-8 rounded-lg bg-dark-800 flex items-center justify-center group-hover:bg-primary-600/20 transition-colors">
                  <svg className="w-4 h-4 text-dark-400 group-hover:text-primary-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={getCatIcon(lab.category)} />
                  </svg>
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${getDiffColor(lab.difficulty)}`}>
                  {lab.difficulty}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-white mb-1 group-hover:text-primary-100 transition-colors">{lab.title}</h3>
              <p className="text-xs text-dark-400 mb-3 line-clamp-2">{lab.description}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-dark-800 text-dark-300">
                  {lab.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-dark-900 border border-dark-700 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider">Title</th>
                <th className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider">Category</th>
                <th className="text-left text-xs font-medium text-dark-400 px-6 py-4 uppercase tracking-wider">Difficulty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {paginated.map((lab) => (
                <tr key={lab.id} className="hover:bg-dark-800/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-white font-medium">{lab.title}</td>
                  <td className="px-6 py-4 text-sm text-dark-300">{lab.category}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${getDiffColor(lab.difficulty)}`}>
                      {lab.difficulty}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-dark-400">
            Showing {(currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm bg-dark-800 border border-dark-600 rounded-lg text-dark-300 hover:bg-dark-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = currentPage <= 3 ? i + 1 : currentPage + i - 2;
              if (page < 1 || page > totalPages) return null;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1.5 text-sm rounded-lg ${
                    page === currentPage
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-800 border border-dark-600 text-dark-300 hover:bg-dark-700'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm bg-dark-800 border border-dark-600 rounded-lg text-dark-300 hover:bg-dark-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
