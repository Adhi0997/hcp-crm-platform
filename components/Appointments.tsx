import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Clock, Smile, Mic, Sparkles, Loader2, Save } from 'lucide-react';
import { db } from '../services/database.ts';
import { HCP, Interaction, SharedMaterial } from '../types';

interface LogInteractionProps {
  notify: (msg: string, type?: 'success' | 'info') => void;
  prefilledForm?: Partial<Interaction>;
}

const LogInteraction: React.FC<LogInteractionProps> = ({ notify, prefilledForm }) => {
  const [hcps, setHcps] = useState<HCP[]>([]);
  const [materials, setMaterials] = useState<SharedMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [interaction, setInteraction] = useState<Partial<Interaction>>({
    hcpId: '',
    hcpName: '',
    interactionType: 'Meeting',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    topics: '',
    summary: '',
    voiceNotes: '',
    sharedMaterials: '',
    samplesDistributed: '',
    sentiment: 'Positive',
    outcomes: '',
    followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  useEffect(() => {
    const loadData = async () => {
      const [loadedHcps, loadedMaterials] = await Promise.all([
        db.getHcps(),
        db.getSharedMaterials()
      ]);
      setHcps(loadedHcps);
      setMaterials(loadedMaterials);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (prefilledForm) {
      setInteraction(prev => ({ ...prev, ...prefilledForm }));
    }
  }, [prefilledForm]);

  const handleHcpChange = (hcpId: string) => {
    const hcp = hcps.find(h => h.id === hcpId);
    if (hcp) {
      setInteraction(prev => ({ ...prev, hcpId, hcpName: hcp.name }));
    }
  };

  const handleVoiceSummary = async () => {
    if (!interaction.voiceNotes) {
      notify('Please enter or dictate some voice notes first.', 'info');
      return;
    }
    setAiLoading(true);
    try {
      const result = await db.voiceSummary(interaction.voiceNotes);
      if (result.extractedFields) {
        const fields = result.extractedFields;
        setInteraction(prev => ({
          ...prev,
          summary: fields.summary || prev.summary,
          sentiment: fields.sentiment || prev.sentiment,
          topics: fields.topics || prev.topics,
          outcomes: fields.outcomes || prev.outcomes,
          followUpDate: fields.followUpDate || prev.followUpDate
        }));
        notify('AI successfully structured voice notes!', 'success');
      } else {
        setInteraction(prev => ({ ...prev, summary: result.summary }));
        notify('AI summary complete.', 'success');
      }
    } catch (err) {
      notify('AI processing failed. Check console.', 'info');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interaction.hcpId) {
      notify('Please select a Healthcare Professional.', 'info');
      return;
    }
    setLoading(true);
    try {
      const success = await db.saveInteraction(interaction as Interaction);
      if (success) {
        notify('Interaction logged successfully!', 'success');
        setInteraction({
          hcpId: '',
          hcpName: '',
          interactionType: 'Meeting',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
          topics: '',
          summary: '',
          voiceNotes: '',
          sharedMaterials: '',
          samplesDistributed: '',
          sentiment: 'Positive',
          outcomes: '',
          followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
      } else {
        notify('Failed to save interaction.', 'info');
      }
    } catch (error) {
      notify('An error occurred.', 'info');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Log Field Interaction</h2>
        <p className="text-slate-500 font-medium">Record meetings, calls, and distribute materials with on-the-fly AI assistance.</p>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Healthcare Professional</label>
              <select 
                required 
                value={interaction.hcpId} 
                onChange={e => handleHcpChange(e.target.value)} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none appearance-none cursor-pointer"
              >
                <option value="">Choose HCP...</option>
                {hcps.map(h => (
                  <option key={h.id} value={h.id}>{h.name} - {h.specialization} ({h.hospital})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Interaction Medium</label>
              <select 
                value={interaction.interactionType} 
                onChange={e => setInteraction({...interaction, interactionType: e.target.value as any})} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none appearance-none cursor-pointer"
              >
                <option>Meeting</option>
                <option>Call</option>
                <option>Email</option>
                <option>Virtual</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Meeting Date</label>
              <input 
                required 
                type="date" 
                value={interaction.date} 
                onChange={e => setInteraction({...interaction, date: e.target.value})} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Meeting Time</label>
              <input 
                required 
                type="time" 
                value={interaction.time} 
                onChange={e => setInteraction({...interaction, time: e.target.value})} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none" 
              />
            </div>
          </div>

          <div className="space-y-4 p-6 bg-indigo-50/30 rounded-[2rem] border border-indigo-100/50">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Mic className="w-5 h-5 text-indigo-600" />
                <h4 className="text-sm font-black text-slate-800">Voice-to-Text Representative Log</h4>
              </div>
              <button 
                type="button" 
                disabled={aiLoading}
                onClick={handleVoiceSummary}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Autofill with AI
              </button>
            </div>
            <textarea 
              value={interaction.voiceNotes} 
              onChange={e => setInteraction({...interaction, voiceNotes: e.target.value})} 
              placeholder="Example: Met with Dr. Kumar today regarding Glycomet GP2. He was highly positive and interested in clinical studies. Distribute 5 brochures. Follow up next Tuesday." 
              rows={4} 
              className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm leading-relaxed placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Discussion Topics / Products</label>
              <input 
                required 
                type="text" 
                value={interaction.topics} 
                onChange={e => setInteraction({...interaction, topics: e.target.value})} 
                placeholder="e.g. Cardivas, Glycomet GP2" 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sentiment Rating</label>
              <select 
                value={interaction.sentiment} 
                onChange={e => setInteraction({...interaction, sentiment: e.target.value as any})} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option>Positive</option>
                <option>Neutral</option>
                <option>Negative</option>
              </select>
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Interaction Summary</label>
              <textarea 
                required 
                value={interaction.summary} 
                onChange={e => setInteraction({...interaction, summary: e.target.value})} 
                placeholder="Core summary of interaction outcomes..." 
                rows={3} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 outline-none text-sm" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Shared Materials Distributed</label>
              <select 
                value={interaction.sharedMaterials} 
                onChange={e => setInteraction({...interaction, sharedMaterials: e.target.value})} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none cursor-pointer"
              >
                <option value="">None</option>
                {materials.map(m => (
                  <option key={m.id} value={m.name}>{m.name} (Stock: {m.stock} {m.unit})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Samples Distributed</label>
              <input 
                type="text" 
                value={interaction.samplesDistributed || ''} 
                onChange={e => setInteraction({...interaction, samplesDistributed: e.target.value})} 
                placeholder="e.g. 5 boxes GP2" 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Follow-up Action / Outcomes</label>
              <input 
                required 
                type="text" 
                value={interaction.outcomes} 
                onChange={e => setInteraction({...interaction, outcomes: e.target.value})} 
                placeholder="Provide details on action items" 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Follow-up Date</label>
              <input 
                required 
                type="date" 
                value={interaction.followUpDate} 
                onChange={e => setInteraction({...interaction, followUpDate: e.target.value})} 
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-900 text-white py-4.5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 shadow-2xl shadow-slate-200 transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save & Sync Interaction
          </button>
        </form>
      </div>
    </div>
  );
};

export default LogInteraction;
export { LogInteraction as Appointments };
