
import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Save, 
  Camera, 
  ShieldCheck, 
  Stethoscope, 
  Calendar,
  AlertCircle,
  Ruler,
  Weight,
  Activity
} from 'lucide-react';
import { db } from '../services/database';
import { Patient, Doctor } from '../types';

interface ProfilePageProps {
  userSession: { role: string; name: string; username: string; id?: string };
  onUpdate: (newName: string, newUsername?: string) => void;
  notify: (msg: string, type?: 'success' | 'info') => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ userSession, onUpdate, notify }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [originalId, setOriginalId] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (userSession.role === 'doctor') {
        const doctors = await db.getDoctors();
        const doc = doctors.find(d => d.name === userSession.name || d.uid === userSession.id);
        
        if (doc) {
          setFormData(doc);
          setOriginalId(doc.id);
        } else {
          const newDoc: Doctor = {
            id: `DOC-NEW-${Date.now()}`,
            name: userSession.name,
            specialty: 'Medical Professional',
            availability: 'Mon-Fri',
            image: ''
          };
          setFormData(newDoc);
          setOriginalId(newDoc.id);
        }
      } else {
        const patients = await db.getPatients();
        const pat = patients.find(p => p.name === userSession.name || p.uid === userSession.id);
        
        if (pat) {
          setFormData(pat);
          setOriginalId(pat.id);
        } else {
          const newPat: Patient = {
            id: `PAT-NEW-${Date.now()}`,
            username: userSession.username,
            name: userSession.name,
            age: 25,
            gender: 'Male',
            bloodGroup: 'O+',
            contact: '',
            email: '',
            lastVisit: new Date().toISOString().split('T')[0],
            status: 'Outpatient',
            dob: '1998-01-01',
            height: '175',
            weight: '70'
          };
          setFormData(newPat);
          setOriginalId(newPat.id);
        }
      }
    };
    loadProfile();
  }, [userSession]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (userSession.role === 'doctor') {
        await db.saveDoctor(formData);
      } else {
        await db.savePatient(formData);
      }

      onUpdate(formData.name, formData.name.toLowerCase().replace(/\s+/g, '_'));
      notify("Profile updated successfully!", "success");
    } catch (error) {
      console.error("Save error:", error);
      notify("Failed to update profile", "info");
    } finally {
      setIsSaving(false);
    }
  };

  if (!formData.name) return <div className="p-8 text-center text-slate-400">Loading secure profile...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Profile Sidebar Card */}
        <div className="w-full lg:w-1/3 space-y-6">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm text-center">
            <div className="relative inline-block mb-6">
              <div className="w-32 h-32 rounded-[2rem] bg-indigo-50 overflow-hidden ring-4 ring-white shadow-xl flex items-center justify-center">
                {formData.image && !imgError ? (
                  <img 
                    src={formData.image} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <User className="w-16 h-16 text-indigo-400" />
                )}
              </div>
              <button className="absolute -bottom-2 -right-2 bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg hover:scale-110 transition-transform">
                <Camera className="w-5 h-5" />
              </button>
            </div>
            
            <h3 className="text-xl font-black text-slate-800 tracking-tight">{formData.name}</h3>
            <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest mt-3">
              {userSession.role === 'doctor' ? 'CRM Manager' : 'Medical Representative'}
            </p>
            
            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center gap-8">
              <div className="text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Status</p>
                <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  ACTIVE
                </span>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Role</p>
                <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-bold capitalize">
                  {userSession.role === 'doctor' ? 'CRM Manager' : 'Medical Representative'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <ShieldCheck className="w-32 h-32" />
            </div>
            <h4 className="font-bold mb-4 flex items-center gap-2 text-lg">
              <AlertCircle className="w-5 h-5 text-indigo-400" />
              Identity Security
            </h4>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              Your field and customer relationship data is protected by enterprise-grade encryption. Ensure your credentials are kept private.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
                <span className="text-slate-500 font-bold uppercase">Last Audit</span>
                <span className="text-indigo-300 font-medium">10m ago</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-bold uppercase">Encryption</span>
                <span className="text-green-400 font-medium">AES-256</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Edit Form */}
        <div className="flex-1 w-full">
          <form onSubmit={handleSave} className="bg-white rounded-[2.5rem] border border-slate-200 p-8 md:p-10 shadow-sm space-y-10">
            <div className="flex items-center justify-between border-b border-slate-100 pb-8">
              <div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Profile Intelligence</h2>
                <p className="text-slate-500 font-medium mt-1">Update your CRM and professional identifiers</p>
              </div>
              <div className="bg-indigo-50 p-3 rounded-2xl">
                <User className="w-8 h-8 text-indigo-600" />
              </div>
            </div>

            <div className="space-y-10">
              {/* Core Identity */}
              <section>
                <h4 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Account Identification
                </h4>
                <div className="space-y-2 max-w-lg">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Representative Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-600 transition-colors" />
                    <input 
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-800"
                    />
                  </div>
                </div>
              </section>

              {/* Contact Information */}
              <section>
                <h4 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Communication Nodes
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-600 transition-colors" />
                      <input 
                        name="email"
                        type="email"
                        value={formData.email || ''}
                        onChange={handleChange}
                        placeholder="representative@medcrm.com"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Phone Line</label>
                    <div className="relative group">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-600 transition-colors" />
                      <input 
                        name="contact"
                        value={formData.contact || ''}
                        onChange={handleChange}
                        placeholder="+1 555-0000"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Physical Parameters (Patient Only) */}
              {userSession.role === 'patient' && (
                <section>
                  <h4 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Representative Field Metrics
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Onboarding Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input 
                          name="dob"
                          type="date"
                          value={formData.dob || ''}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Zone ID</label>
                      <div className="relative">
                        <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input 
                          name="height"
                          type="number"
                          value={formData.height || ''}
                          onChange={handleChange}
                          placeholder="101"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Field Team Code</label>
                      <div className="relative">
                        <Weight className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input 
                          name="weight"
                          type="number"
                          value={formData.weight || ''}
                          onChange={handleChange}
                          placeholder="12"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Territory Segment</label>
                      <div className="relative">
                        <AlertCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <select 
                          name="bloodGroup"
                          value={formData.bloodGroup || 'O+'}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-800 appearance-none"
                        >
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {userSession.role === 'doctor' && (
                <section>
                  <h4 className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4" /> Professional Focus
                  </h4>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Medical Specialty</label>
                    <div className="relative group">
                      <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-600 transition-colors" />
                      <input 
                        name="specialty"
                        value={formData.specialty || ''}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-800"
                      />
                    </div>
                  </div>
                </section>
              )}
            </div>

            <div className="pt-10 flex flex-col sm:flex-row justify-end gap-4 border-t border-slate-50">
              <button 
                type="button" 
                onClick={() => notify("Action cancelled", "info")}
                className="px-8 py-4 rounded-2xl text-sm font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
              >
                Reset Changes
              </button>
              <button 
                type="submit"
                disabled={isSaving}
                className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 shadow-2xl shadow-slate-200 transition-all flex items-center justify-center gap-3 disabled:opacity-70 group"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Synchronize Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
