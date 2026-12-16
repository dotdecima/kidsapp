import React from 'react';

export type PipMood = 'happy' | 'excited' | 'listening' | 'cheering' | 'dancing';

interface PipMascotProps {
  mood?: PipMood;
  size?: number;
  onClick?: () => void;
}

export const PipMascot: React.FC<PipMascotProps> = ({ mood = 'happy', size = 112, onClick }) => {
  const isDancing = mood === 'dancing' || mood === 'cheering';
  const isExcited = mood === 'excited' || mood === 'cheering' || mood === 'dancing';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Pip the Bear"
      className={isDancing ? 'anim-dance' : ''}
      style={{
        width: size,
        height: size,
        padding: 0,
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <svg viewBox="0 0 140 140" width={size} height={size} aria-hidden="true">
        {/* Soft shadow */}
        <ellipse cx="70" cy="130" rx="38" ry="7" fill="rgba(29, 53, 87, 0.12)" />

        {/* Ears */}
        <circle cx="34" cy="36" r="20" fill="#D98A4E" />
        <circle cx="34" cy="36" r="11" fill="#FFD1A9" />
        <circle cx="106" cy="36" r="20" fill="#D98A4E" />
        <circle cx="106" cy="36" r="11" fill="#FFD1A9" />

        {/* Body / Tummy */}
        <ellipse cx="70" cy="108" rx="34" ry="26" fill="#E39A62" />
        <ellipse cx="70" cy="111" rx="21" ry="16" fill="#FFE6CC" />

        {/* Star badge on tummy */}
        <path
          d="M70 100 L72.8 106.2 L79.5 107 L74.5 111.5 L76 118 L70 114.6 L64 118 L65.5 111.5 L60.5 107 L67.2 106.2 Z"
          fill="#FFB703"
        />

        {/* Paws (raised when cheering/dancing!) */}
        <g transform={isExcited ? 'translate(0, -14) rotate(-18 32 95)' : ''}>
          <ellipse cx="32" cy="98" rx="13" ry="10" fill="#D98A4E" />
          <ellipse cx="32" cy="98" rx="7" ry="5" fill="#FFD1A9" />
        </g>
        <g transform={isExcited ? 'translate(0, -14) rotate(18 108 95)' : ''}>
          <ellipse cx="108" cy="98" rx="13" ry="10" fill="#D98A4E" />
          <ellipse cx="108" cy="98" rx="7" ry="5" fill="#FFD1A9" />
        </g>

        {/* Head */}
        <circle cx="70" cy="64" r="42" fill="#E39A62" />

        {/* Rosy cheeks */}
        <ellipse cx="42" cy="72" rx="8" ry="5" fill="#FF8FA3" opacity="0.6" />
        <ellipse cx="98" cy="72" rx="8" ry="5" fill="#FF8FA3" opacity="0.6" />

        {/* Muzzle */}
        <ellipse cx="70" cy="74" rx="20" ry="15" fill="#FFE6CC" />

        {/* Eyes */}
        {isExcited ? (
          <>
            <path d="M47 58 Q53 50 59 58" fill="none" stroke="#1D3557" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M81 58 Q87 50 93 58" fill="none" stroke="#1D3557" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="53" cy="56" r="6" fill="#1D3557" />
            <circle cx="55" cy="54" r="2.2" fill="#FFFFFF" />
            <circle cx="87" cy="56" r="6" fill="#1D3557" />
            <circle cx="89" cy="54" r="2.2" fill="#FFFFFF" />
          </>
        )}

        {/* Nose */}
        <ellipse cx="70" cy="68" rx="7" ry="5" fill="#4A2C2A" />
        <ellipse cx="68.5" cy="66.8" rx="2.2" ry="1.2" fill="#FFFFFF" opacity="0.5" />

        {/* Mouth */}
        {isExcited ? (
          <path d="M58 75 Q70 90 82 75 Z" fill="#FB6F54" stroke="#4A2C2A" strokeWidth="2.5" strokeLinejoin="round" />
        ) : mood === 'listening' ? (
          <circle cx="70" cy="79" r="5" fill="#FB6F54" stroke="#4A2C2A" strokeWidth="2.5" />
        ) : (
          <path d="M60 76 Q70 85 80 76" fill="none" stroke="#4A2C2A" strokeWidth="3.5" strokeLinecap="round" />
        )}

        {/* Sparkles around Pip when cheering */}
        {isExcited && (
          <>
            <text x="10" y="30" fontSize="18">✨</text>
            <text x="114" y="28" fontSize="18">⭐</text>
          </>
        )}
      </svg>
    </button>
  );
};
