import React from 'react';
import { Flame, Trophy, Calendar, Zap, Play, ChevronRight, Activity, Award } from 'lucide-react';

export function Dashboard({ stats, history, dailyTarget, onStartWorkout }) {
  // Stats summary calculations
  const totalReps = stats.totalReps || 0;
  const streak = stats.streak || 0;
  const totalCalories = stats.totalCalories || 0;
  const totalDuration = stats.totalDuration || 0; // in seconds

  // Format active minutes
  const totalMinutes = Math.round(totalDuration / 60);

  // Calculate today's total reps
  const getTodayReps = () => {
    const todayStr = new Date().toDateString();
    return history
      .filter((session) => new Date(session.timestamp).toDateString() === todayStr)
      .reduce((acc, session) => acc + session.reps, 0);
  };

  const todayReps = getTodayReps();
  const todayProgressPercent = Math.min(100, Math.round((todayReps / dailyTarget) * 100));

  // Generate data for the weekly SVG chart (last 7 days)
  const getWeeklyData = () => {
    const days = [];
    const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toDateString();
      const label = dayLabels[d.getDay()];

      const reps = history
        .filter((session) => new Date(session.timestamp).toDateString() === dateStr)
        .reduce((acc, session) => acc + session.reps, 0);

      days.push({ label, reps, date: d });
    }
    return days;
  };

  const weeklyData = getWeeklyData();
  const maxRepsInWeek = Math.max(...weeklyData.map((d) => d.reps), 10); // min ceiling of 10

  // SVG Chart Dimensions
  const chartHeight = 120;
  const chartWidth = 340;
  const padding = 20;

  // Generate path for the chart lines
  const points = weeklyData.map((data, index) => {
    const x = padding + (index * (chartWidth - padding * 2)) / 6;
    const y = chartHeight - padding - (data.reps / maxRepsInWeek) * (chartHeight - padding * 2);
    return { x, y };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  // Filled area path for gradient
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z` 
    : '';

  const formatSessionTime = (timestamp) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const dayName = dayNames[date.getDay()];
    
    return `${dayName}, ${hours}:${minutes}`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-2 px-4 pb-12">
      {/* Top Welcome / Action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-900/60 to-slate-900/10 p-6 rounded-3xl border border-slate-800/50">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Selamat Datang di Fitur Push-Up!</h2>
          <p className="text-slate-400 text-sm mt-1">Lacak perkembangan, latih fisik, dan capai postur tubuh ideal Anda.</p>
        </div>
        <button
          onClick={onStartWorkout}
          className="py-3 px-6 rounded-2xl bg-gradient-to-r from-neon-cyan to-neon-emerald text-slate-950 font-bold hover:brightness-110 shadow-lg shadow-cyan-500/15 transition flex items-center gap-2 group shrink-0"
        >
          <Play className="w-4 h-4 fill-current group-hover:scale-110 transition" /> Mulai Latihan
        </button>
      </div>

      {/* Grid Summary Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Reps */}
        <div className="glass-panel border-slate-800/80 rounded-2xl p-4 flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-neon-emerald/10 border border-neon-emerald/20 flex items-center justify-center text-neon-emerald">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Reps</p>
            <p className="text-2xl font-bold font-display text-slate-100">{totalReps}</p>
          </div>
        </div>

        {/* Current Streak */}
        <div className="glass-panel border-slate-800/80 rounded-2xl p-4 flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-neon-red/10 border border-neon-red/20 flex items-center justify-center text-neon-red">
            <Flame className="w-5 h-5 fill-current animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Hari Beruntun</p>
            <p className="text-2xl font-bold font-display text-slate-100">{streak} <span className="text-xs font-sans font-normal text-slate-500">hari</span></p>
          </div>
        </div>

        {/* Calories Burned */}
        <div className="glass-panel border-slate-800/80 rounded-2xl p-4 flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Kalori</p>
            <p className="text-2xl font-bold font-display text-slate-100">{totalCalories} <span className="text-xs font-sans font-normal text-slate-500">kcal</span></p>
          </div>
        </div>

        {/* Active Minutes */}
        <div className="glass-panel border-slate-800/80 rounded-2xl p-4 flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Durasi Aktif</p>
            <p className="text-2xl font-bold font-display text-slate-100">{totalMinutes} <span className="text-xs font-sans font-normal text-slate-500">min</span></p>
          </div>
        </div>
      </div>

      {/* Main Stats Block: Progress Ring & Weekly Chart */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Daily Target Progress Ring (2 cols on md) */}
        <div className="md:col-span-2 glass-panel border-slate-800/80 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6">Target Hari Ini</h3>
          
          <div className="relative w-36 h-36 flex items-center justify-center mb-4">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Outer Track Ring */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="rgba(30, 41, 59, 0.5)"
                strokeWidth="8"
              />
              {/* Inner Active Ring */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="url(#progressGradient)"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - todayProgressPercent / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Inner text content */}
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-black font-display text-white">{todayReps}</span>
              <span className="text-[10px] uppercase font-bold text-slate-500">dari {dailyTarget} reps</span>
            </div>
          </div>

          <div className="space-y-1 mt-2">
            <p className="text-lg font-extrabold text-slate-200">{todayProgressPercent}% Selesai</p>
            <p className="text-xs text-slate-400">
              {todayReps >= dailyTarget 
                ? '🎉 Target tercapai! Luar biasa!' 
                : `${dailyTarget - todayReps} reps lagi untuk mencapai target harian.`}
            </p>
          </div>
        </div>

        {/* Weekly Activity Area Chart (3 cols on md) */}
        <div className="md:col-span-3 glass-panel border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400">Aktivitas Mingguan</h3>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> 7 Hari Terakhir
            </span>
          </div>

          {/* SVG Area Chart */}
          <div className="relative w-full overflow-hidden flex items-end justify-center">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto">
              <defs>
                {/* Neon cyan to emerald gradient for area fill */}
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(6, 182, 212, 0.4)" />
                  <stop offset="100%" stopColor="rgba(16, 185, 129, 0.0)" />
                </linearGradient>
                {/* Glow effect filter */}
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Grid Lines */}
              <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

              {/* Filled Area */}
              {points.length > 0 && (
                <path d={areaD} fill="url(#chartGradient)" />
              )}

              {/* Line path */}
              {points.length > 0 && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  filter="url(#glow)"
                />
              )}

              {/* Coordinate Data Dots */}
              {points.map((p, i) => (
                <g key={i} className="group cursor-pointer">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4.5"
                    className="fill-slate-950 stroke-neon-cyan stroke-2 hover:r-6 transition-all"
                  />
                  {/* Invisible hover trigger */}
                  <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
                </g>
              ))}
            </svg>
          </div>

          {/* X Axis Labels */}
          <div className="flex justify-between px-[20px] pt-2 text-[10px] font-bold text-slate-500">
            {weeklyData.map((d, i) => (
              <span key={i} className="w-8 text-center">{d.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Recent History Table */}
      <div className="glass-panel border-slate-800/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-4">Riwayat Latihan</h3>
        
        {history.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Activity className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="text-sm text-slate-400 font-medium">Belum ada riwayat latihan.</p>
            <p className="text-xs text-slate-500">Mulai sesi latihan pertama Anda menggunakan kamera AI atau manual tap!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <th className="pb-3 pr-2">Waktu</th>
                  <th className="pb-3 px-2 text-center">Metode</th>
                  <th className="pb-3 px-2 text-center">Durasi</th>
                  <th className="pb-3 pl-2 text-right">Hitungan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {history.slice(0, 5).map((session, index) => (
                  <tr key={index} className="text-slate-300 hover:bg-slate-900/20 transition-colors">
                    <td className="py-3.5 pr-2 font-medium flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
                      {formatSessionTime(session.timestamp)}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        session.type === 'ai' 
                          ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/20' 
                          : 'bg-neon-purple/15 text-neon-purple border border-neon-purple/20'
                      }`}>
                        {session.type === 'ai' ? 'AI CAMERA' : 'MANUAL TAP'}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-center font-display text-slate-400 font-medium">
                      {Math.floor(session.duration / 60)}m {session.duration % 60}s
                    </td>
                    <td className="py-3.5 pl-2 text-right font-bold font-display text-neon-emerald">
                      +{session.reps} reps
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
export default Dashboard;
