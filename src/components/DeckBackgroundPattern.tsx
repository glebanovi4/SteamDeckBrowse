import React from 'react';

/**
 * Subtle, semi-transparent Steam Deck / controller geometric pattern layered
 * behind the Speed Dial workspace. Uses a tiled inline SVG pattern plus
 * ultra-soft electric-blue radial lighting.
 */
export const DeckBackgroundPattern: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050811]"
      aria-hidden="true"
    >
      {/* Ambient dark-blue gradient field */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 18%, rgba(58,134,255,0.16) 0%, rgba(11,19,43,0.72) 52%, rgba(5,8,11,1) 100%)',
        }}
      />
      <div
        className="absolute -bottom-32 left-1/2 h-[380px] w-[780px] -translate-x-1/2 rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.35) 0%, transparent 70%)',
        }}
      />

      {/* Softly tiled Steam Deck controller glyphs & geometric vectors */}
      <div className="absolute -inset-8 animate-deck-drift opacity-[0.14]">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="deck-glyph-pattern"
              width="220"
              height="180"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-10)"
            >
              {/* Subtle handheld deck silhouette */}
              <g transform="translate(20, 24)" stroke="#00D4FF" strokeWidth="1.2" fill="none">
                <rect x="0" y="0" width="66" height="32" rx="9" />
                <rect x="16" y="6" width="34" height="20" rx="2.5" strokeOpacity="0.65" />
                {/* D-pad */}
                <path d="M8 10v6M5 13h6" strokeLinecap="round" />
                {/* ABXY buttons */}
                <circle cx="58" cy="10" r="1.2" fill="#00D4FF" stroke="none" />
                <circle cx="61" cy="13" r="1.2" fill="#00D4FF" stroke="none" />
                <circle cx="55" cy="13" r="1.2" fill="#00D4FF" stroke="none" />
                <circle cx="58" cy="16" r="1.2" fill="#00D4FF" stroke="none" />
                {/* Trackpads */}
                <rect x="7" y="19" width="6" height="6" rx="1.2" strokeOpacity="0.55" />
                <rect x="53" y="19" width="6" height="6" rx="1.2" strokeOpacity="0.55" />
              </g>

              {/* Geometric Steam-inspired crank / node ring */}
              <g transform="translate(152, 54)" stroke="#3A86FF" strokeWidth="1.2" fill="none">
                <circle cx="0" cy="0" r="14" strokeOpacity="0.65" />
                <circle cx="0" cy="0" r="5" />
                <circle cx="-18" cy="12" r="3.2" />
                <line x1="-15" y1="10" x2="-4" y2="3" strokeOpacity="0.7" />
              </g>

              {/* Floating diamond / hexagon grid accents */}
              <g transform="translate(106, 128)" stroke="#00D4FF" strokeWidth="1.1" fill="none" strokeOpacity="0.7">
                <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" />
                <circle cx="0" cy="0" r="2" fill="#3A86FF" stroke="none" />
              </g>

              {/* Minimal thumbstick glyph */}
              <g transform="translate(42, 134)" stroke="#3A86FF" strokeWidth="1.1" fill="none" strokeOpacity="0.6">
                <circle cx="0" cy="0" r="9" />
                <circle cx="0" cy="0" r="4" />
                <path d="M-16 0h4M12 0h4M0-16v4M0 12v4" strokeLinecap="round" strokeOpacity="0.45" />
              </g>

              {/* Tiny crosshair dots */}
              <g stroke="#00D4FF" strokeWidth="1" strokeOpacity="0.45">
                <path d="M128 24v8M124 28h8" />
                <path d="M196 146v6M193 149h6" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#deck-glyph-pattern)" />
        </svg>
      </div>

      {/* Subtle hairline dot vignette for edge contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,8,11,0.5) 0%, rgba(5,8,11,0.08) 38%, rgba(5,8,11,0.68) 100%)',
        }}
      />
    </div>
  );
};
