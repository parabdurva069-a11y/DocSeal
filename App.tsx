
import React, { useState, useEffect } from 'react';
import { 
  FileSignature, 
  LayoutDashboard, 
  FileText, 
  Settings, 
  LogOut, 
  User as UserIcon,
  ShieldCheck,
  Bell,
  Menu,
  X,
  Upload
} from 'lucide-react';
import { User, Document } from './types';
import { api } from './services/mockApi';
import Dashboard from './components/Dashboard';
import DocumentEditor from './components/DocumentEditor';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'DOCS' | 'SETTINGS'>('DASHBOARD');
  const [viewingDoc, setViewingDoc] = useState<Document | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoginView, setIsLoginView] = useState(true);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Authentication Logic
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLoginView) {
        const { user: loggedInUser } = await api.login(authForm.email);
        setUser(loggedInUser);
      } else {
        const newUser = await api.register({ ...authForm });
        setUser(newUser);
      }
    } catch (err) {
      alert("Auth failed. Use any email to login if you registered it.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !user) return;
    const file = e.target.files[0];
    await api.uploadDocument(user.id, file);
    setShowUploadModal(false);
    // Trigger refresh in dashboard if active
    setActiveTab('DASHBOARD');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
          <div className="p-8 text-center bg-indigo-600 text-white">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
              <FileSignature size={32} />
            </div>
            <h1 className="text-2xl font-bold">DocSeal</h1>
            <p className="text-indigo-100 text-sm">Secure Enterprise Digital Signatures</p>
          </div>
          
          <form onSubmit={handleAuth} className="p-8 space-y-4">
            {!isLoginView && (
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  value={authForm.name}
                  onChange={e => setAuthForm({...authForm, name: e.target.value})}
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
              <input 
                type="email" 
                required
                placeholder="you@company.com"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                value={authForm.email}
                onChange={e => setAuthForm({...authForm, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                value={authForm.password}
                onChange={e => setAuthForm({...authForm, password: e.target.value})}
              />
            </div>
            <button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200">
              {isLoginView ? 'Sign In' : 'Create Account'}
            </button>
            <p className="text-center text-sm text-slate-500">
              {isLoginView ? "Don't have an account?" : "Already have an account?"}
              <button 
                type="button" 
                onClick={() => setIsLoginView(!isLoginView)}
                className="ml-2 text-indigo-600 font-bold hover:underline"
              >
                {isLoginView ? 'Sign Up' : 'Log In'}
              </button>
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col`}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <FileSignature size={24} />
            </div>
            {isSidebarOpen && <span className="font-bold text-xl text-indigo-900 tracking-tight">DocSeal</span>}
          </div>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-100 rounded text-slate-400 md:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { id: 'DASHBOARD', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'DOCS', icon: FileText, label: 'Documents' },
            { id: 'SETTINGS', icon: Settings, label: 'Settings' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as any); setViewingDoc(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                activeTab === item.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
              }`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-4">
          <div className={`bg-indigo-50 p-4 rounded-xl ${!isSidebarOpen && 'hidden'}`}>
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm mb-1">
              <ShieldCheck size={16} />
              Enterprise Plan
            </div>
            <p className="text-[10px] text-indigo-600/70 font-medium">Your signatures are legal-binding and cryptographically secure.</p>
          </div>
          <button 
            onClick={() => setUser(null)}
            className="w-full flex items-center gap-3 px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all font-medium"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400">
              <Menu size={20} />
            </button>
            <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
            <p className="text-sm font-medium text-slate-500">
              {activeTab.charAt(0) + activeTab.slice(1).toLowerCase()}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                <Bell size={20} />
              </button>
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </div>
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800">{user.name}</p>
                <p className="text-xs text-slate-400">Personal Account</p>
              </div>
              <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-bold">
                {user.name.split(' ').map(n => n[0]).join('')}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-8 no-scrollbar bg-slate-50/50">
          {viewingDoc ? (
            <DocumentEditor 
              document={viewingDoc} 
              user={user} 
              onBack={() => setViewingDoc(null)}
              onRefresh={() => setViewingDoc(null)} 
            />
          ) : activeTab === 'DASHBOARD' || activeTab === 'DOCS' ? (
            <Dashboard 
              user={user} 
              onOpenDoc={setViewingDoc} 
              onUpload={() => setShowUploadModal(true)} 
            />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400 font-medium">
              Settings and Profile management coming soon...
            </div>
          )}
        </div>
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">Upload Document</h3>
              <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            <div className="p-8">
              <label 
                htmlFor="doc-upload"
                className="w-full h-64 border-2 border-dashed border-indigo-200 rounded-2xl bg-indigo-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-indigo-50 transition-all group"
              >
                <div className="p-4 bg-white rounded-2xl shadow-sm text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                  <Upload size={32} />
                </div>
                <p className="font-bold text-indigo-900">Click to upload or drag & drop</p>
                <p className="text-xs text-indigo-500 mt-2 uppercase tracking-widest font-bold">PDF files only (Max 10MB)</p>
                <input 
                  id="doc-upload"
                  type="file" 
                  accept=".pdf" 
                  className="hidden" 
                  onChange={handleFileUpload}
                />
              </label>
              
              <div className="mt-8 flex gap-3">
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100">
                  Select File
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
