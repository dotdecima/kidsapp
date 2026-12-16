import React, { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

export type TeacherMood = 'happy' | 'excited' | 'listening' | 'cheering' | 'dancing' | 'waving';

export interface TeacherProfile {
  mode: 'maya' | 'parent';
  parentName: string;
  parentPhotoUrl?: string;
}

interface TeacherHostProps {
  profile: TeacherProfile;
  mood?: TeacherMood;
  size?: number;
  onClick?: () => void;
}

export const TeacherHost: React.FC<TeacherHostProps> = ({
  profile,
  mood = 'happy',
  size = 176,
  onClick,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    return soundEngine.subscribeSpeaking(setIsSpeaking);
  }, []);

  // Natural gentle eye blink for illustrated Teacher Maya
  useEffect(() => {
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 150);
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  const isCelebrating = mood === 'cheering' || mood === 'dancing' || mood === 'excited';
  const isWaving = mood === 'waving' || mood === 'happy';
  const useParentPhoto = profile.mode === 'parent' && Boolean(profile.parentPhotoUrl);

  if (useParentPhoto && profile.parentPhotoUrl) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={profile.parentName || 'Parent Teacher'}
        className={`teacher-host-btn ${mood === 'dancing' ? 'anim-dance' : isCelebrating ? 'anim-bounce' : ''}`}
        style={{ width: size + 24, height: size + 24 }}
      >
        <div className={`parent-teacher-stage ${isSpeaking ? 'speaking' : ''} ${isCelebrating ? 'cheering' : ''}`}>
          {/* Animated celebratory sparkles / waving hand */}
          <span className="teacher-hand-left" aria-hidden="true">
            {isCelebrating ? '👏' : isWaving ? '👋' : '💛'}
          </span>
          <span className="teacher-hand-right" aria-hidden="true">
            {isCelebrating ? '🌟' : isSpeaking ? '💬' : '✨'}
          </span>

          <div
            className="parent-photo-ring"
            style={{
              width: size,
              height: size,
            }}
          >
            <img
              src={profile.parentPhotoUrl}
              alt={profile.parentName || 'Parent Teacher'}
              className="parent-photo-img"
            />
          </div>

          <div className="teacher-name-tag">{profile.parentName || 'Mum / Dad'}</div>
        </div>
      </button>
    );
  }

  // Illustrated Animated Human Presenter: "Teacher Maya" (Ms. Rachel / CBeebies style!)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Teacher Maya"
      className={`teacher-host-btn ${mood === 'dancing' ? 'anim-dance' : isCelebrating ? 'anim-bounce' : ''}`}
      style={{ width: size + 16, height: size + 16 }}
    >
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" className="teacher-svg">
        {/* Warm sunlit halo behind Teacher Maya (pulses softly when speaking) */}
        <circle
          cx="100"
          cy="102"
          r="86"
          fill="#FFF4CC"
          stroke={isSpeaking ? '#FFB703' : '#FFE49E'}
          strokeWidth={isSpeaking ? '7' : '4'}
          className={isSpeaking ? 'halo-pulse' : ''}
        />

        {/* Back hair (warm dark brown bun + soft waves) */}
        <circle cx="100" cy="40" r="24" fill="#4A2E2B" />
        <ellipse cx="100" cy="84" rx="54" ry="52" fill="#4A2E2B" />

        {/* Friendly yellow headband (like a cheerful TV presenter!) */}
        <path d="M52 72 Q100 32 148 72" fill="none" stroke="#FF5D8F" strokeWidth="10" strokeLinecap="round" />

        {/* Shoulders / Bright Teal Presenter Top */}
        <path d="M40 182 Q52 136 100 136 Q148 136 160 182 Z" fill="#2EC4B6" />
        {/* Cheerful yellow collar & star pin */}
        <path d="M78 138 Q100 154 122 138" fill="none" stroke="#FFFBF2" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M126 154 L128.4 159.2 L134 159.8 L129.8 163.5 L131 169 L126 166.1 L121 169 L122.2 163.5 L118 159.8 L123.6 159.2 Z"
          fill="#FFB703"
        />

        {/* Neck */}
        <rect x="88" y="122" width="24" height="22" rx="10" fill="#F2BE96" />

        {/* Ears */}
        <circle cx="52" cy="94" r="10" fill="#F2BE96" />
        <circle cx="148" cy="94" r="10" fill="#F2BE96" />

        {/* Face */}
        <ellipse cx="100" cy="92" rx="46" ry="44" fill="#F9CAA3" />

        {/* Soft fringe / hair bangs */}
        <path d="M54 78 Q72 44 108 54 Q134 48 146 78 Q128 60 100 62 Q72 60 54 78 Z" fill="#4A2E2B" />

        {/* Warm rosy cheeks */}
        <ellipse cx="68" cy="103" rx="9" ry="5.5" fill="#FF8FA3" opacity="0.55" />
        <ellipse cx="132" cy="103" rx="9" ry="5.5" fill="#FF8FA3" opacity="0.55" />

        {/* Expressive Eyebrows */}
        <path
          d={isCelebrating ? 'M68 72 Q78 65 88 71' : 'M68 75 Q78 70 88 74'}
          fill="none"
          stroke="#4A2E2B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d={isCelebrating ? 'M112 71 Q122 65 132 72' : 'M112 74 Q122 70 132 75'}
          fill="none"
          stroke="#4A2E2B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Eyes (blink naturally or happy-arch when cheering!) */}
        {isBlinking ? (
          <>
            <path d="M70 89 Q78 93 86 89" fill="none" stroke="#1D3557" strokeWidth="4" strokeLinecap="round" />
            <path d="M114 89 Q122 93 130 89" fill="none" stroke="#1D3557" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : isCelebrating ? (
          <>
            <path d="M70 90 Q78 80 86 90" fill="none" stroke="#1D3557" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M114 90 Q122 80 130 90" fill="none" stroke="#1D3557" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="78" cy="88" r="6.5" fill="#1D3557" />
            <circle cx="80.5" cy="85.5" r="2.4" fill="#FFFFFF" />
            <circle cx="122" cy="88" r="6.5" fill="#1D3557" />
            <circle cx="124.5" cy="85.5" r="2.4" fill="#FFFFFF" />
          </>
        )}

        {/* Cute friendly nose */}
        <path d="M97 96 Q100 101 103 96" fill="none" stroke="#D1946B" strokeWidth="3" strokeLinecap="round" />

        {/* Animated Lip-Syncing Mouth! */}
        {isSpeaking ? (
          <g className="teacher-mouth-talk">
            <ellipse cx="100" cy="112" rx="13" ry="9" fill="#E05A5A" stroke="#7A2828" strokeWidth="2.5" />
            <path d="M91 108 Q100 112 109 108" fill="#FFFFFF" />
          </g>
        ) : isCelebrating ? (
          <path d="M84 107 Q100 126 116 107 Z" fill="#E05A5A" stroke="#7A2828" strokeWidth="2.5" strokeLinejoin="round" />
        ) : (
          <path d="M86 108 Q100 120 114 108" fill="none" stroke="#7A2828" strokeWidth="4" strokeLinecap="round" />
        )}

        {/* Waving or Clapping Hands! */}
        <g className={isWaving || isCelebrating ? 'teacher-wave-hand' : ''}>
          <circle cx="34" cy="144" r="14" fill="#F9CAA3" stroke="#E0A57C" strokeWidth="2.5" />
          <text x="22" y="151" fontSize="22">{isCelebrating ? '👏' : '👋'}</text>
        </g>

        {isCelebrating && (
          <>
            <text x="150" y="48" fontSize="24">✨</text>
            <text x="18" y="48" fontSize="24">⭐</text>
          </>
        )}
      </svg>
    </button>
  );
};
