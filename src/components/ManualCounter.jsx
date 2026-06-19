import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Award, CheckCircle, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { playTone, playSuccessSound } from '../utils/soundSynth';

export function ManualCounter({ onSessionComplete, voiceFeedback }) {
  const [count, setCount] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [ripples, setRipples] = useState([]);
  const timerRef = useRef(null);

  const { speakCount, voiceEnabled, setVoiceEnabled } = voiceFeedback;

  // Handle timer ticks
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive]);

  const handleTap = (e) => {
    // Start session on first tap if not already active
    if (!isActive && count === 0) {
      setIsActive(true);
    }

    const newCount = count + 1;
    setCount(newCount);

    // Play count feedback
    playTone(550 + newCount * 10, 'sine', 0.12, 0.15); // Synthesize rising tone
    speakCount(newCount);

    // Create ripple effect at coordinate
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newRipple = {
      id: Date.now() + Math.random(),
      x,
      y,
    };
    
    setRipples((prev) => [...prev, newRipple]);

    // Remove ripple after animation finishes
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1000);
  };

  const handleStartStop = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setCount(0);
    setSeconds(0);
    setRipples([]);
  };

  const handleFinish = () => {
    setIsActive(false);
    if (count > 0) {
      playSuccessSound();
      onSessionComplete(count, seconds, 'manual');
      handleReset();
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Estimate calories: 0.55 kcal per rep + passive workout time
  const estimatedCalories = Math.round((count * 0.55 + seconds * 0.05) * 10) / 10;

  return (
    <div className="flex flex-col items-center justify-between min-h-[calc(100vh-12rem)] py-4 max-w-md mx-auto">
      {/* Title & Info */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-emerald">
          TAP COUNTER
        </h2>
        <p className="text-sm text-slate-400 px-4">
          💡 Tips: Letakkan ponsel di lantai dan ketuk tombol dengan **dagu** Anda setiap kali turun push-up.
        </p>
      </div>

      {/* Main Counter Pad */}
      <div className="relative my-8">
        {/* Pulsing neon background glow */}
        <div className={`absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/20 to-emerald-500/20 blur-2xl transition-all duration-1000 ${isActive ? 'scale-110 opacity-100 animate-pulse-slow' : 'scale-90 opacity-40'}`} />
        
        {/* Interactive Pad Button */}
        <button
          onClick={handleTap}
          className="relative w-64 h-64 md:w-72 md:h-72 rounded-full glass-card border border-slate-700/50 flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden transition-all duration-150 active:scale-95 focus:outline-none focus:ring-2 focus:ring-neon-cyan/50"
        >
          {/* Ripple particles render */}
          {ripples.map((ripple) => (
            <span
              key={ripple.id}
              className="absolute bg-neon-cyan/25 rounded-full pointer-events-none animate-ripple"
              style={{
                left: ripple.x,
                top: ripple.y,
              }}
            />
          ))}

          {/* Label status */}
          <span className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-1">
            {isActive ? 'Latihan Aktif' : 'Ketuk untuk Mulai'}
          </span>

          {/* Rep count */}
          <span className="text-8xl font-black font-display text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-300 drop-shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            {count}
          </span>

          <span className="text-xs tracking-wider text-slate-400 font-semibold mt-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-neon-cyan animate-pulse" />
            REPS
          </span>
        </button>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-2 gap-4 w-full px-6 mb-8">
        <div className="glass-panel rounded-2xl p-4 text-center border border-slate-800/80">
          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">WAKTU</p>
          <p className="text-3xl font-bold font-display text-slate-200 mt-1">{formatTime(seconds)}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4 text-center border border-slate-800/80">
          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">EST. KALORI</p>
          <p className="text-3xl font-bold font-display text-neon-emerald mt-1">{estimatedCalories} <span className="text-sm font-sans font-normal text-slate-500">kcal</span></p>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center gap-4 w-full px-6">
        <button
          onClick={handleReset}
          disabled={count === 0 && seconds === 0}
          className="flex-1 py-3 px-4 rounded-xl glass-panel border border-slate-800 hover:bg-slate-800/50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 font-medium transition flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" /> Reset
        </button>

        <button
          onClick={handleStartStop}
          className={`flex-1 py-3 px-4 rounded-xl font-bold transition flex items-center justify-center gap-2 ${
            isActive
              ? 'bg-slate-800 hover:bg-slate-700 text-amber-500 border border-amber-500/20'
              : 'bg-gradient-to-r from-neon-cyan to-neon-emerald text-slate-950 hover:brightness-110 shadow-lg shadow-cyan-500/10'
          }`}
        >
          {isActive ? 'Pause' : <><Play className="w-4 h-4 fill-current" /> Mulai</>}
        </button>

        <button
          onClick={handleFinish}
          disabled={count === 0}
          className="flex-1 py-3 px-4 rounded-xl bg-neon-emerald text-slate-950 font-bold hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/10 transition flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" /> Selesai
        </button>
      </div>

      {/* Voice Toggle Settings */}
      <div className="flex items-center gap-2 mt-6">
        <button
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          className={`flex items-center gap-2 text-xs py-1.5 px-3 rounded-full border transition ${voiceEnabled ? 'border-neon-emerald/30 bg-neon-emerald/5 text-neon-emerald' : 'border-slate-800 text-slate-500'}`}
        >
          {voiceEnabled ? (
            <><Volume2 className="w-3.5 h-3.5" /> Suara Aktif</>
          ) : (
            <><VolumeX className="w-3.5 h-3.5" /> Suara Senyap</>
          )}
        </button>
      </div>
    </div>
  );
}
export default ManualCounter;
