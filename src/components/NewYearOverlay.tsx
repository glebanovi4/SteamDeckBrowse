import React from 'react';

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7 + (i % 5) * 1.4) % 98}%`,
  size: i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 3,
  duration: `${9 + (i % 7) * 2.2}s`,
  delay: `${-(i * 0.9)}s`,
  opacity: i % 3 === 0 ? 0.8 : 0.48,
}));

const GARLAND_BULBS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  color: ['#00D4FF', '#FF4D6D', '#FFD166', '#2EC4B6'][i % 4],
  delay: `${(i % 6) * 0.35}s`,
}));

export const NewYearOverlay: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {/* Subtle festive top garland strip */}
      <div className="flex w-full items-start justify-around border-t-2 border-[#FFD166]/20 px-4">
        {GARLAND_BULBS.map((bulb) => (
          <span
            key={bulb.id}
            className="deck-garland-bulb h-2 w-2 rounded-full"
            style={{
              marginTop: bulb.id % 2 === 0 ? '2px' : '6px',
              backgroundColor: bulb.color,
              boxShadow: `0 0 10px ${bulb.color}, 0 0 18px ${bulb.color}`,
              animationDelay: bulb.delay,
            }}
          />
        ))}
      </div>

      {/* Gentle falling snowflakes */}
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="deck-snow absolute top-0 rounded-full bg-white"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            boxShadow: '0 0 6px rgba(255,255,255,0.75)',
          }}
        />
      ))}
    </div>
  );
};
