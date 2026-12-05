import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Music, Sparkles } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function SoundBar({ onOpenAdmin }) {
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const toggleMusic = () => {
    sounds.init();
    const playing = sounds.toggleAmbientMusic();
    setIsPlayingMusic(playing);
  };

  const toggleMute = () => {
    sounds.isMuted = !sounds.isMuted;
    setIsMuted(sounds.isMuted);
    if (sounds.isMuted && isPlayingMusic) {
      sounds.toggleAmbientMusic(false);
      setIsPlayingMusic(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between backdrop-blur-md bg-black/30 border-b border-rose-950/40">
      {/* Brand / Title indicator */}
      <div className="flex items-center gap-2 text-rose-300/80 text-sm font-medium">
        <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
        <span className="font-playfair tracking-wide hidden sm:inline">Memories Never To Be Forgotten</span>
        <span className="font-amiri text-rose-200">ذكريات لا تُنسى</span>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        {/* Ambient Romantic Music Button */}
        <button
          onClick={toggleMusic}
          title={isPlayingMusic ? "إيقاف الموسيقى الهادئة" : "تشغيل موسيقى رومانسية هادئة"}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all duration-300 border ${
            isPlayingMusic
              ? 'bg-rose-900/60 text-rose-100 border-rose-500/60 shadow-[0_0_12px_rgba(244,63,94,0.4)] animate-pulse'
              : 'bg-black/40 text-rose-300/70 border-rose-900/40 hover:bg-rose-950/40 hover:text-rose-200'
          }`}
        >
          <Music className={`w-3.5 h-3.5 ${isPlayingMusic ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
          <span className="hidden xs:inline">{isPlayingMusic ? 'موسيقى تعمل' : 'موسيقى'}</span>
        </button>

        {/* Mute SFX */}
        <button
          onClick={toggleMute}
          title={isMuted ? "تشغيل المؤثرات الصوتية" : "كتم الصوت"}
          className="p-1.5 rounded-full bg-black/40 text-rose-300/70 border border-rose-900/40 hover:bg-rose-950/40 hover:text-rose-200 transition-colors"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Upload portal / Admin Access button */}
        <button
          onClick={onOpenAdmin}
          title="موقع رفع الصور وإدارة الذكريات"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-gradient-to-r from-amber-900/40 to-rose-900/40 border border-amber-600/40 text-amber-200 hover:border-amber-400 hover:text-amber-100 transition-all shadow-sm"
        >
          <span className="font-semibold text-amber-300">📸</span>
          <span className="font-cairo font-medium">موقع رفع الصور</span>
        </button>
      </div>
    </header>
  );
}

