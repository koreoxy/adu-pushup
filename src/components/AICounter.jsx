import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, AlertCircle, RefreshCw, Volume2, VolumeX, CheckCircle, Play, Pause } from 'lucide-react';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { calculateAngle, checkPosture } from '../utils/poseUtils';
import { playTone, playSuccessSound, playFailSound, playCountdownBeep } from '../utils/soundSynth';

export function AICounter({ onSessionComplete, voiceFeedback }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [modelLoading, setModelLoading] = useState(true);
  const [modelError, setModelError] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  
  const [count, setCount] = useState(0);
  const [isDown, setIsDown] = useState(false);
  const [currentAngle, setCurrentAngle] = useState(180);
  const [postureFeedback, setPostureFeedback] = useState("Posisikan tubuh Anda di depan kamera");
  const [postureIsGood, setPostureIsGood] = useState(true);
  
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  
  const { speak, speakCount, voiceEnabled, setVoiceEnabled } = voiceFeedback;
  
  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(null);
  const timerRef = useRef(null);
  const lastStateChangeRef = useRef(Date.now());
  const lastSpeakTimeRef = useRef(Date.now());

  // Thresholds for pushups
  const ANGLE_DOWN = 95;  // Threshold for going down
  const ANGLE_UP = 160;   // Threshold for fully pushing up
  
  // Track elapsed time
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

  // Load MediaPipe Model
  useEffect(() => {
    let active = true;
    async function loadModel() {
      try {
        setModelLoading(true);
        setModelError(null);
        
        // Resolve files from public CDN (faster & reliable)
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.15/wasm"
        );
        
        if (!active) return;

        const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });

        if (!active) return;
        landmarkerRef.current = poseLandmarker;
        setModelLoading(false);
      } catch (err) {
        console.error("Failed to load Pose Landmarker:", err);
        if (active) {
          setModelError("Gagal memuat modul AI. Pastikan koneksi internet stabil.");
          setModelLoading(false);
        }
      }
    }

    loadModel();

    return () => {
      active = false;
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, []);

  // Control Camera Access
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        stopCamera();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: "user" 
        },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setCameraActive(true);
          setIsActive(true); // Auto-start session
        };
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError("Izin kamera ditolak atau kamera tidak ditemukan.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    setIsActive(false);
    setCameraActive(false);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    // Clear canvas
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Process Video Frames
  useEffect(() => {
    if (!cameraActive || !landmarkerRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let lastVideoTime = -1;

    const predict = () => {
      if (!video || video.paused || video.ended) {
        requestRef.current = requestAnimationFrame(predict);
        return;
      }

      // Synchronize drawing sizes
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const now = performance.now();
      if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        
        try {
          const results = landmarkerRef.current.detectForVideo(video, now);
          
          // Clear and Redraw background video frame mirrored for natural feel
          ctx.save();
          ctx.scale(-1, 1);
          ctx.translate(-canvas.width, 0);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          ctx.restore();

          if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0];
            
            // Map landmarks for easy calculation
            // MediaPipe pose landmark indices:
            // 11: left shoulder, 12: right shoulder
            // 13: left elbow, 14: right elbow
            // 15: left wrist, 16: right wrist
            // 23: left hip, 24: right hip
            // 27: left ankle, 28: right ankle
            const lShoulder = landmarks[11];
            const rShoulder = landmarks[12];
            const lElbow = landmarks[13];
            const rElbow = landmarks[14];
            const lWrist = landmarks[15];
            const rWrist = landmarks[16];
            const lHip = landmarks[23];
            const rHip = landmarks[24];
            const lAnkle = landmarks[27];
            const rAnkle = landmarks[28];

            // Determine which side is visible (higher visibility score)
            // Or average them if both are visible.
            const leftVisible = lShoulder.visibility > 0.5 && lElbow.visibility > 0.5 && lWrist.visibility > 0.5;
            const rightVisible = rShoulder.visibility > 0.5 && rElbow.visibility > 0.5 && rWrist.visibility > 0.5;

            let elbowAngle = 180;
            let activeShoulder = null;
            let activeElbow = null;
            let activeWrist = null;
            let activeHip = null;
            let activeAnkle = null;

            if (leftVisible && rightVisible) {
              const leftAngle = calculateAngle(lShoulder, lElbow, lWrist);
              const rightAngle = calculateAngle(rShoulder, rElbow, rWrist);
              elbowAngle = (leftAngle + rightAngle) / 2;
              
              // We'll draw the side with higher average screen coordinate
              activeShoulder = lShoulder;
              activeElbow = lElbow;
              activeWrist = lWrist;
              activeHip = lHip;
              activeAnkle = lAnkle;
            } else if (leftVisible) {
              elbowAngle = calculateAngle(lShoulder, lElbow, lWrist);
              activeShoulder = lShoulder;
              activeElbow = lElbow;
              activeWrist = lWrist;
              activeHip = lHip;
              activeAnkle = lAnkle;
            } else if (rightVisible) {
              elbowAngle = calculateAngle(rShoulder, rElbow, rWrist);
              activeShoulder = rShoulder;
              activeElbow = rElbow;
              activeWrist = rWrist;
              activeHip = rHip;
              activeAnkle = rAnkle;
            }

            setCurrentAngle(Math.round(elbowAngle));

            // State Machine for counting pushups
            if (activeShoulder && activeElbow && activeWrist) {
              // 1. Check Posture
              const posture = checkPosture(activeShoulder, activeHip, activeAnkle);
              setPostureIsGood(posture.isGood);
              
              if (!posture.isGood) {
                setPostureFeedback(posture.feedback);
                // Throttle posture warnings to not spam speech synthesis
                const nowTime = Date.now();
                if (nowTime - lastSpeakTimeRef.current > 4000) {
                  speak(posture.feedback);
                  playFailSound();
                  lastSpeakTimeRef.current = nowTime;
                }
              } else {
                setPostureFeedback("Gerakan stabil. Teruskan!");
              }

              // 2. Count Logic
              const nowTime = Date.now();
              if (!isDown && elbowAngle < ANGLE_DOWN) {
                // User went down
                setIsDown(true);
                playTone(400, 'sine', 0.1, 0.1); // Low confirmation click
                lastStateChangeRef.current = nowTime;
              } else if (isDown && elbowAngle > ANGLE_UP) {
                // User pushed up completely
                // Ensure there is at least 300ms gap to avoid accidental tremors
                if (nowTime - lastStateChangeRef.current > 300) {
                  setIsDown(false);
                  setCount(prev => {
                    const newCount = prev + 1;
                    playTone(660, 'sine', 0.15, 0.15); // High beep
                    speakCount(newCount);
                    return newCount;
                  });
                }
              }
            }

            // Draw Skeleton Overlay (Mirrored coordinates to match flipped image)
            drawSkeleton(ctx, landmarks, canvas.width, canvas.height);
          } else {
            setPostureFeedback("Harap sejajarkan seluruh tubuh Anda di kamera (profil samping adalah yang terbaik)");
          }
        } catch (error) {
          console.error("Pose detection frame loop error:", error);
        }
      }

      requestRef.current = requestAnimationFrame(predict);
    };

    requestRef.current = requestAnimationFrame(predict);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [cameraActive, isDown]);

  // Render skeleton lines on canvas
  const drawSkeleton = (ctx, landmarks, width, height) => {
    // Helper to mirror coordinate X
    const getX = (lm) => (1 - lm.x) * width;
    const getY = (lm) => lm.y * height;

    const drawPoint = (lm, color = '#10b981', r = 5) => {
      if (lm.visibility < 0.5) return;
      ctx.beginPath();
      ctx.arc(getX(lm), getY(lm), r, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    };

    const drawSegment = (lm1, lm2, color = 'rgba(255, 255, 255, 0.6)', lineWidth = 2) => {
      if (lm1.visibility < 0.5 || lm2.visibility < 0.5) return;
      ctx.beginPath();
      ctx.moveTo(getX(lm1), getY(lm1));
      ctx.lineTo(getX(lm2), getY(lm2));
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    };

    // Draw active bones
    // Shoulders, Hips, Knees, Ankles, Arms
    // Left side
    drawSegment(landmarks[11], landmarks[13], '#06b6d4', 3); // Shoulder to Elbow
    drawSegment(landmarks[13], landmarks[15], '#06b6d4', 3); // Elbow to Wrist
    drawSegment(landmarks[11], landmarks[23], '#10b981', 3); // Shoulder to Hip
    drawSegment(landmarks[23], landmarks[25], '#10b981', 3); // Hip to Knee
    drawSegment(landmarks[25], landmarks[27], '#10b981', 3); // Knee to Ankle

    // Right side
    drawSegment(landmarks[12], landmarks[14], '#06b6d4', 3);
    drawSegment(landmarks[14], landmarks[16], '#06b6d4', 3);
    drawSegment(landmarks[12], landmarks[24], '#10b981', 3);
    drawSegment(landmarks[24], landmarks[26], '#10b981', 3);
    drawSegment(landmarks[26], landmarks[28], '#10b981', 3);

    // Connecting shoulders and hips
    drawSegment(landmarks[11], landmarks[12], '#ffffff', 2);
    drawSegment(landmarks[23], landmarks[24], '#ffffff', 2);

    // Draw joint dots
    const keypoints = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
    keypoints.forEach(idx => {
      const isElbow = idx === 13 || idx === 14;
      const isPostureBad = !postureIsGood && (idx === 23 || idx === 24);
      const color = isElbow ? '#06b6d4' : (isPostureBad ? '#ef4444' : '#10b981');
      drawPoint(landmarks[idx], color, isElbow ? 8 : 6);
    });

    // Draw elbow angle texts
    [13, 14].forEach(idx => {
      const lm = landmarks[idx];
      if (lm.visibility > 0.5) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Orbitron';
        ctx.fillText(`${currentAngle}°`, getX(lm) + 12, getY(lm) - 5);
      }
    });
  };

  const handleFinish = () => {
    stopCamera();
    if (count > 0) {
      playSuccessSound();
      onSessionComplete(count, seconds, 'ai');
      setCount(0);
      setSeconds(0);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const estimatedCalories = Math.round((count * 0.55 + seconds * 0.05) * 10) / 10;

  if (modelLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <RefreshCw className="w-12 h-12 text-neon-cyan animate-spin" />
        <p className="text-slate-400 font-medium">Memuat model deteksi pose AI...</p>
        <span className="text-xs text-slate-500">Pertama kali memuat membutuhkan waktu sekitar 10MB data.</span>
      </div>
    );
  }

  if (modelError) {
    return (
      <div className="glass-panel border-neon-red/30 rounded-2xl p-6 text-center max-w-md mx-auto space-y-4">
        <AlertCircle className="w-12 h-12 text-neon-red mx-auto" />
        <h3 className="text-lg font-bold text-slate-200">Error Model</h3>
        <p className="text-sm text-slate-400">{modelError}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto py-2 px-4">
      {/* Video Feed (Takes 2 cols on lg) */}
      <div className="lg:col-span-2 flex flex-col items-center space-y-4">
        <div className="relative w-full aspect-video glass-panel rounded-2xl overflow-hidden border border-slate-800/80 flex items-center justify-center">
          {/* Webcam Element (Hidden but active) */}
          <video
            ref={videoRef}
            className="hidden"
            playsInline
            muted
          />

          {/* Draw skeletal canvas overlay */}
          <canvas
            ref={canvasRef}
            className="w-full h-full object-cover scale-x-1"
          />

          {/* Idle Camera Placeholder */}
          {!cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 space-y-4 z-10">
              <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                <Camera className="w-8 h-8" />
              </div>
              <div className="text-center space-y-1">
                <h4 className="font-bold text-slate-200">Kamera Non-Aktif</h4>
                <p className="text-xs text-slate-500 px-8">Aktifkan kamera untuk deteksi tubuh otomatis</p>
              </div>
              <button
                onClick={startCamera}
                className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-emerald text-slate-950 font-bold hover:brightness-110 shadow-lg shadow-cyan-500/10 transition"
              >
                Mulai Kamera
              </button>
              {cameraError && (
                <p className="text-xs text-neon-red mt-2 px-4 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {cameraError}
                </p>
              )}
            </div>
          )}

          {/* Form Feedback Overlay Banner */}
          {cameraActive && (
            <div className={`absolute top-4 left-4 right-4 py-2.5 px-4 rounded-xl backdrop-blur-md border text-center text-sm font-bold flex items-center justify-center gap-2 z-10 transition-colors ${
              postureIsGood 
                ? 'bg-slate-900/85 border-neon-emerald/30 text-neon-emerald' 
                : 'bg-neon-red/15 border-neon-red/30 text-neon-red form-warning-pulse'
            }`}>
              {!postureIsGood && <AlertCircle className="w-4 h-4" />}
              {postureFeedback}
            </div>
          )}

          {/* Elbow angle badge */}
          {cameraActive && (
            <div className="absolute bottom-4 left-4 py-1.5 px-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-semibold font-display text-slate-300 z-10">
              Sudut: <span className="text-neon-cyan">{currentAngle}°</span>
            </div>
          )}

          {/* Reps overlay (Giant on-screen indicator) */}
          {cameraActive && (
            <div className="absolute bottom-4 right-4 w-20 h-20 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center z-10">
              <span className="text-3xl font-black font-display text-neon-emerald leading-none">{count}</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Reps</span>
            </div>
          )}
        </div>

        {/* Live posture guide instructions */}
        <div className="glass-panel border-slate-800/80 rounded-2xl p-4 w-full text-xs text-slate-400 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-300">📌 Panduan Deteksi Kamera:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Posisikan kamera di samping tubuh Anda (sudut menyamping ±45° atau 90° adalah yang terbaik).</li>
            <li>Pastikan seluruh tubuh Anda dari kepala hingga pergelangan kaki terlihat dalam bingkai kamera.</li>
            <li>Lakukan push-up dengan menurunkan dada hingga lengan membentuk siku &lt; 95°, lalu dorong ke atas hingga tegak lurus.</li>
          </ul>
        </div>
      </div>

      {/* Stats Panel (Takes 1 col on lg) */}
      <div className="flex flex-col justify-between space-y-6">
        <div className="glass-panel border-slate-800/80 rounded-3xl p-6 space-y-6">
          <div className="text-center pb-4 border-b border-slate-800">
            <h3 className="text-xs uppercase tracking-widest font-black text-slate-500">Hitungan Sesi AI</h3>
            <div className="text-7xl font-black font-display text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.2)] mt-2">
              {count}
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">REPS TERDETEKSI</p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Waktu Latihan</p>
              <p className="text-2xl font-bold font-display text-slate-200 mt-0.5">{formatTime(seconds)}</p>
            </div>

            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Estimasi Kalori</p>
              <p className="text-2xl font-bold font-display text-neon-emerald mt-0.5">{estimatedCalories} <span className="text-xs font-sans text-slate-500 font-normal">kcal</span></p>
            </div>

            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Status Deteksi</p>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold mt-1.5 ${
                isDown 
                  ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/20' 
                  : 'bg-slate-800 text-slate-400 border border-slate-700/50'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isDown ? 'bg-neon-cyan animate-ping' : 'bg-slate-500'}`} />
                {isDown ? 'Turun (Down)' : 'Naik (Up)'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="space-y-3">
          {cameraActive && (
            <button
              onClick={handleFinish}
              disabled={count === 0}
              className="w-full py-3.5 px-4 rounded-xl bg-neon-emerald text-slate-950 font-bold hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/10 transition flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" /> Selesai & Simpan Sesi
            </button>
          )}

          {cameraActive ? (
            <button
              onClick={stopCamera}
              className="w-full py-3 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800/80 text-slate-300 font-semibold transition flex items-center justify-center gap-2"
            >
              <CameraOff className="w-4 h-4" /> Matikan Kamera
            </button>
          ) : (
            <button
              onClick={startCamera}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-emerald text-slate-950 font-bold hover:brightness-110 shadow-lg shadow-cyan-500/10 transition flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" /> Hubungkan Kamera
            </button>
          )}

          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-full border transition ${voiceEnabled ? 'border-neon-emerald/30 bg-neon-emerald/5 text-neon-emerald' : 'border-slate-800 text-slate-500'}`}
            >
              {voiceEnabled ? (
                <><Volume2 className="w-3.5 h-3.5" /> Suara Aktif</>
              ) : (
                <><VolumeX className="w-3.5 h-3.5" /> Suara Senyap</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default AICounter;
