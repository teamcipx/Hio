
import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, ClipboardList, Wallet, Users, Settings, Trophy, 
  TrendingUp, Zap, MessageCircle, X, Send, ArrowUpRight, CheckCircle2, 
  Clock, LogOut, Mail, Lock, User as UserIcon, Check, Shield, Smartphone, 
  ShieldCheck, ThumbsUp, MessageSquare, Share2, Instagram, Youtube, 
  Facebook, ExternalLink, Upload, Image as ImageIcon, FileText, 
  UserPlus, PlayCircle, Hash, Info
} from 'lucide-react';
import { 
  onAuthStateChanged, signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, signOut 
} from 'firebase/auth';
import { auth } from './lib/firebase';
import { 
  NAV_ITEMS, INITIAL_USER_STATE, ADMIN_EMAIL, 
  CURRENCY_SYMBOL, INITIAL_SOCIAL_TASKS, IMG_HOST_KEY 
} from './constants';
import { Task, User, TaskSubmission } from './types';
import { chatWithCoach } from './services/geminiService';

const IconMap: Record<string, any> = {
  LayoutDashboard, ClipboardList, Wallet, Trophy, Users, Settings, ShieldCheck
};

const TaskIconMap: Record<string, any> = {
  ThumbsUp, MessageSquare, Share2, Instagram, Youtube, Facebook, ExternalLink, UserPlus, PlayCircle
};

const uploadToImgBB = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);
  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMG_HOST_KEY}`, {
      method: 'POST',
      body: formData,
    });
    const result = await response.json();
    if (result.success) return result.data.url;
    throw new Error(result.error?.message || 'Upload failed');
  } catch (error) {
    console.error('ImgBB Error:', error);
    alert("Image upload failed. Please check your connection or try a different browser.");
    throw error;
  }
};

const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) await signInWithEmailAndPassword(auth, email, password);
      else await createUserWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl mb-4 animate-float">
            <Zap className="text-white w-10 h-10 fill-white" />
          </div>
          <h1 className="text-3xl font-black text-white">EarnFlow<span className="text-indigo-500">Pro</span></h1>
          <p className="text-slate-400 mt-2 text-sm">Maximized Earning Platform</p>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-2xl border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl">
          <div className="flex bg-slate-800/50 p-1.5 rounded-2xl mb-8">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Login</button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Sign Up</button>
          </div>
          <form onSubmit={handleAuth} className="space-y-5">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-indigo-500 transition-colors" />
            </div>
            {error && <p className="text-rose-500 text-xs font-bold text-center bg-rose-500/10 py-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-lg shadow-xl transition-all active:scale-[0.98]">
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const TaskCard: React.FC<{ task: Task, onSubmitProof: (task: Task, file: File) => Promise<void> }> = ({ task, onSubmitProof }) => {
  const [status, setStatus] = useState<'idle' | 'started' | 'upload' | 'submitting'>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const Icon = TaskIconMap[task.icon] || ClipboardList;

  const handleAction = async () => {
    if (status === 'idle') {
      setStatus('started');
      if (task.link) window.open(task.link, '_blank');
      setTimeout(() => setStatus('upload'), 2000);
    } else if (status === 'upload') {
      if (file) {
        setStatus('submitting');
        await onSubmitProof(task, file);
      } else {
        fileInputRef.current?.click();
      }
    }
  };

  return (
    <div className="bg-slate-800/80 border border-slate-700 rounded-[2rem] p-6 hover:border-indigo-500/50 transition-all shadow-lg flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl"><Icon className="w-8 h-8" /></div>
        <div className="text-right">
          <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Reward</p>
          <p className="text-xl font-black text-emerald-400">{CURRENCY_SYMBOL}{task.reward}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <h4 className="text-lg font-bold text-white truncate">{task.title}</h4>
        <button onClick={() => setShowInfo(!showInfo)} className="text-slate-500 hover:text-white"><Info className="w-4 h-4" /></button>
      </div>
      <p className="text-slate-400 text-sm mb-6 flex-grow">{task.description}</p>
      {showInfo && <div className="mb-4 p-4 bg-slate-900/80 rounded-2xl border border-slate-700 text-xs text-slate-300 whitespace-pre-line">{task.details}</div>}
      {status === 'upload' && (
        <div className="mb-4 animate-in zoom-in-95">
          <button onClick={() => fileInputRef.current?.click()} className="w-full py-4 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center gap-2 bg-slate-900/50">
            {file ? <ImageIcon className="w-6 h-6 text-emerald-500" /> : <Upload className="w-6 h-6 text-indigo-500" />}
            <span className="text-[10px] text-slate-400 font-bold uppercase">{file ? file.name : 'Select Proof Screenshot'}</span>
          </button>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
        </div>
      )}
      <button onClick={handleAction} disabled={status === 'submitting'} className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${status === 'idle' ? 'bg-indigo-600 text-white' : status === 'started' ? 'bg-slate-700 text-slate-400' : 'bg-emerald-600 text-white'}`}>
        {status === 'idle' ? <>Start Work <ArrowUpRight className="w-4 h-4" /></> : status === 'started' ? 'Visiting...' : status === 'upload' ? (file ? 'Submit Work' : 'Choose File') : 'Submitting...'}
      </button>
    </div>
  );
};

