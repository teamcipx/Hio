
import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Wallet, 
  Users, 
  Settings, 
  Trophy, 
  Bell, 
  Search, 
  TrendingUp, 
  Zap,
  MessageCircle,
  X,
  Send,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  ChevronRight,
  LogOut,
  Mail,
  Lock,
  User as UserIcon,
  Copy,
  Check,
  Gift,
  Shield,
  Smartphone,
  History,
  AlertCircle,
  ShieldCheck,
  PlusCircle,
  ThumbsUp,
  MessageSquare,
  Share2,
  Instagram,
  Youtube,
  Facebook,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  FileText,
  AlertTriangle,
  UserPlus,
  PlayCircle,
  Hash,
  Info
} from 'lucide-react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
} from 'firebase/auth';
import { auth } from './lib/firebase';
import { NAV_ITEMS, INITIAL_USER_STATE, ADMIN_EMAIL, CURRENCY_SYMBOL, INITIAL_SOCIAL_TASKS, IMG_HOST_KEY } from './constants';
import { Task, User, TaskSubmission } from './types';
import { getEarningAdvice, chatWithCoach } from './services/geminiService';

// --- Icons Mapping Helper ---
const IconMap: Record<string, any> = {
  LayoutDashboard, ClipboardList, Wallet, Trophy, Users, Settings, ShieldCheck
};

const TaskIconMap: Record<string, any> = {
  ThumbsUp, MessageSquare, Share2, Instagram, Youtube, Facebook, ExternalLink, UserPlus, PlayCircle
};

