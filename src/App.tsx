import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Github, Settings, LogOut, LayoutGrid, Calendar, LogIn } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { supabase, MoodEntry } from './lib/supabase';
import { MoodSelector } from './components/MoodSelector';
import { MoodHistory } from './components/MoodHistory';
import { MoodStats } from './components/MoodStats';
import { cn } from './lib/utils';

export default function App() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'daily' | 'stats'>('daily');

  useEffect(() => {
    // Check session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchMoods();
      else setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchMoods();
      else {
        setEntries([]);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchMoods() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('moods')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
    } catch (err) {
      console.error('Error fetching moods:', err);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSaveMood(moodLevel: number, note: string) {
    if (!session) {
      alert('请先登录以保存记录');
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from('moods')
        .insert([{ mood_level: moodLevel, note, user_id: session.user.id }])
        .select();

      if (error) throw error;
      setEntries([data[0], ...entries]);
    } catch (err) {
      console.error('Error saving mood:', err);
      alert('保存失败，请检查数据库配置');
    } finally {
      setIsSaving(false);
    }
  }

  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
    });
    if (error) alert(error.message);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F2F2F7] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm text-center space-y-8"
        >
          <div className="w-24 h-24 bg-gradient-to-tr from-blue-500 to-indigo-400 rounded-[2rem] mx-auto shadow-2xl flex items-center justify-center">
            <LayoutGrid size={48} className="text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-gray-900 mb-2 italic">MindfulMood</h1>
            <p className="text-gray-500 font-medium">简约纯粹的心情日记</p>
          </div>
          <div className="space-y-4 pt-8">
            <button 
              onClick={handleLogin}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-[0.98]"
            >
              <Github size={20} />
              使用 GitHub 登录
            </button>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-relaxed">
              登录后即可开始记录并同步你的每日心情<br/>
              数据将存储在你配置好的 Supabase 中
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ios-bg flex overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex w-[260px] ios-glass border-r border-ios-border flex-col p-8 gap-8 shrink-0">
        <div className="flex items-center gap-3 text-2xl font-bold tracking-tight px-2">
          <div className="w-9 h-9 bg-ios-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-ios-accent/20">M</div>
          MoodLog
        </div>
        
        <nav className="flex flex-col gap-2">
          <button 
            onClick={() => setActiveTab('daily')}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-2xl text-[15px] font-medium transition-all",
              activeTab === 'daily' ? "bg-white text-ios-accent ios-card-shadow" : "text-ios-secondary hover:bg-white/50"
            )}
          >
            <Calendar size={20} />
            记录今天
          </button>
          <button 
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-[15px] font-medium text-ios-secondary hover:bg-white/50 transition-all"
          >
            <LayoutGrid size={20} />
            历史回顾
          </button>
          <button 
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-[15px] font-medium text-ios-secondary hover:bg-white/50 transition-all"
          >
            <Settings size={20} />
            设置
          </button>
        </nav>

        <div className="mt-auto px-4 py-3 rounded-2xl bg-ios-label text-green-400 font-mono text-[11px] ios-card-shadow opacity-90">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] font-bold text-white/40 uppercase">Vercel Ready</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>
          <span className="block truncate">-- DEPLOYED --</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="px-6 lg:px-12 py-6 flex items-center justify-between pointer-events-none lg:pointer-events-auto">
          <div className="lg:hidden flex items-center gap-2 pointer-events-auto">
            <div className="w-8 h-8 bg-ios-accent rounded-lg flex items-center justify-center text-white font-bold italic">M</div>
            <span className="text-xl font-bold tracking-tight">日记</span>
          </div>

          <div className="hidden lg:block">
            <h1 className="text-[32px] font-bold tracking-tight leading-none mb-1">你好, 开发者</h1>
            <p className="text-[15px] text-ios-secondary font-medium">
              {format(new Date(), 'yyyy年M月d日 · EEEE', { locale: zhCN })}
            </p>
          </div>

          <div className="flex items-center gap-4 pointer-events-auto">
            <button 
              onClick={handleLogout}
              className="lg:hidden p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400 hover:text-red-500"
            >
              <LogOut size={20} />
            </button>
            <div className="w-11 h-11 bg-gray-200 rounded-full border-2 border-white ios-card-shadow relative overflow-hidden">
               {session?.user?.user_metadata?.avatar_url && (
                 <img src={session.user.user_metadata.avatar_url} alt="Profile" className="w-full h-full object-cover" />
               )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 lg:px-12 pb-24 lg:pb-12">
          {!isLoading && (
            <div className="max-w-5xl mx-auto lg:grid lg:grid-cols-[1fr,320px] gap-8">
              <div className="space-y-8">
                <header className="lg:hidden mb-8">
                  <p className="text-xs font-bold text-ios-accent uppercase tracking-widest mb-1 italic">
                    {format(new Date(), 'EEEE, MMMM do', { locale: zhCN })}
                  </p>
                  <h2 className="text-4xl font-black tracking-tight text-ios-label italic px-0">精简记录</h2>
                </header>

                <MoodSelector onSave={handleSaveMood} isLoading={isSaving} />
                
                <div className="lg:hidden">
                  <MoodStats entries={entries} />
                  <MoodHistory entries={entries} />
                </div>
              </div>

              {/* Sidebar/Right Column for History & Stats on Desktop */}
              <div className="hidden lg:flex flex-col gap-6">
                <MoodStats entries={entries} />
                <MoodHistory entries={entries} />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Tab Bar */}
      <nav className="fixed lg:hidden bottom-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-2xl border-t border-ios-border flex items-center justify-around px-8 pb-4 z-[100]">
        <button 
          onClick={() => setActiveTab('daily')}
          className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'daily' ? "text-ios-accent scale-110" : "text-ios-secondary")}
        >
          <Calendar size={22} />
          <span className="text-[10px] font-bold uppercase tracking-widest">今日</span>
        </button>
        <button 
          onClick={() => setActiveTab('stats')}
          className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'stats' ? "text-ios-accent scale-110" : "text-ios-secondary")}
        >
          <LayoutGrid size={22} />
          <span className="text-[10px] font-bold uppercase tracking-widest">洞察</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-ios-secondary">
          <Settings size={22} />
          <span className="text-[10px] font-bold uppercase tracking-widest">设置</span>
        </button>
      </nav>
    </div>
  );
}