const DashboardView: React.FC<{ user: User, submissions: TaskSubmission[], onSetTab: (t: string) => void }> = ({ user, submissions, onSetTab }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard label="Balance" value={`${CURRENCY_SYMBOL}${user.balance}`} icon={<Wallet className="w-6 h-6" />} color="indigo" />
      <StatCard label="Total Work" value={submissions.filter(s => s.userId === user.id).length.toString()} icon={<FileText className="w-6 h-6" />} color="emerald" />
      <StatCard label="Pending" value={submissions.filter(s => s.userId === user.id && s.status === 'Pending').length.toString()} icon={<Clock className="w-6 h-6" />} color="amber" />
      <StatCard label="Rank" value="#1" icon={<Trophy className="w-6 h-6" />} color="rose" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-slate-800/50 rounded-3xl p-8 border border-slate-700 min-h-[300px]">
        <h3 className="text-xl font-bold text-white mb-6">Recent Work Tracking</h3>
        <div className="space-y-4">
          {submissions.filter(s => s.userId === user.id).length === 0 ? <p className="text-slate-500 text-center py-10">No tasks submitted yet.</p> :
            submissions.filter(s => s.userId === user.id).slice(-5).reverse().map(s => (
              <div key={s.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}><FileText className="w-5 h-5" /></div>
                  <div><p className="text-sm font-bold text-white">{s.taskTitle}</p><p className="text-[10px] text-slate-500 font-bold">ID: {s.id} • {s.status}</p></div>
                </div>
                <p className="text-sm font-black text-emerald-400">+{CURRENCY_SYMBOL}{s.reward}</p>
              </div>
            ))}
        </div>
      </div>
      <div className="bg-slate-800/50 rounded-3xl p-8 border border-slate-700 text-center">
        <PlayCircle className="w-16 h-16 text-indigo-500 mx-auto mb-6" />
        <h3 className="text-2xl font-bold text-white mb-2">Social Jobs</h3>
        <p className="text-slate-400 text-sm mb-8">Follow social pages and visit links to earn BDT instantly.</p>
        <button onClick={() => onSetTab('/tasks')} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black">Open Job Board</button>
      </div>
    </div>
  </div>
);

const StatCard: React.FC<{ label: string, value: string, icon: any, color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-slate-800/50 border border-slate-700 rounded-[2rem] p-6">
    <div className={`p-3 rounded-2xl bg-${color}-500/10 text-${color}-500 w-fit mb-4`}>{icon}</div>
    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{label}</p>
    <h3 className="text-2xl font-black text-white mt-1">{value}</h3>
  </div>
);