// --- API Helper for Image Hosting ---
// Optimized for maximum compatibility to avoid "Failed to fetch" errors
const uploadToImgBB = async (file: File): Promise<string> => {
  try {
    // Convert file to base64
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Strip the data:image/xxx;base64, prefix
        resolve(result.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });

    // Use URLSearchParams instead of FormData for better CORS handling in some environments
    const body = new URLSearchParams();
    body.append('image', base64Data);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMG_HOST_KEY}`, {
      method: 'POST',
      body: body,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Upload failed');
    }

    const result = await response.json();
    if (result.success) {
      return result.data.url;
    }
    throw new Error('Upload unsuccessful');
  } catch (error) {
    console.error('ImgBB Upload Error:', error);
    // Provide a clearer message for the user if it's likely a network/CORS issue
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      alert("Network Error: Please check your internet connection or disable any ad-blockers that might be blocking the image host.");
    }
    throw error;
  }
};

// --- Sub-components ---

const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-600/40 mb-4 animate-float">
            <Zap className="text-white w-10 h-10 fill-white" />
          </div>
          <h1 className="text-3xl font-black text-white">EarnFlow<span className="text-indigo-500">Pro</span></h1>
          <p className="text-slate-400 mt-2 text-center text-sm">Official Earning Hub (BDT Edition)</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-2xl border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl">
          <div className="flex bg-slate-800/50 p-1.5 rounded-2xl mb-8">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Login
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Full Name" 
                  required 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" 
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="email" 
                placeholder="Email Address" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" 
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="password" 
                placeholder="Password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" 
              />
            </div>

            {error && <p className="text-rose-500 text-xs font-bold text-center bg-rose-500/10 py-2 rounded-lg">{error}</p>}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98]"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const Sidebar: React.FC<{ activeTab: string, onSetTab: (tab: string) => void, onLogout: () => void, isAdmin: boolean }> = ({ activeTab, onSetTab, onLogout, isAdmin }) => (
  <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 hidden lg:flex flex-col z-30">
    <div className="p-6 flex items-center gap-3">
      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
        <Zap className="text-white w-6 h-6 fill-white" />
      </div>
      <h1 className="text-xl font-bold tracking-tight text-white">EarnFlow<span className="text-indigo-500">Pro</span></h1>
    </div>
    
    <nav className="flex-1 px-4 mt-4 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map((item) => {
        const Icon = IconMap[item.icon];
        const isActive = activeTab === item.path;
        return (
          <button
            key={item.path}
            onClick={() => onSetTab(item.path)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              isActive 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'group-hover:text-white transition-colors'}`} />
            <span className="font-medium">{item.label}</span>
          </button>
        );
      })}
      
      {isAdmin && (
        <button
          onClick={() => onSetTab('/admin')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mt-4 transition-all duration-200 group ${
            activeTab === '/admin' 
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20' 
              : 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-400'
          }`}
        >
          <ShieldCheck className={`w-5 h-5 ${activeTab === '/admin' ? 'text-white' : 'text-rose-400'}`} />
          <span className="font-bold">Admin Panel</span>
        </button>
      )}
    </nav>

    <div className="p-4 mt-auto space-y-2">
      <button 
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 rounded-xl transition-all"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-medium">Sign Out</span>
      </button>
    </div>
  </aside>
);

const AdminView: React.FC<{ 
  submissions: TaskSubmission[], 
  onApprove: (id: string) => void,
  onReject: (id: string) => void
}> = ({ submissions, onApprove, onReject }) => {
  const pendingSubmissions = submissions.filter(s => s.status === 'Pending');

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="flex justify-between items-center">
         <div>
           <h2 className="text-3xl font-black text-white flex items-center gap-3">
             <ShieldCheck className="w-8 h-8 text-rose-500" /> System Admin
           </h2>
           <p className="text-slate-400">Manage user work submissions and payouts.</p>
         </div>
       </div>

       <div className="bg-slate-800/50 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-700 bg-slate-900/50 flex justify-between items-center">
            <h4 className="font-bold text-white flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-indigo-400" /> 
              Verification Queue
            </h4>
            <span className="text-xs bg-amber-500/20 text-amber-500 px-3 py-1 rounded-full font-bold uppercase tracking-widest">Awaiting Review</span>
          </div>
          <div className="p-6 space-y-4">
             {pendingSubmissions.length === 0 ? (
                <div className="text-center py-16">
                   <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                     <CheckCircle2 className="w-8 h-8 text-slate-600" />
                   </div>
                   <p className="text-slate-500 text-sm font-medium">No pending submissions found.</p>
                </div>
             ) : (
               pendingSubmissions.map(sub => (
                 <div key={sub.id} className="flex flex-col p-6 bg-slate-900/80 rounded-2xl border border-slate-700 gap-6 animate-in slide-in-from-right-4">
                   <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                     <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                           <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white mb-1">Task: {sub.taskTitle}</p>
                          <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold uppercase">
                            <span>User: {sub.userName}</span>
                            <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                            <span className="flex items-center gap-1"><Hash className="w-3 h-3" /> {sub.id}</span>
                          </div>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <button 
                          onClick={() => onReject(sub.id)}
                          className="px-5 py-2.5 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-black border border-rose-500/20 hover:bg-rose-500/20 transition-all"
                        >
                          Reject
                        </button>
                        <button 
                          onClick={() => onApprove(sub.id)}
                          className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 transition-all"
                        >
                          Approve & Pay {CURRENCY_SYMBOL}{sub.reward}
                        </button>
                     </div>
                   </div>
                   
                   <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                      <div className="flex items-center gap-2 mb-3 text-xs font-bold text-slate-400 uppercase">
                        <ImageIcon className="w-4 h-4" /> Proof Screenshot
                      </div>
                      <div className="w-full bg-slate-900 rounded-lg border border-slate-700 overflow-hidden relative min-h-[200px] flex items-center justify-center">
                         <img src={sub.proofUrl} alt="Proof" className="max-w-full max-h-[500px] object-contain shadow-2xl" />
                      </div>
                   </div>
                 </div>
               ))
             )}
          </div>
       </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: string, trend?: string, icon: React.ReactNode, color: string }> = ({ label, value, trend, icon, color }) => (
  <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-[2.5rem] p-7 hover:border-indigo-500/50 transition-all duration-300 group shadow-md hover:shadow-indigo-500/5">
    <div className="flex justify-between items-start mb-5">
      <div className={`p-4 rounded-[1.5rem] bg-${color}-500/10 text-${color}-500 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
        {icon}
      </div>
      {trend && (
        <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl ${trend.startsWith('+') ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
          {trend}
        </span>
      )}
    </div>
    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] ml-1">{label}</p>
    <h3 className="text-3xl font-black text-white mt-1.5">{value}</h3>
  </div>
);

// --- Dashboard Component ---
const DashboardView: React.FC<{ user: User, submissions: TaskSubmission[], onSetTab: (tab: string) => void }> = ({ user, submissions, onSetTab }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="My Balance" value={`${CURRENCY_SYMBOL}${user.balance.toLocaleString()}`} trend="+0%" icon={<Wallet className="w-6 h-6" />} color="indigo" />
        <StatCard label="Work Points" value={user.points.toLocaleString()} trend="+0" icon={<TrendingUp className="w-6 h-6" />} color="emerald" />
        <StatCard label="Work Submitted" value={submissions.filter(s => s.userId === user.id).length.toString()} icon={<CheckCircle2 className="w-6 h-6" />} color="amber" />
        <StatCard label="Direct Ref" value="0" trend="+0" icon={<Users className="w-6 h-6" />} color="rose" />
     </div>
     
     <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-800/50 rounded-3xl p-8 border border-slate-700 min-h-[300px] shadow-xl">
          <h3 className="text-xl font-bold text-white mb-6">Your Recent Work History</h3>
          <div className="space-y-4">
             {submissions.filter(s => s.userId === user.id).length === 0 ? (
               <div className="text-center py-10 text-slate-600 font-medium">No tasks submitted yet. Start working now!</div>
             ) : (
               submissions.filter(s => s.userId === user.id).slice(-5).reverse().map(s => (
                 <div key={s.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-slate-800 group hover:border-indigo-500/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' : s.status === 'Rejected' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'}`}>
                         <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{s.taskTitle}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight flex items-center gap-2">
                          <span className={`${s.status === 'Approved' ? 'text-emerald-500' : s.status === 'Rejected' ? 'text-rose-500' : 'text-amber-500'}`}>{s.status}</span> 
                          <span>• ID: {s.id}</span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-black ${s.status === 'Approved' ? 'text-emerald-400' : 'text-slate-400'}`}>{CURRENCY_SYMBOL}{s.reward}</p>
                    </div>
                 </div>
               ))
             )}
          </div>
        </div>
        <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700 flex flex-col items-center justify-center text-center group shadow-xl">
          <div className="w-20 h-20 bg-indigo-600/10 rounded-[2rem] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <PlayCircle className="w-10 h-10 text-indigo-500" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2">Available Jobs</h3>
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">Check for new YouTube & Facebook tasks. Earn BDT instantly after verification.</p>
          <button onClick={() => onSetTab('/tasks')} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black shadow-lg shadow-indigo-600/20 transition-all transform hover:-translate-y-1 active:scale-95">Go to Job Board</button>
        </div>
     </div>
  </div>
);

const TaskCard: React.FC<{ 
  task: Task, 
  onComplete: (t: Task) => void,
  onSubmitProof: (task: Task, file: File) => Promise<void>,
  isPending: boolean,
  submissionId?: string
}> = ({ task, onComplete, onSubmitProof, isPending, submissionId }) => {
  const [status, setStatus] = useState<'idle' | 'started' | 'proof_upload' | 'submitting' | 'completed'>('idle');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const Icon = TaskIconMap[task.icon] || ClipboardList;

  const handleAction = async () => {
    if (task.requiresProof) {
      if (status === 'idle') {
        setStatus('started');
        if (task.link) window.open(task.link, '_blank');
        setTimeout(() => setStatus('proof_upload'), 2000);
      } else if (status === 'proof_upload') {
        if (selectedFile) {
          setStatus('submitting');
          try {
            await onSubmitProof(task, selectedFile);
            setStatus('completed');
          } catch (e) {
            console.error(e);
            setStatus('proof_upload');
          }
        } else {
          fileInputRef.current?.click();
        }
      }
    } else {
      if (status === 'idle') {
        setStatus('started');
        setTimeout(() => setStatus('proof_upload'), 3000);
      } else if (status === 'proof_upload') {
        setStatus('completed');
        onComplete(task);
      }
    }
  };

  const currentStatus = isPending ? 'completed' : status;

  return (
    <div className={`bg-slate-800/80 border transition-all duration-300 rounded-[2.5rem] p-6 group flex flex-col h-full relative overflow-hidden shadow-lg ${currentStatus === 'completed' ? 'opacity-80 border-amber-500/30 bg-slate-900/40' : 'border-slate-700 hover:border-indigo-500/50'}`}>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl transition-colors ${currentStatus === 'completed' ? 'bg-amber-500/10 text-amber-500' : 'bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20'}`}>
          <Icon className="w-8 h-8" />
        </div>
        <div className="text-right">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Earn Amount</p>
          <p className="text-xl font-black text-emerald-400">{CURRENCY_SYMBOL}{task.reward}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2 mb-2">
        <h4 className="text-lg font-bold text-white truncate">{task.title}</h4>
        <button onClick={() => setShowDetails(!showDetails)} className="text-slate-500 hover:text-white transition-colors">
          <Info className="w-4 h-4" />
        </button>
      </div>
      
      <p className="text-slate-400 text-sm mb-6 flex-grow leading-relaxed line-clamp-2">{task.description}</p>
      
      {showDetails && (
        <div className="mb-6 p-4 bg-slate-900/80 rounded-2xl border border-slate-700 animate-in slide-in-from-top-2">
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">How to Work?</p>
          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{task.details}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-tighter mb-6">
        <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/50 rounded-lg border border-slate-800"><Clock className="w-3 h-3" /> {task.estimatedTime}</div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/50 rounded-lg border border-slate-800"><Zap className="w-3 h-3" /> {task.difficulty}</div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-900/50 rounded-lg border border-slate-800"><Hash className="w-3 h-3" /> {task.id}</div>
      </div>

      {status === 'proof_upload' && task.requiresProof && !selectedFile && (
        <div className="mb-4 animate-in fade-in zoom-in-95">
           <button 
             onClick={() => fileInputRef.current?.click()}
             className="w-full py-6 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-indigo-500 transition-colors bg-slate-900/50"
           >
              <Upload className="w-6 h-6 text-indigo-500" />
              <span className="text-xs text-slate-400 font-bold uppercase">Pick Up Load (Proof)</span>
           </button>
           <input 
             type="file" 
             ref={fileInputRef} 
             className="hidden" 
             accept="image/*"
             onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
           />
        </div>
      )}

      {selectedFile && status === 'proof_upload' && (
        <div className="mb-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-between animate-in zoom-in-95">
           <div className="flex items-center gap-3 overflow-hidden">
             <ImageIcon className="w-5 h-5 text-indigo-400" />
             <span className="text-xs text-white font-medium truncate">{selectedFile.name}</span>
           </div>
           <button onClick={() => setSelectedFile(null)} className="text-slate-500 hover:text-rose-500 transition-colors"><X className="w-4 h-4" /></button>
        </div>
      )}

      {isPending && (
         <div className="mb-4 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
           <p className="text-[10px] font-black text-amber-500 uppercase flex items-center gap-2">
             <Clock className="w-3 h-3" /> WORK ID: {submissionId}
           </p>
         </div>
      )}

      <button 
        onClick={handleAction}
        disabled={currentStatus === 'completed' || status === 'started' || status === 'submitting'}
        className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
          isPending ? 'bg-amber-600/10 text-amber-500 cursor-default border border-amber-500/20' :
          status === 'idle' ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20' :
          status === 'started' ? 'bg-slate-700 text-slate-400 cursor-not-allowed' :
          status === 'proof_upload' ? (selectedFile ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-slate-700 text-slate-300') :
          'bg-slate-900 text-slate-500 cursor-default'
        }`}
      >
        {isPending ? <><div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div> Under Admin Verify</> :
        status === 'idle' ? (task.link ? <>Visit & Follow <ExternalLink className="w-4 h-4" /></> : <>Start Work <ArrowUpRight className="w-4 h-4" /></>) :
        status === 'started' ? <><div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div> Visiting Link...</> :
        status === 'proof_upload' ? (selectedFile ? <>Submit Now <CheckCircle2 className="w-4 h-4" /> </> : <>Pick Up Load <Upload className="w-4 h-4" /></>) :
        status === 'submitting' ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Hosting Proof...</> :
        <>Work Done <Check className="w-4 h-4" /></>}
      </button>
    </div>
  );
};

