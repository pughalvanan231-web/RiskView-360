import { useState, useEffect } from 'react';
import { getLabs, getLabCategories, createLab } from '../api/client';
import { Lab } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const PAGE_SIZE = 12;

export default function LabsPage() {
  const navigate = useNavigate();
  const [labs, setLabs] = useState<Lab[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('');
  const [filterDiff, setFilterDiff] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedTeam, setSelectedTeam] = useState<'red' | 'blue' | 'purple' | 'yellow' | null>(null);
  
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newLab, setNewLab] = useState({ title: '', category: '', difficulty: 'beginner', description: '', estimated_time: 60 });

  const handleAddLab = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createLab(newLab);
      setLabs([created, ...labs]);
      setIsAddModalOpen(false);
      setNewLab({ title: '', category: '', difficulty: 'beginner', description: '', estimated_time: 60 });
      if (!categories.includes(created.category)) {
        setCategories([...categories, created.category]);
      }
    } catch (err) {
      console.error('Failed to create lab', err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [labsRes, catsRes] = await Promise.all([
          getLabs(),
          getLabCategories(),
        ]);
        setLabs(labsRes || []);
        setCategories(catsRes || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const redTeamCategories = ["Malware Analysis", "Web Application Security", "Privilege Escalation", "Active Directory Exploitation", "Social Engineering", "Exploit Development", "Credential Access", "Initial Access", "Execution", "Lateral Movement", "Command and Control", "Exfiltration"];
  const blueTeamCategories = ["Network Forensics", "Incident Response", "Log Analysis", "Network Security", "Digital Forensics", "Email Security", "Analysis", "Detection", "Discovery", "Collection"];
  const purpleTeamCategories = ["Cloud Security", "Architecture", "Defense Evasion", "Reconnaissance", "Resource Development"];
  const yellowTeamCategories = ["IoT Firmware Analysis", "Cryptography", "Hardware Security", "Persistence", "Impact"];

  const redTeamCount = (labs || []).filter(l => redTeamCategories.includes(l.category)).length;
  const blueTeamCount = (labs || []).filter(l => blueTeamCategories.includes(l.category)).length;
  const purpleTeamCount = (labs || []).filter(l => purpleTeamCategories.includes(l.category)).length;
  const yellowTeamCount = (labs || []).filter(l => yellowTeamCategories.includes(l.category)).length;

  const filtered = (labs || []).filter(lab => {
    if (selectedTeam === 'red' && !redTeamCategories.includes(lab.category)) return false;
    if (selectedTeam === 'blue' && !blueTeamCategories.includes(lab.category)) return false;
    if (selectedTeam === 'purple' && !purpleTeamCategories.includes(lab.category)) return false;
    if (selectedTeam === 'yellow' && !yellowTeamCategories.includes(lab.category)) return false;

    const matchCat = !filterCat || lab.category === filterCat;
    const matchDiff = !filterDiff || lab.difficulty === filterDiff;
    const matchSearch = !searchQuery || lab.title.toLowerCase().includes(searchQuery.toLowerCase()) || lab.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchDiff && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const getDiffColor = (diff: string) => {
    switch (diff) {
      case 'expert': return 'bg-red-500/20 text-red-400 border-red-500/50';
      case 'advanced': return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
      case 'intermediate': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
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
          {isAdmin && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-500 transition-colors"
            >
              Add Lab
            </button>
          )}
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

      {/* Explore by Teams or Team View */}
      {!selectedTeam ? (
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Explore by Teams</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div onClick={() => setSelectedTeam('red')} className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-red-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center text-red-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Red Team</h3>
                <p className="text-red-500 text-xs font-medium">{redTeamCount} labs &rarr;</p>
              </div>
            </div>
            <div onClick={() => setSelectedTeam('blue')} className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-blue-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Blue Team</h3>
                <p className="text-blue-500 text-xs font-medium">{blueTeamCount} labs &rarr;</p>
              </div>
            </div>
            <div onClick={() => setSelectedTeam('purple')} className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-purple-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Purple Team</h3>
                <p className="text-purple-500 text-xs font-medium">{purpleTeamCount} labs &rarr;</p>
              </div>
            </div>
            <div onClick={() => setSelectedTeam('yellow')} className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-yellow-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center text-yellow-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">Yellow Team</h3>
                <p className="text-yellow-500 text-xs font-medium">{yellowTeamCount} labs &rarr;</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-6">
            <button onClick={() => setSelectedTeam(null)} className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 hover:bg-blue-500/20 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              selectedTeam === 'red' ? 'bg-red-500/20 text-red-500' :
              selectedTeam === 'blue' ? 'bg-blue-500/20 text-blue-500' :
              selectedTeam === 'purple' ? 'bg-purple-500/20 text-purple-500' :
              'bg-yellow-500/20 text-yellow-500'
            }`}>
              {selectedTeam === 'red' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
              {selectedTeam === 'blue' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
              {selectedTeam === 'purple' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
              {selectedTeam === 'yellow' && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white capitalize">{selectedTeam} Team</h1>
              <p className="text-dark-400 text-sm mt-0.5">{filtered.length} labs available</p>
            </div>
          </div>
          <div>
            <h3 className="text-[10px] uppercase font-bold text-dark-400 tracking-wider mb-3">Certifications for {selectedTeam} Team</h3>
            <div className="flex gap-3">
              {selectedTeam === 'blue' && (
                <>
                  <button className="px-4 py-1.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-500 text-xs font-semibold flex items-center gap-1.5 hover:bg-blue-500/20 transition-colors">BCAD <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                  <button className="px-4 py-1.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-500 text-xs font-semibold flex items-center gap-1.5 hover:bg-blue-500/20 transition-colors">THP <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                </>
              )}
              {selectedTeam === 'red' && (
                <>
                  <button className="px-4 py-1.5 rounded bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-center gap-1.5 hover:bg-red-500/20 transition-colors">OSCP <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                  <button className="px-4 py-1.5 rounded bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-center gap-1.5 hover:bg-red-500/20 transition-colors">CRTP <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
                </>
              )}
              {selectedTeam === 'purple' && (
                <button className="px-4 py-1.5 rounded bg-purple-500/10 border border-purple-500/30 text-purple-500 text-xs font-semibold flex items-center gap-1.5 hover:bg-purple-500/20 transition-colors">CJE <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
              )}
              {selectedTeam === 'yellow' && (
                <button className="px-4 py-1.5 rounded bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 text-xs font-semibold flex items-center gap-1.5 hover:bg-yellow-500/20 transition-colors">CCTA <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></button>
              )}
            </div>
          </div>
        </div>
      )}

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          <div className="col-span-full">
            <h2 className="text-xl font-bold text-white mb-2">Explore Labs</h2>
          </div>
          {paginated.map((lab) => (
            <div key={lab.id} onClick={() => navigate(`/labs/${lab.id}/execute`)} className="bg-[var(--bg-dark-900)] border border-[var(--bg-dark-800)] rounded-2xl p-5 transition-all duration-300 shadow-xl group flex flex-col h-full cursor-pointer relative overflow-hidden hover-thunder">
              <div className="flex justify-between items-start w-full">
                {/* Animal Avatar using Dicebear Bottts with distinct animal-like seeds */}
                <div className="w-16 h-16 rounded-full bg-[var(--bg-dark-900)] p-1 border-2 border-primary-500/30 overflow-hidden shadow-lg shadow-primary-500/10">
                  <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${lab.title}&colors=cyan,blue,red,yellow,green&primaryColorLevel=600`} alt={lab.title} className="w-full h-full object-cover scale-110" />
                </div>
                
                {/* Badges */}
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded bg-dark-800/80 border border-dark-600 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider ${getDiffColor(lab.difficulty)}`}>
                    {lab.difficulty === 'beginner' ? 'easy' : lab.difficulty === 'intermediate' ? 'medium' : lab.difficulty}
                  </span>
                  <div className="w-7 h-7 rounded bg-dark-800/80 border border-dark-600 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                    <svg className="w-3 h-3 translate-x-px" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  </div>
                </div>
              </div>
              
              <div className="mt-5 flex-1">
                <h3 className="text-white font-bold text-base leading-tight mb-2 group-hover:text-primary-300 transition-colors">{lab.title}</h3>
                <div className="flex items-start gap-2 mt-3">
                  <span className="text-yellow-600 font-bold text-xs mt-0.5">&rsaquo;</span>
                  <p className="text-[var(--text-dark-400)] text-xs leading-relaxed line-clamp-3">{lab.description}</p>
                </div>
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
                <tr key={lab.id} onClick={() => navigate(`/labs/${lab.id}/execute`)} className="hover:bg-dark-800/50 transition-colors cursor-pointer hover-thunder relative">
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

      {/* Add Lab Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-dark-900 border border-dark-700 rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Add New Lab</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-dark-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAddLab} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-dark-400 mb-1">Title</label>
                <input required type="text" value={newLab.title} onChange={e => setNewLab({...newLab, title: e.target.value})} className="w-full bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-dark-400 mb-1">Category</label>
                <input required type="text" value={newLab.category} onChange={e => setNewLab({...newLab, category: e.target.value})} className="w-full bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-dark-400 mb-1">Difficulty</label>
                  <select value={newLab.difficulty} onChange={e => setNewLab({...newLab, difficulty: e.target.value})} className="w-full bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-500 outline-none">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark-400 mb-1">Est. Time (mins)</label>
                  <input required type="number" min="1" value={newLab.estimated_time} onChange={e => setNewLab({...newLab, estimated_time: parseInt(e.target.value) || 60})} className="w-full bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-dark-400 mb-1">Description</label>
                <textarea required rows={3} value={newLab.description} onChange={e => setNewLab({...newLab, description: e.target.value})} className="w-full bg-dark-800 border border-dark-600 rounded-lg px-3 py-2 text-white text-sm focus:border-primary-500 outline-none"></textarea>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-sm text-dark-300 hover:text-white transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-500 transition-colors">Create Lab</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