const AdminView: React.FC<{ submissions: TaskSubmission[], onApprove: (id: string) => void, onReject: (id: string) => void }> = ({ submissions, onApprove, onReject }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <h2 className="text-3xl font-black text-white flex items-center gap-3"><ShieldCheck className="w-8 h-8 text-rose-500" /> Admin Queue</h2>
    <div className="space-y-4">
      {submissions.filter(s => s.status === 'Pending').length === 0 ? <p className="text-slate-500 text-center py-20 bg-slate-900/50 rounded-[2rem]">No pending work found.</p> :
        submissions.filter(s => s.status === 'Pending').map(sub => (
          <div key={sub.id} className="p-6 bg-slate-800/80 rounded-[2rem] border border-slate-700 space-y-6">
            <div className="flex justify-between items-center">
              <div><h4 className="font-bold text-white">{sub.taskTitle}</h4><p className="text-xs text-slate-500">User: {sub.userName} • Work ID: {sub.id}</p></div>
              <div className="flex gap-2">
                <button onClick={() => onReject(sub.id)} className="px-4 py-2 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-bold">Reject</button>
                <button onClick={() => onApprove(sub.id)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">Approve {CURRENCY_SYMBOL}{sub.reward}</button>
              </div>
            </div>
            <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 min-h-[200px] flex items-center justify-center">
              <img src={sub.proofUrl} alt="Proof" className="max-w-full max-h-[400px] object-contain" />
            </div>
          </div>
        ))}
    </div>
  </div>
);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('/');
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, u => {
      if (u) setUser({ ...INITIAL_USER_STATE, id: u.uid, email: u.email!, name: u.displayName || u.email!.split('@')[0], referralCode: u.uid.substring(0, 8).toUpperCase() });
      else setUser(null);
      setLoading(false);
    });
  }, []);

  const isAdmin = user?.email === ADMIN_EMAIL;
  
  // Filtering out tasks that are already submitted or pending
  const availableTasks = INITIAL_SOCIAL_TASKS.filter(task => 
    !submissions.some(sub => sub.taskId === task.id && sub.userId === user?.id && sub.status !== 'Rejected')
  );

  const handleSubmitProof = async (task: Task, file: File) => {
    const url = await uploadToImgBB(file);
    const newSub: TaskSubmission = {
      id: `WORK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      taskId: task.id, taskTitle: task.title, userId: user!.id, userName: user!.name,
      status: 'Pending', proofUrl: url, timestamp: new Date().toISOString(), reward: task.reward
    };
    setSubmissions(prev => [...prev, newSub]);
  };

  const handleAdminApprove = (id: string) => {
    const sub = submissions.find(s => s.id === id);
    if (!sub) return;
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'Approved' } : s));
    if (user && sub.userId === user.id) setUser(prev => prev ? { ...prev, balance: prev.balance + sub.reward } : null);
  };

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-indigo-500 font-black">LOADING...</div>;
  if (!user) return <AuthScreen />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="fixed top-0 left-0 right-0 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 z-30 px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center">
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <Zap className="text-indigo-500 fill-indigo-500 w-6 h-6" /> EarnFlow<span className="text-indigo-500">Pro</span>
          </h1>
          <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-2xl border border-slate-800">
            <Wallet className="w-4 h-4 text-indigo-400" />
            <span className="font-black text-xs text-white">{CURRENCY_SYMBOL}{user.balance}</span>
          </div>
        </div>
      </header>

      <div className="lg:pl-64 pt-24 pb-24 px-6">
        <div className="max-w-[1600px] mx-auto">
          {activeTab === '/admin' && isAdmin ? <AdminView submissions={submissions} onApprove={handleAdminApprove} onReject={id => setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'Rejected' } : s))} /> :
           activeTab === '/tasks' ? (
             <div className="space-y-8">
               <h2 className="text-3xl font-black text-white">Job Board</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                 {availableTasks.length === 0 ? <p className="col-span-full py-20 text-center text-slate-500 bg-slate-900/50 rounded-[3rem] border border-dashed border-slate-800">All tasks completed! Check back later.</p> :
                   availableTasks.map(t => <TaskCard key={t.id} task={t} onSubmitProof={handleSubmitProof} />)}
               </div>
             </div>
           ) : <DashboardView user={user} submissions={submissions} onSetTab={setActiveTab} />}
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 px-4 py-3 flex justify-around lg:hidden z-30">
        {NAV_ITEMS.slice(0, 4).map(item => (
          <button key={item.path} onClick={() => setActiveTab(item.path)} className={`p-2 flex flex-col items-center gap-1 ${activeTab === item.path ? 'text-indigo-500' : 'text-slate-500'}`}>
            {React.createElement(IconMap[item.icon], { className: "w-6 h-6" })}
            <span className="text-[10px] font-bold">{item.label}</span>
          </button>
        ))}
        {isAdmin && <button onClick={() => setActiveTab('/admin')} className={`p-2 flex flex-col items-center gap-1 ${activeTab === '/admin' ? 'text-rose-500' : 'text-slate-500'}`}><ShieldCheck className="w-6 h-6" /><span className="text-[10px] font-bold">Admin</span></button>}
      </nav>

      <AICoach user={user} />
    </div>
  );
};

const AICoach: React.FC<{ user: User }> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'ai' | 'user', text: string}[]>([]);
  const [input, setInput] = useState('');

  const handleSend = async () => {
    if (!input.trim()) return;
    const msg = input; setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    const resp = await chatWithCoach(msg, { user });
    setMessages(prev => [...prev, { role: 'ai', text: resp }]);
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="fixed bottom-24 right-6 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-2xl z-40 animate-bounce"><MessageCircle className="text-white w-7 h-7" /></button>
      {isOpen && (
        <div className="fixed bottom-40 right-6 w-[90vw] md:w-[400px] h-[500px] bg-slate-900 border border-slate-700 rounded-[2rem] shadow-2xl z-50 flex flex-col overflow-hidden">
          <div className="p-6 bg-indigo-600 flex justify-between items-center text-white font-black text-sm"><span>AI COACH</span><button onClick={() => setIsOpen(false)}><X className="w-5 h-5" /></button></div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && <p className="text-slate-400 text-sm">Ask me how to earn more!</p>}
            {messages.map((m, i) => <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] p-4 rounded-2xl text-xs ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>{m.text}</div></div>)}
          </div>
          <div className="p-4 border-t border-slate-800 flex gap-2"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Ask..." className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none" /><button onClick={handleSend} className="bg-indigo-600 p-2 rounded-xl"><Send className="w-5 h-5" /></button></div>
        </div>
      )}
    </>
  );
};

export default App;