const WalletView: React.FC<{ user: User }> = ({ user }) => {
  const [method, setMethod] = useState<'bKash' | 'Nagad' | 'Bank' | 'PayPal'>('bKash');
  const [payoutNumber, setPayoutNumber] = useState(user.phone || '');
  const [amount, setAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleWithdraw = () => {
    if (!amount || parseFloat(amount) < 500) return;
    setWithdrawing(true);
    setTimeout(() => {
      setWithdrawing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="relative z-10">
          <p className="text-indigo-100 font-medium mb-1 uppercase tracking-widest text-xs">Total Available Funds</p>
          <h2 className="text-5xl md:text-6xl font-black text-white">{CURRENCY_SYMBOL}{user.balance.toLocaleString()}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-800/50 border border-slate-700 rounded-[2rem] p-8 shadow-xl">
          <h3 className="text-xl font-bold text-white mb-6">Cash Out (BDT)</h3>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'bKash', color: 'bg-[#e2136e]', label: 'bKash' },
                { id: 'Nagad', color: 'bg-[#f44336]', label: 'Nagad' },
                { id: 'PayPal', color: 'bg-[#003087]', label: 'PayPal' },
                { id: 'Bank', color: 'bg-indigo-600', label: 'Bank' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id as any)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                    method === m.id ? 'border-white bg-slate-700 shadow-inner' : 'border-slate-700 bg-slate-900/50'
                  }`}
                >
                  <div className={`w-8 h-8 ${m.color} rounded-lg mb-2 flex items-center justify-center font-bold text-[10px] text-white shadow-lg`}>
                    {m.id[0]}
                  </div>
                  <span className="text-[10px] font-bold text-white uppercase tracking-tight">{m.label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Amount (BDT)</label>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Min. 500 BDT" 
                  className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors shadow-inner" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">{method} Account</label>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input 
                    type="text" 
                    value={payoutNumber}
                    onChange={(e) => setPayoutNumber(e.target.value)}
                    placeholder="Account Number" 
                    className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors shadow-inner" 
                  />
                </div>
              </div>
            </div>

            {success && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-2">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" />
                <p className="text-xs text-emerald-400 font-medium">Request successful! Admin will verify within 24 hours.</p>
              </div>
            )}

            <button 
              onClick={handleWithdraw}
              disabled={withdrawing || !amount || parseFloat(amount) < 500}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
            >
              {withdrawing ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle2 className="w-6 h-6" />}
              {withdrawing ? 'Submitting...' : 'Send Withdrawal Request'}
            </button>
          </div>
        </div>

        <div className="space-y-8">
           <div className="bg-slate-800/50 border border-slate-700 rounded-[2rem] p-8 shadow-xl">
             <div className="flex items-center justify-between mb-6">
               <h3 className="text-xl font-bold text-white">System Security</h3>
               <Shield className="text-emerald-500 w-6 h-6" />
             </div>
             <div className="space-y-4">
               <div className="flex items-center gap-4">
                 <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                 <p className="text-sm text-slate-400">Monitoring: <span className="text-emerald-500 font-bold uppercase tracking-tight">Active</span></p>
               </div>
               <div className="pt-4 mt-4 border-t border-slate-700/50">
                 <p className="text-xs text-slate-500 leading-relaxed italic">Fake proof or multiple account usage will lead to an immediate ban of your BDT balance.</p>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('/');
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser({
          ...INITIAL_USER_STATE,
          id: fbUser.uid,
          email: fbUser.email || '',
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          referralCode: fbUser.uid.substring(0, 8).toUpperCase(),
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = () => signOut(auth);
  const isAdmin = user?.email === ADMIN_EMAIL;

  const handleCompleteTask = (task: Task) => {
    if (user) {
      setUser({
        ...user,
        balance: user.balance + task.reward,
        points: user.points + (task.reward * 10)
      });
    }
  };

  const handleSubmitProof = async (task: Task, file: File) => {
    if (!user) return;
    
    // 1. Upload to ImgBB
    const imageUrl = await uploadToImgBB(file);
    
    // 2. Create local submission object
    const workId = `WORK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const newSubmission: TaskSubmission = {
      id: workId,
      taskId: task.id,
      taskTitle: task.title,
      userId: user.id,
      userName: user.name,
      status: 'Pending',
      proofUrl: imageUrl,
      timestamp: new Date().toISOString(),
      reward: task.reward
    };
    
    setSubmissions(prev => [...prev, newSubmission]);
  };

  const handleAdminApprove = (id: string) => {
    const sub = submissions.find(s => s.id === id);
    if (!sub) return;
    
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'Approved' } : s));
    
    if (user && sub.userId === user.id) {
       setUser(prev => prev ? { ...prev, balance: prev.balance + sub.reward } : null);
    }
  };

  const handleAdminReject = (id: string) => {
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'Rejected' } : s));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  // Ak kaj duibar dekhabe na (Filter out tasks already submitted or pending)
  const availableTasks = INITIAL_SOCIAL_TASKS.filter(task => {
    return !submissions.some(sub => sub.taskId === task.id && sub.userId === user.id && sub.status !== 'Rejected');
  });

  const renderContent = () => {
    if (activeTab === '/admin' && isAdmin) {
      return (
        <AdminView 
          submissions={submissions} 
          onApprove={handleAdminApprove} 
          onReject={handleAdminReject} 
        />
      );
    }
    
    switch(activeTab) {
      case '/': return <DashboardView user={user} submissions={submissions} onSetTab={setActiveTab} />;
      case '/tasks': return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
             <div>
               <h2 className="text-3xl font-black text-white tracking-tight">Earn Flow Job Board</h2>
               <p className="text-slate-400">Complete tasks correctly. Duplicate work is not allowed.</p>
             </div>
             <div className="flex bg-slate-800 p-1.5 rounded-2xl border border-slate-700 shadow-lg">
                <button className="px-5 py-2 rounded-xl text-xs font-black bg-indigo-600 text-white shadow-xl">New Jobs</button>
             </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {availableTasks.length === 0 ? (
                <div className="col-span-full py-20 text-center bg-slate-900/50 rounded-[3rem] border border-dashed border-slate-800 animate-in zoom-in-95 duration-700">
                  <PlayCircle className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">No new tasks available. Come back later!</p>
                </div>
              ) : (
                availableTasks.map(t => (
                  <TaskCard 
                    key={t.id} 
                    task={t} 
                    onComplete={handleCompleteTask} 
                    onSubmitProof={handleSubmitProof}
                    isPending={false}
                  />
                ))
              )}
           </div>
        </div>
      );
      case '/wallet': return <WalletView user={user} />;
      case '/leaderboard': return (
        <div className="space-y-8 animate-in fade-in duration-500">
          <h2 className="text-3xl font-black text-white">Top Workers Ranking</h2>
          <div className="p-16 bg-slate-800/10 border-2 border-dashed border-slate-800 rounded-[3rem] text-center shadow-inner">
            <Trophy className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm italic">New Rankings Under Calculation...</p>
          </div>
        </div>
      );
      case '/referrals': return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-indigo-600 rounded-[3.5rem] p-12 relative overflow-hidden shadow-2xl">
            <h2 className="text-4xl font-black text-white mb-4">Invite & Earn BDT</h2>
            <p className="text-indigo-100 text-lg mb-8 opacity-80 leading-relaxed">Refer your friends and get a percentage of their task earnings forever!</p>
            <div className="bg-white/10 p-5 rounded-[2.5rem] flex items-center justify-between backdrop-blur-md border border-white/20 shadow-2xl">
              <span className="font-mono text-white text-sm truncate pr-4 opacity-90 tracking-tight">https://earnflow.pro/id/{user.referralCode}</span>
              <button className="bg-white text-indigo-600 px-8 py-3 rounded-2xl font-black text-[10px] uppercase active:scale-95 transition-transform shadow-xl">Copy Link</button>
            </div>
          </div>
        </div>
      );
      case '/settings': return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
          <h2 className="text-3xl font-black text-white">Profile Control</h2>
          <div className="bg-slate-800/50 border border-slate-700 rounded-[2.5rem] p-8 space-y-8 shadow-2xl">
            <div className="flex items-center gap-6">
               <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-[2rem] flex items-center justify-center font-black text-3xl text-white shadow-xl shadow-indigo-600/20">
                  {user.name.charAt(0)}
               </div>
               <div>
                 <h3 className="text-2xl font-black text-white">{user.name}</h3>
                 <p className="text-slate-500 text-sm font-medium">Joined {new Date(user.joinedDate).toLocaleDateString()}</p>
               </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Account Email</label>
                <div className="text-white font-bold p-5 bg-slate-900/50 rounded-2xl border border-slate-700/50">{user.email}</div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Your Referral ID</label>
                <div className="text-indigo-400 font-mono font-bold p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 shadow-inner">#{user.referralCode}</div>
              </div>
            </div>
            <div className="pt-8 border-t border-slate-700/50">
               <button onClick={handleLogout} className="w-full py-4 bg-rose-500/10 text-rose-500 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-rose-500 hover:text-white transition-all shadow-lg active:scale-95 flex items-center justify-center gap-3">
                 <LogOut className="w-5 h-5" /> Logout from Session
               </button>
            </div>
          </div>
        </div>
      );
      default: return <DashboardView user={user} submissions={submissions} onSetTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500 selection:text-white">
      <Sidebar activeTab={activeTab} onSetTab={setActiveTab} onLogout={handleLogout} isAdmin={isAdmin} />
      
      <header className="lg:ml-64 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 fixed top-0 left-0 right-0 z-20 px-6 py-4 shadow-sm">
        <div className="flex justify-between items-center max-w-[1600px] mx-auto">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 lg:hidden bg-indigo-600 rounded-lg flex items-center justify-center">
                <Zap className="text-white w-5 h-5 fill-white" />
             </div>
             <h2 className="text-lg font-bold text-white hidden sm:block tracking-tight">
               {isAdmin ? <span className="text-rose-400 font-black">[ADMIN PANEL] </span> : ''}
               Hello, {user.name}
             </h2>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-xl border border-slate-800 shadow-sm">
              <Zap className="w-4 h-4 text-emerald-500 fill-emerald-500" />
              <span className="font-black text-[10px] uppercase tracking-widest">{user.points} XP</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-600/20 border border-indigo-500">
              <Wallet className="w-4 h-4 text-white" />
              <span className="font-black text-xs uppercase tracking-widest text-white">{CURRENCY_SYMBOL}{user.balance.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="lg:ml-64 pt-28 pb-24 px-6">
        <div className="max-w-[1600px] mx-auto">{renderContent()}</div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-md border-t border-slate-800 px-4 py-3 flex justify-around lg:hidden z-30 shadow-2xl">
        {NAV_ITEMS.slice(0, 4).map(item => (
          <button 
            key={item.path} 
            onClick={() => setActiveTab(item.path)} 
            className={`p-2 flex flex-col items-center gap-1 transition-all ${activeTab === item.path ? 'text-indigo-500 scale-110' : 'text-slate-500'}`}
          >
            {React.createElement(IconMap[item.icon], { className: "w-6 h-6" })}
            <span className="text-[10px] font-black uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
        {isAdmin && (
          <button onClick={() => setActiveTab('/admin')} className={`p-2 flex flex-col items-center gap-1 ${activeTab === '/admin' ? 'text-rose-500 scale-110' : 'text-slate-500'}`}>
            <ShieldCheck className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-tighter">Admin</span>
          </button>
        )}
      </nav>

      <AICoach user={user} currentTasks={INITIAL_SOCIAL_TASKS} />
    </div>
  );
};

const AICoach: React.FC<{ user: User, currentTasks: Task[] }> = ({ user, currentTasks }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'ai' | 'user', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMessages([{ role: 'ai', text: `Work properly to earn BDT. If you need help with YouTube or Facebook tasks, just ask me. I am your EarnFlow Coach!` }]);
  }, [user.name]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    const aiResp = await chatWithCoach(userMsg, { user, tasks: currentTasks });
    setMessages(prev => [...prev, { role: 'ai', text: aiResp }]);
    setLoading(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 lg:bottom-10 right-6 w-16 h-16 bg-indigo-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-600/40 hover:scale-110 transition-transform z-40 border-4 border-slate-950 animate-bounce shadow-indigo-600/50"
      >
        <MessageCircle className="text-white w-8 h-8" />
      </button>

      {isOpen && (
        <div className="fixed bottom-44 lg:bottom-32 right-6 w-[90vw] md:w-[400px] h-[550px] bg-slate-900 border border-slate-700 rounded-[3rem] shadow-[0_0_100px_rgba(79,70,229,0.2)] z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in zoom-in-95 duration-500">
          <div className="p-8 bg-indigo-600 flex justify-between items-center shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-[1.2rem] flex items-center justify-center shadow-xl"><Zap className="text-white w-6 h-6 fill-white" /></div>
              <div>
                <h3 className="text-white font-black text-sm uppercase tracking-widest">Earn Coach AI</h3>
                <p className="text-indigo-200 text-[10px] font-bold">Ready to help 24/7</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="bg-white/10 p-2.5 rounded-2xl text-white hover:bg-white/20 transition-colors"><X className="w-6 h-6" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-900/50 scroll-smooth">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed shadow-xl border ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none border-indigo-500' : 'bg-slate-800 text-slate-200 rounded-bl-none border-slate-700'}`}>{m.text}</div>
              </div>
            ))}
            {loading && <div className="flex justify-start"><div className="bg-slate-800 p-5 rounded-[2rem] animate-pulse flex gap-2"><div className="w-2.5 h-2.5 bg-slate-500 rounded-full animate-bounce"></div><div className="w-2.5 h-2.5 bg-slate-500 rounded-full animate-bounce delay-100"></div><div className="w-2.5 h-2.5 bg-slate-500 rounded-full animate-bounce delay-200"></div></div></div>}
          </div>
          <div className="p-8 border-t border-slate-800 flex gap-3 bg-slate-900 shadow-2xl">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your question..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-indigo-500 transition-colors shadow-inner"
            />
            <button onClick={handleSend} className="bg-indigo-600 p-4 rounded-2xl text-white shadow-xl shadow-indigo-600/20 active:scale-95 transition-transform"><Send className="w-6 h-6" /></button>
          </div>
        </div>
      )}
    </>
  );
};

export default App;
