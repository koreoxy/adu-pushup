import React, { useState } from 'react';
import { LayoutDashboard, Camera, Sparkles, Trophy, Settings as SettingsIcon, Clock, Flame, Zap, X, ShieldAlert, Share2 } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useVoiceFeedback } from './hooks/useVoiceFeedback';
import { generateShareCard } from './utils/shareCard';

// Components
import { Dashboard } from './components/Dashboard';
import { AICounter } from './components/AICounter';
import { ManualCounter } from './components/ManualCounter';
import { Achievements } from './components/Achievements';
import { Settings } from './components/Settings';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [history, setHistory] = useLocalStorage('pushup_history', []);
  const [dailyTarget, setDailyTarget] = useLocalStorage('pushup_target', 30);
  
  // Modal state for session completion summary
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [lastSessionStats, setLastSessionStats] = useState(null);
  const [isSharing, setIsSharing] = useState(false);

  const handleShareImage = async () => {
    if (!lastSessionStats) return;
    setIsSharing(true);
    try {
      const dataUrl = await generateShareCard(lastSessionStats, streak);
      
      // Try Web Share API (native share on mobile)
      if (navigator.share && navigator.canShare) {
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        const file = new File([blob], `neo-pushup-${lastSessionStats.reps}-reps.png`, { type: 'image/png' });
        
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Neo-Pushup AI Workout',
            text: `Saya baru saja menyelesaikan ${lastSessionStats.reps} push-up menggunakan Neo-Pushup AI! 💪🔥`
          });
          setIsSharing(false);
          return;
        }
      }

      // Fallback: direct download
      const link = document.createElement('a');
      link.download = `neo-pushup-${lastSessionStats.reps}-reps.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Failed to share/download image:", error);
    }
    setIsSharing(false);
  };

  // Initialize Voice Feedback
  const voiceFeedback = useVoiceFeedback();
  const { speak } = voiceFeedback;

  // Streak calculation (consecutive days of training)
  const calculateStreak = (historyList) => {
    if (!historyList || historyList.length === 0) return 0;
    
    // Extract unique dates sorted descending (YYYY-MM-DD)
    const dates = [...new Set(historyList.map(s => {
      const date = new Date(s.timestamp);
      // Format as YYYY-MM-DD in local time
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }))];
    
    dates.sort((a, b) => new Date(b) - new Date(a));
    
    // Get date strings for comparisons
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    
    // Check if the most recent active date is today or yesterday
    if (dates[0] !== todayStr && dates[0] !== yesterdayStr) {
      return 0;
    }
    
    let streakCount = 0;
    let currentDate = new Date(dates[0]);
    
    for (let i = 0; i < dates.length; i++) {
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const day = String(currentDate.getDate()).padStart(2, '0');
      const expectedStr = `${year}-${month}-${day}`;
      
      if (dates.includes(expectedStr)) {
        streakCount++;
        currentDate.setDate(currentDate.getDate() - 1); // Go to previous day
      } else {
        break;
      }
    }
    
    return streakCount;
  };

  // Derive stats dynamically from history
  const totalReps = history.reduce((acc, s) => acc + s.reps, 0);
  const totalDuration = history.reduce((acc, s) => acc + s.duration, 0);
  const totalCalories = history.reduce((acc, s) => acc + (s.calories || (s.reps * 0.55 + s.duration * 0.05)), 0);
  const streak = calculateStreak(history);

  const stats = {
    totalReps,
    streak,
    totalCalories: Math.round(totalCalories * 10) / 10,
    totalDuration
  };

  // Add a completed workout session
  const handleSessionComplete = (reps, duration, type) => {
    const calories = Math.round((reps * 0.55 + duration * 0.05) * 10) / 10;
    const newSession = {
      reps,
      duration,
      type,
      calories,
      timestamp: Date.now()
    };

    const newHistory = [newSession, ...history];
    setHistory(newHistory);

    // Prepare stats for modal summary popup
    setLastSessionStats(newSession);
    setShowSummaryModal(true);

    // Speak confirmation
    speak(`Latihan selesai! Anda melakukan ${reps} repetisi dalam ${Math.floor(duration / 60)} menit ${duration % 60} detik.`);
  };

  // Reset system
  const handleResetData = () => {
    setHistory([]);
    setDailyTarget(30);
    setActiveTab('dashboard');
    speak("Seluruh data latihan telah direset.");
  };

  // Generate mockup data for 7 days
  const handlePopulateMockData = () => {
    const mockHistory = [];
    const now = new Date();
    const types = ['ai', 'manual'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      
      // Afternoon workout
      d.setHours(15 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));
      const reps1 = 12 + Math.floor(Math.random() * 15);
      const duration1 = reps1 * 2.5 + Math.floor(Math.random() * 15);
      mockHistory.push({
        reps: reps1,
        duration: Math.round(duration1),
        type: types[Math.floor(Math.random() * 2)],
        calories: Math.round((reps1 * 0.55 + duration1 * 0.05) * 10) / 10,
        timestamp: d.getTime()
      });

      // 40% chance of a second morning workout
      if (Math.random() > 0.6) {
        const morningD = new Date(d);
        morningD.setHours(7 + Math.floor(Math.random() * 2));
        const reps2 = 8 + Math.floor(Math.random() * 10);
        const duration2 = reps2 * 2.2 + 5;
        mockHistory.push({
          reps: reps2,
          duration: Math.round(duration2),
          type: types[Math.floor(Math.random() * 2)],
          calories: Math.round((reps2 * 0.55 + duration2 * 0.05) * 10) / 10,
          timestamp: morningD.getTime()
        });
      }
    }

    // Sort descending by timestamp
    mockHistory.sort((a, b) => b.timestamp - a.timestamp);
    setHistory(mockHistory);
  };

  // Render correct tab view
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            stats={stats} 
            history={history} 
            dailyTarget={dailyTarget} 
            onStartWorkout={() => setActiveTab('ai-counter')} 
          />
        );
      case 'ai-counter':
        return (
          <AICounter 
            onSessionComplete={handleSessionComplete} 
            voiceFeedback={voiceFeedback} 
          />
        );
      case 'manual-counter':
        return (
          <ManualCounter 
            onSessionComplete={handleSessionComplete} 
            voiceFeedback={voiceFeedback} 
          />
        );
      case 'achievements':
        return (
          <Achievements 
            stats={stats} 
            history={history} 
          />
        );
      case 'settings':
        return (
          <Settings 
            dailyTarget={dailyTarget} 
            setDailyTarget={setDailyTarget} 
            voiceFeedback={voiceFeedback} 
            onResetData={handleResetData} 
            onPopulateMockData={handlePopulateMockData} 
          />
        );
      default:
        return <Dashboard stats={stats} history={history} dailyTarget={dailyTarget} />;
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ai-counter', label: 'AI Kamera', icon: Camera },
    { id: 'manual-counter', label: 'Manual Tap', icon: Sparkles },
    { id: 'achievements', label: 'Lencana', icon: Trophy },
    { id: 'settings', label: 'Pengaturan', icon: SettingsIcon },
  ];

  return (
    <div className="flex flex-col min-h-screen text-slate-100 font-sans">
      {/* Top Banner Navigation Header */}
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            {/* Glowing neon emerald icon indicator */}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-neon-cyan to-neon-emerald flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
              P
            </div>
            <h1 className="text-lg font-black tracking-widest font-display text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              NEO-PUSHUP <span className="text-neon-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]">AI</span>
            </h1>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-bold tracking-wider transition ${
                    isActive
                      ? 'bg-gradient-to-r from-neon-cyan/15 to-neon-emerald/15 border border-neon-cyan/20 text-neon-cyan'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-slate-900/40'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto pt-6 px-2 md:px-6 pb-24 md:pb-6">
        {renderContent()}
      </main>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-slate-800/80 backdrop-blur-md py-2.5 px-4 flex justify-around">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1.5 transition-colors ${
                isActive ? 'text-neon-cyan' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] font-bold tracking-wider uppercase">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Session Completed Summary Modal Popup */}
      {showSummaryModal && lastSessionStats && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md glass-card rounded-3xl p-6 border border-slate-800/80 shadow-2xl flex flex-col space-y-6">
            
            {/* Close Button */}
            <button
              onClick={() => setShowSummaryModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon Header */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-neon-emerald/10 border border-neon-emerald/20 flex items-center justify-center text-neon-emerald mx-auto animate-float">
                <Trophy className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black tracking-wide text-slate-100">Sesi Latihan Selesai!</h3>
              <p className="text-xs text-slate-400">Kerja bagus! Latihan Anda berhasil disimpan.</p>
            </div>

            {/* Performance Stats Breakdown Grid */}
            <div className="grid grid-cols-3 gap-3 bg-slate-950/50 p-4 rounded-2xl border border-slate-900">
              <div className="text-center space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3 text-neon-cyan" /> Reps
                </p>
                <p className="text-2xl font-bold font-display text-white">+{lastSessionStats.reps}</p>
              </div>

              <div className="text-center border-x border-slate-900 space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3 text-neon-purple" /> Durasi
                </p>
                <p className="text-2xl font-bold font-display text-white">
                  {Math.floor(lastSessionStats.duration / 60)}m {lastSessionStats.duration % 60}s
                </p>
              </div>

              <div className="text-center space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-neon-red" /> Kalori
                </p>
                <p className="text-2xl font-bold font-display text-neon-emerald">{lastSessionStats.calories} <span className="text-[10px] font-sans font-normal text-slate-400">kcal</span></p>
              </div>
            </div>

            {/* Type badge */}
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 border border-slate-800/80 py-1.5 px-3 rounded-full">
                Metode: {lastSessionStats.type === 'ai' ? 'Deteksi Kamera AI' : 'Input Manual Tap'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                onClick={handleShareImage}
                disabled={isSharing}
                className="w-full py-3.5 px-4 rounded-xl border border-neon-cyan/30 bg-neon-cyan/5 text-neon-cyan font-bold hover:bg-neon-cyan/10 transition flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <Share2 className={`w-4.5 h-4.5 ${isSharing ? 'animate-pulse' : ''}`} />
                {isSharing ? 'Membuat Gambar...' : 'Bagikan Gambar (Ala Strava)'}
              </button>

              <button
                onClick={() => setShowSummaryModal(false)}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-emerald text-slate-950 font-bold hover:brightness-110 shadow-lg shadow-cyan-500/10 transition"
              >
                Mantap, Lanjutkan!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
