import React, { useState, useEffect } from 'react';

export default function InteractiveHearts() {
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const handleClick = (e) => {
      // Don't spawn hearts if clicking buttons or inputs
      if (e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) {
        return;
      }

      const id = Date.now() + Math.random();
      const x = e.clientX;
      const y = e.clientY;
      const size = Math.floor(Math.random() * 14) + 16;
      const rotation = Math.floor(Math.random() * 40) - 20;

      const newHeart = { id, x, y, size, rotation };
      setHearts((prev) => [...prev.slice(-15), newHeart]);

      setTimeout(() => {
        setHearts((prev) => prev.filter((h) => h.id !== id));
      }, 1400);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-1000 ease-out animate-heart-rise"
          style={{
            left: `${h.x}px`,
            top: `${h.y}px`,
            width: `${h.size}px`,
            height: `${h.size}px`,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-full h-full fill-rose-500 text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]"
            style={{ transform: `rotate(${h.rotation}deg)` }}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  );
}

