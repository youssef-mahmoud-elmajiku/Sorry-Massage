import React, { useState, useRef, useEffect } from 'react';
import { Fingerprint, Heart, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

export default function BookCover({ onUnlock }) {
  const [name, setName] = useState('');
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [errorNotice, setErrorNotice] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const scanIntervalRef = useRef(null);
  const soundTickCounter = useRef(0);

  // Normalize name check for "Amina" / "أمينة"
  const isAmina = name.trim().toLowerCase().includes('امين') || 
                  name.trim().toLowerCase().includes('أمين') || 
                  name.trim().toLowerCase().includes('amina') ||
                  name.trim().length >= 2; // Allow affectionate entry

  const startScan = (e) => {
    // Prevent default touch behaviours like context menu / text selection
    if (e) {
      if (e.cancelable && e.type === 'touchstart') {
        // e.preventDefault();
      }
    }

    if (!name.trim()) {
      setErrorNotice('من فضلكِ اكتبي اسمكِ أولاً لتأكيد فتح الكتاب');
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      return;
    }

    setErrorNotice('');
    setIsScanning(true);
    sounds.init();
    sounds.playHeartbeat();

    let current = 0;
    soundTickCounter.current = 0;

    if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);

    scanIntervalRef.current = setInterval(() => {
      current += 3.5;
      soundTickCounter.current++;

      if (soundTickCounter.current % 4 === 0) {
        sounds.playScanTick(400 + current * 4);
        if (navigator.vibrate) navigator.vibrate(35);
      }

      if (current >= 100) {
        clearInterval(scanIntervalRef.current);
        setScanProgress(100);
        handleScanComplete();
      } else {
        setScanProgress(Math.min(current, 99));
      }
    }, 45);
  };

  const cancelScan = () => {
    if (isUnlocked) return;
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setIsScanning(false);
    if (scanProgress > 0 && scanProgress < 100) {
      setScanProgress(0);
      setErrorNotice('الرجاء الاستمرار بالضغط على مستشعر البصمة حتى يكتمل الفحص (ثانيتان)');
    }
  };

  const handleScanComplete = () => {
    setIsUnlocked(true);
    sounds.playSuccessChime();
    if (navigator.vibrate) navigator.vibrate([100, 80, 200, 100, 300]);

    // Romantic celebratory confetti
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#f43f5e', '#fb7185', '#fda4af', '#f59e0b', '#d97706'],
    });

    setTimeout(() => {
      onUnlock(name.trim() || 'أمينة');
    }, 1200);
  };

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, []);

  return (
    <div className="relative z-10 w-full max-w-md mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[90vh]">
      {/* 3D Book Container */}
      <div
        className={`relative w-full rounded-2xl p-6 sm:p-8 transition-all duration-1000 transform preserve-3d ${
          isUnlocked ? 'scale-105 opacity-0 rotate-y-[-40deg]' : 'scale-100 opacity-100'
        }`}
        style={{
          background: 'linear-gradient(145deg, #2a0918 0%, #17040d 100%)',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 35px rgba(225, 29, 72, 0.25), inset 0 0 30px rgba(0, 0, 0, 0.8)',
          border: '2px solid rgba(212, 175, 55, 0.35)',
        }}
      >
        {/* Leather spine effect on left */}
        <div className="absolute top-0 right-0 w-4 h-full bg-gradient-to-l from-black/60 to-transparent rounded-r-2xl pointer-events-none" />
        <div className="absolute top-0 left-0 w-3 h-full bg-gradient-to-r from-amber-600/30 to-transparent rounded-l-2xl pointer-events-none" />

        {/* Golden Ornamental Corner Frames */}
        <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-amber-400/60 rounded-tl-sm pointer-events-none" />
        <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-amber-400/60 rounded-tr-sm pointer-events-none" />
        <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-amber-400/60 rounded-bl-sm pointer-events-none" />
        <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-amber-400/60 rounded-br-sm pointer-events-none" />

        {/* Red Bookmark Ribbon */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-12 bg-gradient-to-b from-rose-700 to-rose-900 shadow-md rounded-b-md border-b-4 border-amber-400/80 flex items-end justify-center pb-1">
          <Heart className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse" />
        </div>

        {/* Book Header / Seal */}
        <div className="text-center mt-4 mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-500/20 via-rose-900/40 to-black/80 border border-amber-400/40 shadow-inner mb-4 animate-float">
            <Lock className="w-7 h-7 text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
          </div>

          {/* Book Titles */}
          <h1 className="font-playfair text-2xl sm:text-3xl font-bold tracking-wider gold-text mb-1 drop-shadow-md">
            Memories Never To Be Forgotten
          </h1>
          <p className="font-amiri text-lg text-rose-200/90 tracking-wide font-semibold">
            ذكريات لا تُنسى مهما طال الزمان
          </p>

          <div className="w-32 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent mx-auto my-4" />
        </div>

        {/* Name Verification Input */}
        <div className="mb-6 space-y-2">
          <label className="block text-right text-xs sm:text-sm font-medium text-rose-200/80">
            أدخلي اسمكِ لتوثيق الهوية وفتح الكتاب:
          </label>
          <div className="relative">
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorNotice('');
              }}
              placeholder="اكتبي اسمكِ هنا (مثال: أمينة)"
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-rose-900/60 text-rose-100 placeholder-rose-400/40 text-center text-base font-semibold focus:outline-none focus:border-amber-400/80 focus:ring-2 focus:ring-amber-400/20 transition-all duration-300"
              dir="auto"
            />
            {name.trim() && (
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
              </div>
            )}
          </div>
          {isAmina && name.trim() && (
            <p className="text-center text-xs text-amber-300/90 font-medium animate-pulse">
              ✨ مرحباً بكِ يا أمينة، مفتاح هذا الكتاب ينبض لأجلكِ وحدكِ
            </p>
          )}
        </div>

        {/* Biometric Fingerprint Scanner */}
        <div className="flex flex-col items-center justify-center my-4">
          <div className="relative flex items-center justify-center">
            {/* Progress Circular SVG */}
            <svg className="w-32 h-32 -rotate-90 transform" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="rgba(225, 29, 72, 0.2)"
                strokeWidth="5"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke={isUnlocked ? '#10b981' : '#f59e0b'}
                strokeWidth="5"
                fill="none"
                strokeDasharray="326.7"
                strokeDashoffset={326.7 - (326.7 * scanProgress) / 100}
                strokeLinecap="round"
                className="transition-all duration-75"
              />
            </svg>

            {/* Glowing Sensor Pad */}
            <button
              onMouseDown={startScan}
              onMouseUp={cancelScan}
              onMouseLeave={cancelScan}
              onTouchStart={startScan}
              onTouchEnd={cancelScan}
              onTouchCancel={cancelScan}
              disabled={isUnlocked}
              className={`absolute w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 select-none cursor-pointer overflow-hidden ${
                isScanning
                  ? 'bg-rose-950/80 border-2 border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.6)] scale-95'
                  : 'bg-black/60 border-2 border-rose-800/60 hover:border-amber-400/60 shadow-[0_0_20px_rgba(225,29,72,0.3)] hover:scale-105'
              }`}
            >
              {/* Laser beam sweeping effect while scanning */}
              {isScanning && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-300 to-transparent animate-laser shadow-[0_0_12px_#f59e0b]" />
              )}

              {/* Fingerprint icon */}
              <Fingerprint
                className={`w-12 h-12 transition-all duration-300 ${
                  isUnlocked
                    ? 'text-emerald-400 scale-110 drop-shadow-[0_0_15px_#10b981]'
                    : isScanning
                    ? 'text-amber-300 scale-105 animate-pulse'
                    : 'text-rose-400/80 group-hover:text-rose-300'
                }`}
              />

              {isScanning && (
                <span className="text-[10px] text-amber-200 font-mono mt-0.5 font-bold">
                  {Math.round(scanProgress)}%
                </span>
              )}
            </button>
          </div>

          {/* Scanner Instructions */}
          <div className="mt-4 text-center">
            <p className="text-sm font-semibold text-rose-200">
              {isUnlocked
                ? 'تم التحقق بنجاح! جاري فتح الكتاب...'
                : isScanning
                ? 'جاري فحص البصمة... استمري بالضغط'
                : 'اضغطي مطولاً بإصبعكِ على البصمة لفتح الكتاب'}
            </p>
            <p className="text-xs text-rose-400/60 mt-1">
              (Touch & Hold Fingerprint Scanner)
            </p>
          </div>
        </div>

        {/* Error / Notice message */}
        {errorNotice && (
          <div className="mt-2 p-2.5 rounded-lg bg-rose-950/80 border border-rose-600/50 text-rose-200 text-xs text-center font-medium animate-bounce">
            {errorNotice}
          </div>
        )}

        {/* Footer note */}
        <div className="mt-6 pt-4 border-t border-rose-900/30 text-center flex items-center justify-center gap-1.5 text-xs text-rose-400/50">
          <Sparkles className="w-3.5 h-3.5 text-amber-400/70" />
          <span>كتاب إلكتروني صُنع خصيصاً بمشاعر صادقة واعتذار من القلب</span>
        </div>
      </div>
    </div>
  );
}

