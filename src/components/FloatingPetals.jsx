import React, { useMemo } from 'react';

export default function FloatingPetals() {
  const petals = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: `${(i * 5.5 + Math.random() * 5) % 96}%`,
      animationDuration: `${7 + (i % 6) * 2}s`,
      animationDelay: `${(i * 0.7) % 8}s`,
      size: 14 + (i % 4) * 6,
      opacity: 0.35 + (i % 3) * 0.18,
      rotation: Math.random() * 360,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-rose-950/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-950/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-950/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Floating Rose Petals */}
      {petals.map((p) => (
        <div
          key={p.id}
          className="petal"
          style={{
            left: p.left,
            animationDuration: p.animationDuration,
            animationDelay: p.animationDelay,
            opacity: p.opacity,
            width: `${p.size}px`,
            height: `${p.size * 1.3}px`,
          }}
        >
          <svg
            viewBox="0 0 30 40"
            className="w-full h-full fill-rose-600/70 drop-shadow-[0_2px_4px_rgba(225,29,72,0.4)]"
            style={{ transform: `rotate(${p.rotation}deg)` }}
          >
            <path d="M15 0 C25 10 30 25 15 40 C0 25 5 10 15 0 Z" />
          </svg>
        </div>
      ))}
    </div>
  );
}

