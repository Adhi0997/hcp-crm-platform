import * as React from 'react';
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import Dashboard from './components/Dashboard.tsx';
import PatientRecords from './components/PatientRecords.tsx';
import AIConsultant from './components/AIConsultant.tsx';
import Appointments from './components/Appointments.tsx';
import InteractionHistory from './components/InteractionHistory.tsx';
import InventoryManagement from './components/InventoryManagement.tsx';
import ProfilePage from './components/ProfilePage.tsx';
import AuthPage from './components/AuthPage.tsx';
import { 
  Bell, 
  Search, 
  UserCircle,
  ShieldPlus,
  Database,
  CheckCircle2,
  Info
} from 'lucide-react';

interface UserSession {
  role: 'doctor' | 'patient' | 'admin';
  name: string;
  username: string;
}

interface Toast {
  message: string;
  type: 'success' | 'info';
}

const Header = ({ activeTab, user, onProfileClick }: { activeTab: string, user: UserSession | null, onProfileClick: () => void }) => {
  const getTitle = () => {
    switch(activeTab) {
      case 'dashboard': return 'CRM Command Center';
      case 'patients': return 'HCP Management';
      case 'appointments': return 'Log Field Interaction';
      case 'history': return 'Interaction History';
      case 'inventory': return 'Shared Materials';
      case 'ai-assistant': return 'AI CRM Assistant';
      case 'profile': return 'Account Settings';
      default: return activeTab.replace('-', ' ');
    }
  };

  return (
    <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-10 px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-extrabold text-slate-800 capitalize tracking-tight">{getTitle()}</h2>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search CRM logs..." 
            className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 w-64 transition-all"
          />
        </div>

        <button className="relative p-2.5 text-slate-500 hover:bg-slate-50 rounded-2xl transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="flex items-center gap-3 pl-6 border-l border-slate-100">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Account</p>
            <p className="text-sm font-black text-slate-800 leading-none">{user?.username || user?.name || 'Guest'}</p>
          </div>
          <button 
            onClick={onProfileClick}
            className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center text-white border border-indigo-700 shadow-xl shadow-indigo-100 transition-transform hover:scale-105 cursor-pointer"
          >
            <UserCircle className="w-7 h-7" />
          </button>
        </div>
      </div>
    </header>
  );
};

const ConnectionScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        return p + Math.random() * 15;
      });
    }, 150);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-8 text-white font-inter overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col items-center max-w-md w-full text-center">
        <div className="bg-indigo-600 p-4 rounded-3xl mb-8 shadow-2xl shadow-indigo-500/20 animate-pulse">
          <ShieldPlus className="w-12 h-12 text-white" />
        </div>
        
        <h1 className="text-3xl font-black tracking-tight mb-2">MedCRM Engine</h1>
        <p className="text-slate-400 font-medium mb-12">Synchronizing CRM databases with PostgreSQL cloud...</p>
        
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-4">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300 ease-out shadow-[0_0_15px_rgba(99,102,241,0.5)]" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <div className="flex justify-between w-full text-[10px] font-black uppercase tracking-widest text-slate-500">
          <span className="flex items-center gap-2">
            <Database className="w-3 h-3 text-indigo-500" />
            PostgreSQL Connection
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="absolute bottom-8 text-[10px] text-slate-600 font-medium tracking-[0.2em] uppercase">
        MedCRM System v1.0.0 • Secured by AES-256
      </div>
    </div>
  );
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: any;
}

