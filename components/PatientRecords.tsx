import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, MoreVertical, ExternalLink, UserPlus, X, Loader2, Mail, Phone, MapPin, Building, Activity } from 'lucide-react';
import { db } from '../services/database.ts';
import { HCP } from '../types';

const PatientRecords: React.FC<{ notify: (msg: string, type?: 'success' | 'info') => void }> = ({ notify }) => {
  const [hcps, setHcps] = useState<HCP[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingHcp, setEditingHcp] = useState<HCP | null>(null);
  const [newHcp, setNewHcp] = useState<Partial<HCP>>({
    name: '', 
    specialization: 'Cardiology', 
    hospital: '', 
    city: '', 
    phone: '', 
    email: ''
  });

  useEffect(() => {
    loadHcps();
  }, []);

  const loadHcps = async (showNotification = false) => {
    setLoading(true);
    const data = await db.getHcps();
    setHcps(data);
    setLoading(false);
    if (showNotification) {
      notify('HCP registry updated from Cloud DB.', 'info');
    }
  };

  const filteredHcps = hcps.filter(h => 
    h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.hospital.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddHcp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const hcpToAdd = { 
      ...newHcp, 
      id: editingHcp?.id || `HCP-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
    } as HCP;
    
    try {
      await db.saveHcp(hcpToAdd);
      await loadHcps();
      setIsAddModalOpen(false);
      setEditingHcp(null);
      notify(`HCP record ${editingHcp ? 'updated' : 'created'} for ${hcpToAdd.name}`, 'success');
      setNewHcp({ 
        name: '', 
        specialization: 'Cardiology', 
        hospital: '', 
        city: '', 
        phone: '', 
        email: ''
      });
    } catch (error) {
      console.error("Save HCP error:", error);
      notify("Failed to save HCP record", "info");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHcp = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this HCP record?")) {
      setLoading(true);
      try {
        await db.deleteHcp(id);
        await loadHcps();
        notify("HCP record deleted successfully", "success");
      } catch (error) {
        notify("Failed to delete HCP record", "info");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditClick = (hcp: HCP) => {
    setEditingHcp(hcp);
    setNewHcp(hcp);
    setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">HCP Management</h2>
          <p className="text-slate-500">Managing global Healthcare Professional records and clinical access</p>
        </div>
        <button 
          onClick={() => {
            setEditingHcp(null);
            setNewHcp({ name: '', specialization: 'Cardiology', hospital: '', city: '', phone: '', email: '' });
            setIsAddModalOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-100"
        >
          <Plus className="w-5 h-5" />
          Enroll New HCP
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm relative min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          </div>
        )}

        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by name, specialization, or hospital..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => loadHcps(true)}
              className="p-2.5 text-slate-500 hover:bg-slate-50 rounded-xl transition-all border border-slate-200"
            >
               <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">HCP Name / Specialization</th>
                <th className="px-6 py-4">Hospital Affiliation</th>
                <th className="px-6 py-4">City</th>
                <th className="px-6 py-4">Contact Gateway</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!loading && filteredHcps.map((hcp) => (
                <tr key={hcp.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{hcp.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{hcp.specialization}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Building className="w-4 h-4 text-slate-400" />
                      <span>{hcp.hospital}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>{hcp.city}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <p className="text-xs font-bold text-slate-700 flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400" /> {hcp.phone}</p>
                      <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-400" /> {hcp.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleEditClick(hcp)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all font-bold text-xs"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteHcp(hcp.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all font-bold text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filteredHcps.length === 0 && (
            <div className="p-20 text-center text-slate-400">
              <UserPlus className="w-12 h-12 mx-auto mb-4 opacity-10" />
              <p className="text-lg font-bold">No Healthcare Professionals found</p>
              <p className="text-sm">Try broadening your search criteria.</p>
            </div>
          )}
        </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
              <div>
                <h3 className="text-xl font-black text-slate-900">{editingHcp ? 'Edit HCP Record' : 'Enroll HCP'}</h3>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">HCP Relationship Management</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="p-3 hover:bg-white rounded-2xl transition-all border border-slate-100 shadow-sm">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleAddHcp} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">HCP Name (Include Prefix)</label>
                  <input required type="text" value={newHcp.name} onChange={e => setNewHcp({...newHcp, name: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none font-bold text-slate-800" placeholder="Dr. Ramesh Kumar" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialization</label>
                  <select value={newHcp.specialization} onChange={e => setNewHcp({...newHcp, specialization: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none appearance-none">
                    {['Cardiology', 'Diabetology', 'Oncology', 'Neurology', 'Pediatrics', 'Orthopedics', 'General Medicine'].map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hospital Affiliation</label>
                  <input required type="text" value={newHcp.hospital} onChange={e => setNewHcp({...newHcp, hospital: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800" placeholder="Apollo Hospitals" />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">City</label>
                  <input required type="text" value={newHcp.city} onChange={e => setNewHcp({...newHcp, city: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800" placeholder="Mumbai" />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone</label>
                  <input required type="tel" value={newHcp.phone} onChange={e => setNewHcp({...newHcp, phone: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800" placeholder="+91 98765 43210" />
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                  <input required type="email" value={newHcp.email} onChange={e => setNewHcp({...newHcp, email: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800" placeholder="hcp@hospital.com" />
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-4 rounded-2xl text-sm font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading} 
                  className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 shadow-2xl shadow-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                  {editingHcp ? 'Save HCP Record' : 'Enroll HCP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientRecords;
