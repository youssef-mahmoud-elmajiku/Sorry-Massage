import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, RotateCcw, Stars, Flower2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

export default function FinalMessage({ onRestart }) {
  useEffect(() => {
    sounds.playSuccessChime();

    // Multi-stage confetti celebration
    const duration = 3.5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 30 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#f43f5e', '#fb7185', '#f59e0b', '#ec4899', '#ffffff'],
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#f43f5e', '#fb7185', '#f59e0b', '#ec4899', '#ffffff'],
      });
    }, 280);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-10 flex flex-col items-center justify-center min-h-[85vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="w-full rounded-3xl parchment-texture border-2 border-amber-500/50 p-6 sm:p-12 text-center relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)]"
        style={{
          boxShadow: '0 30px 70px rgba(0,0,0,0.9), 0 0 45px rgba(225,29,72,0.35)',
        }}
      >
        {/* Glowing radial ambient center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Golden corner flourishes */}
        <div className="absolute top-4 left-4 w-10 h-10 border-t-2 border-l-2 border-amber-400/80 rounded-tl-sm pointer-events-none" />
        <div className="absolute top-4 right-4 w-10 h-10 border-t-2 border-r-2 border-amber-400/80 rounded-tr-sm pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-10 h-10 border-b-2 border-l-2 border-amber-400/80 rounded-bl-sm pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-10 h-10 border-b-2 border-r-2 border-amber-400/80 rounded-br-sm pointer-events-none" />

        {/* 3D Glowing Heart Centerpiece */}
        <motion.div
          animate={{
            scale: [1, 1.12, 1],
            rotate: [0, 3, -3, 0],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative inline-flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-rose-500 via-rose-700 to-amber-700 border-2 border-amber-300 shadow-[0_0_35px_rgba(244,63,94,0.6)] mb-6 cursor-pointer"
          onClick={() => {
            sounds.playHeartbeat();
            confetti({ particleCount: 40, spread: 60, origin: { y: 0.4 } });
          }}
        >
          <Heart className="w-12 h-12 sm:w-14 sm:h-14 text-white fill-white drop-shadow-md" />
          <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
        </motion.div>

        {/* The Exact Final Message Required */}
        <div className="space-y-4 my-4">
          <span className="inline-block px-3.5 py-1 rounded-full bg-amber-950/60 border border-amber-400/40 text-amber-300 font-semibold text-xs tracking-wider">
            THE FINAL PROMISE
          </span>

          {/* English Final Quote */}
          <h2 className="font-playfair text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide gold-text leading-tight px-2">
            "Memories will not stop here, but they will grow bigger and bigger."
          </h2>

          <div className="w-40 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto my-4" />

          {/* Arabic Romantic Translation and Message */}
          <p className="font-amiri text-xl sm:text-2xl text-rose-100 font-bold leading-relaxed px-2">
            الذكريات لن تتوقف هنا أبداً، بل ستكبر وتتسع وتزداد جمالاً يوماً بعد يوم...
          </p>

          <p className="font-cairo text-sm sm:text-base text-rose-200/80 leading-relaxed max-w-lg mx-auto mt-2">
            كل لحظة قادمة هتكون فرصة جديدة لأرسم ضحكة على وشكِ، وأعوّضكِ عن أي دمعة نزلت من عينيكِ. مكانتكِ في قلبي محفوظة ومش هتتغير.
          </p>
        </div>

        {/* Golden Promise Badge */}
        <div className="mt-8 p-4 rounded-2xl bg-black/40 border border-amber-400/30 max-w-md mx-auto text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-amber-300 text-xs font-bold">
            <Stars className="w-4 h-4" />
            <span>عهد لا ينتهي</span>
            <Stars className="w-4 h-4" />
          </div>
          <p className="font-amiri text-base sm:text-lg text-rose-100 font-semibold">
            يا رب تكون سنتكِ الجديدة كلها راحة وسعادة يا أمينة ❤️
          </p>
        </div>

        {/* Action Controls */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => {
              sounds.playPageTurn();
              onRestart();
            }}
            className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-rose-800 to-rose-950 border border-amber-500/50 text-rose-100 hover:text-white hover:border-amber-400 hover:scale-105 active:scale-95 transition-all text-sm font-bold shadow-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-amber-300" />
            <span>إعادة تصفّح الكتاب من البداية</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