class ErrorBoundary extends React.Component<any, any> {
  props: any;
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center border border-rose-100">
            <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Info className="w-8 h-8 text-rose-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-800 mb-4">System Interruption</h1>
            <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">
              An unexpected error occurred in the CRM intelligence loop. Our systems have logged this event for review.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all"
            >
              Restart Application
            </button>
            <div className="mt-6 p-4 bg-slate-50 rounded-xl text-left overflow-auto max-h-40">
              <pre className="text-[10px] text-slate-400 font-mono">
                {this.state.error?.message || String(this.state.error)}
              </pre>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const App: React.FC = () => {
  const [isConnecting, setIsConnecting] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState<Toast | null>(null);
  const [prefilledForm, setPrefilledForm] = useState<any>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('medcore_token');
      const savedUser = localStorage.getItem('medcore_user');
      
      if (token && savedUser) {
        const user = JSON.parse(savedUser);
        setUserSession(user);
        setIsAuthenticated(true);
        setActiveTab('dashboard');
      }
      setIsConnecting(false);
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
  };

  const handleLogin = async (
    isLoginMode: boolean, 
    role: 'doctor' | 'patient', 
    name: string, 
    username: string, 
    email: string, 
    password: string,
    age?: number, 
    gender?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
      const body = isLoginMode 
        ? { email, password } 
        : { email, password, name, username, role, age, gender };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, message: data.error || "Authentication failed." };
      }

      localStorage.setItem('medcore_token', data.token);
      localStorage.setItem('medcore_user', JSON.stringify(data.user));
      
      setUserSession(data.user);
      setIsAuthenticated(true);
      setActiveTab('dashboard');
      
      return { success: true };
    } catch (error: any) {
      console.error("Auth error:", error);
      return { success: false, message: error.message || "Authentication failed." };
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('medcore_token');
    localStorage.removeItem('medcore_user');
    setIsAuthenticated(false);
    setUserSession(null);
    setActiveTab('dashboard');
    showToast("Logged out successfully");
  };

  const handleUpdateProfile = (newName: string, newUsername?: string) => {
    if (userSession) {
      setUserSession({ 
        ...userSession, 
        name: newName, 
        username: newUsername || userSession.username 
      });
    }
  };

  const handlePreFill = (formFields: any) => {
    setPrefilledForm(formFields);
    setActiveTab('appointments');
    showToast("Form details pre-filled from AI agent!", "success");
  };

  const handleEditInteractionHistory = (interaction: any) => {
    setPrefilledForm(interaction);
    setActiveTab('appointments');
    showToast("Loading interaction log to edit...", "info");
  };

  if (isConnecting) {
    return <ConnectionScreen onComplete={() => setIsConnecting(false)} />;
  }

  if (!isAuthenticated) {
    return <AuthPage onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} notify={showToast} />;
      case 'patients':
        return <PatientRecords notify={showToast} />;
      case 'appointments':
        return <Appointments notify={showToast} prefilledForm={prefilledForm} />;
      case 'history':
        return <InteractionHistory notify={showToast} onEdit={handleEditInteractionHistory} />;
      case 'inventory':
        return <InventoryManagement notify={showToast} />;
      case 'ai-assistant':
        return <AIConsultant onPreFillInteraction={handlePreFill} />;
      case 'profile':
        return <ProfilePage userSession={userSession!} onUpdate={handleUpdateProfile} notify={showToast} />;
      default:
        return <Dashboard setActiveTab={setActiveTab} notify={showToast} />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 font-inter">
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onLogout={handleLogout} 
          userRole={userSession?.role} 
        />
        
        <main className="flex-1 overflow-x-hidden pb-12">
          <Header activeTab={activeTab} user={userSession} onProfileClick={() => setActiveTab('profile')} />
          
          <div className="p-8 max-w-[1600px] mx-auto">
            {renderContent()}
          </div>
        </main>

        {/* Global Toast System */}
        {toast && (
          <div className="fixed bottom-8 right-8 z-[200] animate-in slide-in-from-right-10 fade-in duration-300">
            <div className={`flex items-center gap-3 px-6 py-4 rounded-[1.5rem] shadow-2xl border ${
              toast.type === 'success' 
                ? 'bg-slate-900 text-white border-slate-800' 
                : 'bg-white text-slate-900 border-slate-100'
            }`}>
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              ) : (
                <Info className="w-5 h-5 text-indigo-600" />
              )}
              <p className="text-sm font-bold">{toast.message}</p>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default App;
