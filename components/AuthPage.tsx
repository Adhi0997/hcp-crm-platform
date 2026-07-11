
import React, { useState } from 'react';
import { 
  ShieldPlus, 
  Stethoscope, 
  User, 
  Mail, 
  Lock, 
  ArrowRight, 
  Calendar,
  Users,
  AlertCircle
} from 'lucide-react';

interface AuthPageProps {
  onLogin: (
    isLoginMode: boolean, 
    role: 'doctor' | 'patient', 
    name: string, 
    username: string, 
    email: string, 
    password: string,
    age?: number, 
    gender?: string
  ) => Promise<{ success: boolean; message?: string }>;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'doctor' | 'patient'>('patient');
  const [isLoading, setIsLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState<string>('25');
  const [gender, setGender] = useState<string>('Male');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [authError, setAuthError] = useState('');

  const validateEmail = (emailStr: string) => {
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return regex.test(emailStr);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (val && !validateEmail(val)) {
      setEmailError('Please enter a valid business email address');
    } else {
      setEmailError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    
    if (!validateEmail(email)) {
      setEmailError('Invalid email format. Access restricted.');
      return;
    }

    setIsLoading(true);
    
    // Use fullName for both display name and internal username handle
    const name = fullName.trim();
    const usernameHandle = name.toLowerCase().replace(/\s+/g, '_');
    
    const result = await onLogin(isLogin, role, name, usernameHandle, email, password, parseInt(age), gender);
    
    if (!result.success) {
      setAuthError(result.message || "Authentication failed.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-inter">
      <div className="max-w-5xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[750px]">
        
        {/* Left Side: Splash Area */}
        <div className="md:w-5/12 bg-indigo-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="bg-white p-2 rounded-xl">
                <ShieldPlus className="text-indigo-600 w-8 h-8" />
              </div>
              <h1 className="text-3xl font-black tracking-tighter">MedCRM</h1>
            </div>
            
            <h2 className="text-4xl font-extrabold leading-tight mb-6">
              {isLogin ? 'Welcome to MedCRM' : 'Start Your HCP Journey with Us'}
            </h2>
            <p className="text-indigo-100 text-lg leading-relaxed opacity-90">
              Manage Healthcare Professional (HCP) interactions, AI-powered sales insights, and customer relationships in one secure CRM platform.
            </p>
          </div>

          <div className="relative z-10 mt-12">
            <div className="flex -space-x-3 mb-4">
              {[1, 2, 3, 4].map((i) => (
                <img 
                  key={i}
                  src={`https://i.pravatar.cc/100?img=${i + 15}`} 
                  className="w-10 h-10 rounded-full border-2 border-indigo-600 object-cover"
                  alt="User"
                />
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-indigo-600 bg-indigo-500 flex items-center justify-center text-xs font-bold">
                +2k
              </div>
            </div>
            <p className="text-sm font-medium text-indigo-100 italic">
              "MedCRM transformed how I manage HCP relationships." <br/>
              <span className="font-bold not-italic">— CRM Team Lead</span>
            </p>
          </div>
        </div>

        {/* Right Side: Form Area */}
        <div className="md:w-7/12 p-8 md:p-12 bg-white">
          <div className="max-w-md mx-auto h-full flex flex-col justify-center">
            
            <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-10">
              <button 
                onClick={() => { setIsLogin(true); setFullName(''); setEmailError(''); setAuthError(''); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Sign In
              </button>
              <button 
                onClick={() => { setIsLogin(false); setEmailError(''); setAuthError(''); }}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                New Account
              </button>
            </div>

            <div className="mb-8 text-center">
              <h3 className="text-2xl font-black text-slate-900 mb-2">
                {isLogin ? 'CRM Login' : 'Create Profile'}
              </h3>
              <p className="text-slate-500 text-sm font-medium">Select your role and enter credentials</p>
              
              <div className="flex gap-4 mt-6">
                <button 
                  type="button"
                  onClick={() => setRole('patient')}
                  className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                    role === 'patient' 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-lg shadow-indigo-100' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-400'
                  }`}
                >
                  <User className="w-6 h-6" />
                  <span className="text-xs font-bold uppercase tracking-widest">Medical Representative</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setRole('doctor')}
                  className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                    role === 'doctor' 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-lg shadow-indigo-100' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-400'
                  }`}
                >
                  <Stethoscope className="w-6 h-6" />
                  <span className="text-xs font-bold uppercase tracking-widest">CRM Manager</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {authError && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-xs font-bold">{authError}</p>
                </div>
              )}

              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-600 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Full Legal Name" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-bold"
                  required
                />
              </div>

              {!isLogin && role === 'patient' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative group">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input 
                      type="number" 
                      placeholder="Age" 
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold"
                      required
                    />
                  </div>
                  <div className="relative group">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <select 
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold appearance-none"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
              )}
              
              <div className="space-y-1.5">
                <div className="relative group">
                  <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${emailError ? 'text-rose-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} />
                  <input 
                    type="email" 
                    placeholder="Business Email" 
                    value={email}
                    onChange={handleEmailChange}
                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-4 transition-all text-sm font-bold ${emailError ? 'border-rose-300 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200 focus:ring-indigo-500/10 focus:border-indigo-500'}`}
                    required
                  />
                </div>
                {emailError && (
                  <p className="flex items-center gap-1.5 text-[10px] font-bold text-rose-500 px-2 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="w-3 h-3" />
                    {emailError}
                  </p>
                )}
              </div>

              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-600 transition-colors" />
                <input 
                  type="password" 
                  placeholder="Secure Password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-bold"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading || !!emailError || !email}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] mt-4"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Register CRM Profile'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
