import React, { useState } from 'react';
import { Volume2, VolumeX, Flame, Target, Trash2, Database, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { playTone, playSuccessSound } from '../utils/soundSynth';

export function Settings({ 
  dailyTarget, 
  setDailyTarget, 
  voiceFeedback, 
  onResetData, 
  onPopulateMockData 
}) {
  const { voiceEnabled, setVoiceEnabled, speak } = voiceFeedback;
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleTargetChange = (amount) => {
    const newTarget = Math.max(5, Math.min(250, dailyTarget + amount));
    setDailyTarget(newTarget);
    playTone(600, 'sine', 0.08, 0.1);
    
    if (voiceEnabled) {
      speak(`Target baru: ${newTarget} repetisi`);
    }
  };

  const handleResetClick = () => {
    if (showResetConfirm) {
      onResetData();
      setShowResetConfirm(false);
      playTone(220, 'sawtooth', 0.4, 0.2);
    } else {
      setShowResetConfirm(true);
      playTone(300, 'sine', 0.15, 0.15);
    }
  };

  const handlePopulateClick = () => {
    onPopulateMockData();
    playSuccessSound();
    if (voiceEnabled) {
      speak("Data simulasi berhasil ditambahkan!");
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto py-2 px-4 pb-12">
      {/* Title */}
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-emerald">
          PENGATURAN
        </h2>
        <p className="text-xs text-slate-400">Konfigurasi sesi latihan dan kelola data Anda.</p>
      </div>

      {/* Target Setting */}
      <div className="glass-panel border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex items-center space-x-3 text-slate-200">
          <Target className="w-5 h-5 text-neon-cyan" />
          <h3 className="font-bold text-sm">Target Repetisi Harian</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Tentukan jumlah push-up minimum yang ingin Anda capai setiap hari. Progress harian akan ditampilkan di ring dashboard.
        </p>
        
        <div className="flex items-center justify-between bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
          <button
            onClick={() => handleTargetChange(-5)}
            disabled={dailyTarget <= 5}
            className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold transition flex items-center justify-center disabled:opacity-40"
          >
            -5
          </button>
          
          <div className="text-center">
            <span className="text-4xl font-black font-display text-white">{dailyTarget}</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold mt-0.5">REPS / HARI</span>
          </div>

          <button
            onClick={() => handleTargetChange(5)}
            disabled={dailyTarget >= 250}
            className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold transition flex items-center justify-center disabled:opacity-40"
          >
            +5
          </button>
        </div>
      </div>

      {/* Voice Assistant Setting */}
      <div className="glass-panel border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 text-slate-200">
            {voiceEnabled ? (
              <Volume2 className="w-5 h-5 text-neon-emerald" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-500" />
            )}
            <h3 className="font-bold text-sm">Asisten Suara AI</h3>
          </div>
          
          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              voiceEnabled ? 'bg-neon-emerald' : 'bg-slate-800'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow-lg ring-0 transition duration-200 ease-in-out ${
                voiceEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Saat diaktifkan, asisten akan menyebutkan hitungan push-up secara real-time dan memberikan instruksi koreksi postur jika punggung Anda tidak lurus.
        </p>
      </div>

      {/* Data Management */}
      <div className="glass-panel border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex items-center space-x-3 text-slate-200">
          <Database className="w-5 h-5 text-neon-purple" />
          <h3 className="font-bold text-sm">Manajemen Data</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Kelola penyimpanan lokal aplikasi. Anda dapat mensimulasikan data untuk melihat grafik dashboard atau menghapus seluruh riwayat.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Populate Mock Data Button */}
          <button
            onClick={handlePopulateClick}
            className="py-2.5 px-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800/40 text-slate-300 text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <Database className="w-4 h-4 text-neon-cyan" />
            Isi Data Simulasi (7 Hari)
          </button>

          {/* Reset All Data Button */}
          <button
            onClick={handleResetClick}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              showResetConfirm
                ? 'bg-neon-red text-white hover:brightness-110 shadow-lg shadow-red-500/10'
                : 'border border-neon-red/30 text-neon-red bg-neon-red/5 hover:bg-neon-red/10'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            {showResetConfirm ? 'Konfirmasi Hapus Semua?' : 'Hapus Semua Data'}
          </button>
        </div>
        
        {showResetConfirm && (
          <p className="text-[10px] text-neon-red flex items-center gap-1.5 justify-center mt-1 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" /> Peringatan: Tindakan ini tidak dapat dibatalkan!
          </p>
        )}
      </div>

      {/* System Details */}
      <div className="glass-panel border-slate-800/80 rounded-2xl p-5 space-y-3 text-xs text-slate-500">
        <div className="flex items-center space-x-2 text-slate-400 font-bold mb-1">
          <ShieldCheck className="w-4 h-4 text-neon-emerald" />
          <span>Informasi Aplikasi</span>
        </div>
        <div className="flex justify-between border-b border-slate-800/50 pb-2">
          <span>Versi Aplikasi</span>
          <span className="font-semibold text-slate-400">1.0.0 (Vite React)</span>
        </div>
        <div className="flex justify-between border-b border-slate-800/50 pb-2">
          <span>CSS Framework</span>
          <span className="font-semibold text-slate-400">Tailwind CSS v4 (Terbaru 2026)</span>
        </div>
        <div className="flex justify-between border-b border-slate-800/50 pb-2">
          <span>AI Vision Engine</span>
          <span className="font-semibold text-slate-400">MediaPipe Tasks Vision v0.10+</span>
        </div>
        <div className="flex justify-between pb-1">
          <span>Keamanan Data</span>
          <span className="font-semibold text-slate-400">100% Offline (Local Storage)</span>
        </div>
      </div>
    </div>
  );
}
export default Settings;
