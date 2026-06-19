import React from 'react';
import { Award, Trophy, Zap, Camera, Flame, Sparkles, CheckCircle2, Lock } from 'lucide-react';

export function Achievements({ stats, history }) {
  const totalReps = stats.totalReps || 0;
  const streak = stats.streak || 0;
  const totalCalories = stats.totalCalories || 0;

  // Derive peak metrics
  const maxRepsInSingleSession = history.length > 0 
    ? Math.max(...history.map(s => s.reps)) 
    : 0;

  const hasAISession = history.some(s => s.type === 'ai');

  // Badge list definitions
  const badges = [
    {
      id: 'first_rep',
      title: 'Awal Perjalanan',
      desc: 'Lakukan push-up pertama Anda.',
      icon: Sparkles,
      color: 'from-amber-500 to-yellow-400',
      shadow: 'rgba(245, 158, 11, 0.3)',
      unlocked: totalReps >= 1,
      progress: Math.min(100, Math.round((totalReps / 1) * 100)),
      textProgress: `${Math.min(1, totalReps)} / 1 rep`,
    },
    {
      id: 'streak_3',
      title: 'Konsistensi Awal',
      desc: 'Capai streak harian selama 3 hari.',
      icon: Flame,
      color: 'from-orange-500 to-red-500',
      shadow: 'rgba(239, 68, 68, 0.3)',
      unlocked: streak >= 3,
      progress: Math.min(100, Math.round((streak / 3) * 100)),
      textProgress: `${streak} / 3 hari`,
    },
    {
      id: 'ai_lover',
      title: 'Pecinta AI',
      desc: 'Selesaikan 1 sesi dengan Deteksi Kamera AI.',
      icon: Camera,
      color: 'from-cyan-500 to-blue-500',
      shadow: 'rgba(6, 182, 212, 0.3)',
      unlocked: hasAISession,
      progress: hasAISession ? 100 : 0,
      textProgress: hasAISession ? '1 / 1 sesi' : '0 / 1 sesi',
    },
    {
      id: 'session_10',
      title: 'Kekuatan Ganda',
      desc: 'Lakukan 10 push-up dalam 1 sesi latihan.',
      icon: Zap,
      color: 'from-neon-emerald to-teal-400',
      shadow: 'rgba(16, 185, 129, 0.3)',
      unlocked: maxRepsInSingleSession >= 10,
      progress: Math.min(100, Math.round((maxRepsInSingleSession / 10) * 100)),
      textProgress: `${Math.min(10, maxRepsInSingleSession)} / 10 reps`,
    },
    {
      id: 'session_25',
      title: 'Penguasa Push-Up',
      desc: 'Lakukan 25 push-up dalam 1 sesi latihan.',
      icon: Trophy,
      color: 'from-indigo-500 to-purple-500',
      shadow: 'rgba(139, 92, 246, 0.3)',
      unlocked: maxRepsInSingleSession >= 25,
      progress: Math.min(100, Math.round((maxRepsInSingleSession / 25) * 100)),
      textProgress: `${Math.min(25, maxRepsInSingleSession)} / 25 reps`,
    },
    {
      id: 'spartan_100',
      title: 'Pejuang Spartan',
      desc: 'Total kumpulkan 100 push-up secara keseluruhan.',
      icon: Award,
      color: 'from-yellow-500 to-amber-600',
      shadow: 'rgba(217, 119, 6, 0.3)',
      unlocked: totalReps >= 100,
      progress: Math.min(100, Math.round((totalReps / 100) * 100)),
      textProgress: `${Math.min(100, totalReps)} / 100 reps`,
    },
    {
      id: 'calories_100',
      title: 'Mesin Pembakar',
      desc: 'Bakar total 100 kalori dari latihan Anda.',
      icon: Flame,
      color: 'from-rose-500 to-pink-500',
      shadow: 'rgba(244, 63, 94, 0.3)',
      unlocked: totalCalories >= 100,
      progress: Math.min(100, Math.round((totalCalories / 100) * 100)),
      textProgress: `${Math.min(100, Math.round(totalCalories))} / 100 kcal`,
    },
    {
      id: 'streak_7',
      title: 'Dedikasi Tanpa Batas',
      desc: 'Capai streak harian selama 7 hari berturut-turut.',
      icon: Award,
      color: 'from-violet-600 to-fuchsia-600',
      shadow: 'rgba(124, 58, 237, 0.3)',
      unlocked: streak >= 7,
      progress: Math.min(100, Math.round((streak / 7) * 100)),
      textProgress: `${streak} / 7 hari`,
    }
  ];

  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 px-4 pb-12">
      {/* Top Banner */}
      <div className="glass-panel border-slate-800/80 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <Trophy className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Galeri Pencapaian</h2>
            <p className="text-xs text-slate-400 mt-1">Selesaikan tantangan untuk membuka lencana khusus.</p>
          </div>
        </div>
        <div className="glass-card py-2 px-4 rounded-xl border border-slate-800 text-center shrink-0">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Lencana Terbuka</p>
          <p className="text-2xl font-black font-display text-neon-emerald mt-0.5">
            {unlockedCount} <span className="text-sm font-sans font-normal text-slate-400">/ {badges.length}</span>
          </p>
        </div>
      </div>

      {/* Grid Badges list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {badges.map((badge) => {
          const BadgeIcon = badge.icon;
          return (
            <div
              key={badge.id}
              className={`relative glass-panel rounded-2xl p-5 border transition-all duration-300 flex space-x-4 items-start ${
                badge.unlocked
                  ? 'border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/10'
                  : 'border-slate-900/50 opacity-60 bg-slate-950/20'
              }`}
            >
              {/* Badge Icon */}
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 relative transition-transform ${
                  badge.unlocked
                    ? `bg-gradient-to-tr ${badge.color} text-slate-950 scale-100 shadow-lg`
                    : 'bg-slate-900 text-slate-600 border border-slate-800 scale-95'
                }`}
                style={{
                  boxShadow: badge.unlocked ? `0 8px 20px -4px ${badge.shadow}` : 'none',
                }}
              >
                {badge.unlocked ? (
                  <BadgeIcon className="w-7 h-7" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-700" />
                )}
                {badge.unlocked && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-neon-emerald flex items-center justify-center text-slate-950 border-2 border-cyber-bg">
                    <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                  </span>
                )}
              </div>

              {/* Title & Desc & Progress bar */}
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className={`font-bold text-sm truncate ${badge.unlocked ? 'text-slate-100' : 'text-slate-500'}`}>
                    {badge.title}
                  </h4>
                  <span className="text-[10px] font-bold text-slate-500 shrink-0 font-display">
                    {badge.textProgress}
                  </span>
                </div>
                
                <p className="text-xs text-slate-400 leading-relaxed pr-2">
                  {badge.desc}
                </p>

                {/* Progress bar */}
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800/20">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      badge.unlocked
                        ? `bg-gradient-to-r ${badge.color}`
                        : 'bg-slate-800'
                    }`}
                    style={{ width: `${badge.progress}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default Achievements;
