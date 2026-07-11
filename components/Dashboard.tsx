import React, { useState, useEffect } from 'react';
import { db } from '../services/database.ts';
import { HCP, Interaction } from '../types';
import { 
  Users, 
  CalendarCheck, 
  Smile, 
  Clock, 
  TrendingUp,
  ChevronRight,
  ShieldCheck,
  Server,
  Sparkles
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const data = [
  { name: 'Mon', interactions: 12 },
  { name: 'Tue', interactions: 18 },
  { name: 'Wed', interactions: 25 },
  { name: 'Thu', interactions: 15 },
  { name: 'Fri', interactions: 30 },
  { name: 'Sat', interactions: 8 },
  { name: 'Sun', interactions: 5 },
];

const StatCard = ({ label, value, icon: Icon, color, trend, description }: any) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm transition-transform hover:-translate-y-1">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{label}</p>
        <h3 className="text-3xl font-black mt-1 text-slate-800">{value}</h3>
      </div>
      <div className={`${color} p-4 rounded-2xl shadow-lg shadow-current/10 text-white`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
    <div className="mt-4 flex items-center gap-1 text-indigo-600 text-[11px] font-black uppercase tracking-tighter">
      <TrendingUp className="w-3.5 h-3.5" />
      <span>{trend}</span>
      <span className="text-slate-400 font-bold ml-1">{description}</span>
    </div>
  </div>
);

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  notify: (msg: string, type?: 'success' | 'info') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setActiveTab, notify }) => {
  const [stats, setStats] = useState({
    hcps: 0,
    interactions: 0,
    positiveSentiment: 0,
    pendingFollowUps: 0
  });
  const [recentHcps, setRecentHcps] = useState<HCP[]>([]);
  const [recentInteractions, setRecentInteractions] = useState<Interaction[]>([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      const [hcps, interactions] = await Promise.all([
        db.getHcps(),
        db.getInteractions()
      ]);

      const positive = interactions.filter(i => i.sentiment === 'Positive').length;
      const followUps = interactions.filter(i => {
        if (!i.followUpDate) return false;
        return new Date(i.followUpDate) >= new Date();
      }).length;

      setStats({
        hcps: hcps.length,
        interactions: interactions.length,
        positiveSentiment: positive,
        pendingFollowUps: followUps
      });

      setRecentHcps(hcps.slice(0, 4));
      setRecentInteractions(interactions.slice(0, 4));
    };

    loadDashboardData();

    const unsubscribeHcps = db.subscribeToHcps((updatedHcps) => {
      setRecentHcps(updatedHcps.slice(0, 4));
      setStats(prev => ({
        ...prev,
        hcps: updatedHcps.length
      }));
    });

    const unsubscribeInteractions = db.subscribeToInteractions((updatedInteractions) => {
      setRecentInteractions(updatedInteractions.slice(0, 4));
      const positive = updatedInteractions.filter(i => i.sentiment === 'Positive').length;
      const followUps = updatedInteractions.filter(i => {
        if (!i.followUpDate) return false;
        return new Date(i.followUpDate) >= new Date();
      }).length;

      setStats(prev => ({
        ...prev,
        interactions: updatedInteractions.length,
        positiveSentiment: positive,
        pendingFollowUps: followUps
      }));
    });

    return () => {
      unsubscribeHcps();
      unsubscribeInteractions();
    };
  }, []);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[11px] font-black uppercase tracking-widest rounded-lg border border-indigo-100 mb-3 inline-block">HCP CRM Intelligence</span>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">CRM Command Center</h2>
          <p className="text-slate-500 font-medium mt-3">Comprehensive medical representative field log and sales relationship intelligence dashboard.</p>
        </div>
        <div className="flex gap-4 p-4 bg-slate-900 rounded-[2rem] text-white shadow-xl">
           <div className="flex items-center gap-3 pr-4 border-r border-white/10">
              <div className="p-2 bg-green-500/20 text-green-400 rounded-xl">
                 <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                 <p className="text-[10px] font-black uppercase tracking-tighter text-slate-400">Security</p>
                 <p className="text-xs font-bold">POSTGRESQL AES-256</p>
              </div>
           </div>
           <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl">
                 <Server className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                 <p className="text-[10px] font-black uppercase tracking-tighter text-slate-400">AI Engine</p>
                 <p className="text-xs font-bold">LANGGRAPH ACTIVE</p>
              </div>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Registered HCPs" value={stats.hcps.toString()} icon={Users} color="bg-indigo-600" trend="+15%" description="MoM Growth" />
        <StatCard label="CRM Interactions Logged" value={stats.interactions.toString()} icon={CalendarCheck} color="bg-emerald-500" trend="+24%" description="Call volume" />
        <StatCard label="Positive Sentiment" value={stats.positiveSentiment.toString()} icon={Smile} color="bg-rose-500" trend="85%" description="Satisfaction" />
        <StatCard label="Pending Follow-ups" value={stats.pendingFollowUps.toString()} icon={Clock} color="bg-amber-500" trend="98%" description="On-time delivery" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] text-indigo-600 pointer-events-none">
             <Sparkles className="w-64 h-64" />
          </div>
          <div className="flex items-center justify-between mb-10">
             <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Interaction Metrics</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Daily representative field metrics</p>
             </div>
             <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-black uppercase border border-slate-100">Weekly View</span>
             </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorInteractions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} />
                <Tooltip 
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 700}}
                />
                <Area type="monotone" dataKey="interactions" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorInteractions)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">HCP Registry</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Live contact database</p>
            </div>
            <button 
              onClick={() => setActiveTab('patients')}
              className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600 hover:bg-indigo-50 transition-all border border-slate-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-6">
            {recentHcps.map((hcp, i) => (
              <div 
                key={i} 
                onClick={() => {
                  setActiveTab('patients');
                  notify(`Viewing HCP profile: ${hcp.name}`);
                }}
                className="flex items-center justify-between p-4 rounded-3xl border border-transparent hover:border-slate-100 hover:bg-slate-50 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-50 flex items-center justify-center text-indigo-700 font-black shadow-sm group-hover:scale-110 transition-transform">
                    {hcp.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{hcp.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{hcp.specialization} • {hcp.hospital}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] px-2.5 py-1.5 rounded-xl font-black uppercase tracking-tight border bg-green-50 text-green-600 border-green-100">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={() => setActiveTab('patients')}
            className="w-full mt-10 py-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-500 transition-all font-bold"
          >
             Browse Global HCP Board
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
