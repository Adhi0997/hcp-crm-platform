import React, { useState, useEffect } from 'react';
import { Search, Filter, MoreVertical, Trash, Edit, RefreshCw } from 'lucide-react';
import { db } from '../services/database.ts';
import { Interaction } from '../types';

interface InteractionHistoryProps {
  notify: (msg: string, type?: 'success' | 'info') => void;
  onEdit: (interaction: Interaction) => void;
}

const InteractionHistory: React.FC<InteractionHistoryProps> = ({ notify, onEdit }) => {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInteractions();
  }, []);

  const loadInteractions = async () => {
    setLoading(true);
    const data = await db.getInteractions();
    setInteractions(data);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this interaction log?")) {
      setLoading(true);
      try {
        const success = await db.deleteInteraction(id);
        if (success) {
          notify("Log deleted successfully", "success");
          await loadInteractions();
        } else {
          notify("Failed to delete log", "info");
        }
      } catch (err) {
        notify("Failed to delete", "info");
      } finally {
        setLoading(false);
      }
    }
  };

  const filtered = interactions.filter(item => {
    const matchesSearch = 
      item.hcpName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.topics?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSentiment = 
      sentimentFilter === 'All' || 
      item.sentiment === sentimentFilter;

    return matchesSearch && matchesSentiment;
  });

  const getSentimentStyle = (sentiment: string) => {
    switch(sentiment) {
      case 'Positive': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Negative': return 'bg-rose-50 text-rose-700 border-rose-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Interaction History</h2>
          <p className="text-slate-500">Historical logs of Healthcare Professional meetings and calls</p>
        </div>
        <button 
          onClick={loadInteractions}
          className="p-2.5 text-slate-500 hover:bg-slate-50 hover:text-indigo-600 rounded-xl border border-slate-200 bg-white transition-all shadow-sm"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm relative min-h-[400px]">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by HCP name or topic..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
            />
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Filter Sentiment:</span>
            <select 
              value={sentimentFilter} 
              onChange={e => setSentimentFilter(e.target.value)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-xs"
            >
              <option value="All">All Sentiments</option>
              <option value="Positive">Positive Only</option>
              <option value="Neutral">Neutral Only</option>
              <option value="Negative">Negative Only</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Healthcare Professional</th>
                <th className="px-6 py-4">Medium</th>
                <th className="px-6 py-4">Topics Discussed</th>
                <th className="px-6 py-4">Sentiment</th>
                <th className="px-6 py-4">Follow-up Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800">{item.hcpName}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.date} @ {item.time}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border bg-indigo-50 text-indigo-700 border-indigo-100">
                      {item.interactionType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-700 text-sm">{item.topics}</div>
                    <p className="text-xs text-slate-400 truncate max-w-xs">{item.summary}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border ${getSentimentStyle(item.sentiment)}`}>
                      {item.sentiment}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-600">
                    {item.followUpDate || 'None'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => onEdit(item)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl font-bold text-xs"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl font-bold text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="p-20 text-center text-slate-400">
              <p className="text-lg font-bold">No interactions logged yet</p>
              <p className="text-sm">Try adding a new field log to see results here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractionHistory;
export { InteractionHistory };
