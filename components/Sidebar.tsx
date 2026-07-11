import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Bot, 
  Database,
  ChevronRight,
  LogOut,
  User,
  Package,
  History,
  ShieldPlus
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  userRole?: 'doctor' | 'patient' | 'admin';
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout, userRole }) => {
  // Navigation mapping for CRM Module
  const allPortalItems = [
    { id: 'dashboard', label: 'CRM Command Center', icon: LayoutDashboard, roles: ['doctor', 'admin'] },
    { id: 'patients', label: 'HCP Registry', icon: Users, roles: ['doctor', 'admin'] },
    { id: 'appointments', label: 'Log Interaction', icon: Calendar, roles: ['doctor', 'admin'] },
    { id: 'history', label: 'Interaction History', icon: History, roles: ['doctor', 'admin'] },
    { id: 'inventory', label: 'Shared Materials', icon: Package, roles: ['doctor', 'admin'] },
    { id: 'ai-assistant', label: 'AI CRM Assistant', icon: Bot, roles: ['doctor', 'admin'] },
    { id: 'profile', label: 'Profile Settings', icon: User, roles: ['doctor', 'admin'] },
  ];

  // If user role is 'patient', we default to seeing the main panel items too or can customize
  const portalItems = allPortalItems.filter(item => !userRole || item.roles.includes(userRole) || userRole === 'patient');

  return (
    <div className="w-72 bg-white border-r border-slate-100 h-screen sticky top-0 flex flex-col z-20 transition-all duration-300">
      <div className="p-8 flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 animate-float">
          <ShieldPlus className="text-white w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tighter">MedCRM<span className="text-indigo-600">.</span></h1>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-8 overflow-y-auto">
        <div>
          <p className="px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-4">HCP Portal CRM</p>
          <div className="space-y-1.5">
            {portalItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`group w-full flex items-center justify-between px-6 py-3.5 rounded-2xl transition-all duration-300 ${
                    isActive 
                      ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'group-hover:scale-110 transition-transform'}`} />
                    <span className="text-[14px] font-semibold">{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="p-6 mt-auto border-t border-slate-50">
        <div className="p-4 bg-indigo-50/50 rounded-2xl flex items-center justify-between mb-4 border border-indigo-100/50">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">PostgreSQL Cloud Live</span>
          </div>
          <Database className="w-3.5 h-3.5 text-indigo-400" />
        </div>
        
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-6 py-4 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all duration-300 group font-bold text-sm"
        >
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Secure Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
