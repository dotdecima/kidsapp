import React, { useEffect } from 'react';
import { TeacherHost, type TeacherProfile } from './TeacherHost';
import type { WordItem } from '../data/curriculum';
import { soundEngine } from '../audio/soundEngine';

interface DancePartyProps {
  teacherProfile: TeacherProfile;
  unlockedWord?: WordItem | null;
  starsEarned: number;
  onContinue: () => void;
  onOpenToybox: () => void;
}

const CONFETTI_COLORS = ['#FFB703', '#FB6F54', '#2EC4B6', '#219EBC', '#FF5D8F', '#52B788'];

export const DanceParty: React.FC<DancePartyProps> = ({
  teacherProfile,
  unlockedWord,
  starsEarned,
  onContinue,
  onOpenToybox,
}) => {
  useEffect(() => {
    soundEngine.playPartyFanfare();
    const timer = window.setTimeout(() => {
      if (unlockedWord && !unlockedWord.isCustom) {
        soundEngine.playClipSequence([
          { key: 'party_yay', fallback: 'Hooray! Super star! Dance party!' },
          { key: `word_${unlockedWord.id}`, fallback: unlockedWord.word },
        ]);
      } else {
        soundEngine.playVoiceClip('party_yay', 'Hooray! Super star! Dance party!');
      }
    }, 550);
    return () => window.clearTimeout(timer);
  }, [unlockedWord]);

  return (
    <div className="party-overlay" role="dialog" aria-modal="true" aria-label="Dance Party Celebration">
      <div className="party-card">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 5.8) % 98}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${(i % 6) * 0.35}s`,
              animationDuration: `${1.8 + (i % 4) * 0.45}s`,
            }}
          />
        ))}

        <div style={{ fontSize: '2.1rem', fontFamily: 'var(--font-display)', fontWeight: 700, color: '#d97706' }}>
          🎉 Super Star! 🎉
        </div>

        <TeacherHost profile={teacherProfile} mood="dancing" size={146} onClick={() => soundEngine.playPartyFanfare()} />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#ffffff',
            padding: '10px 22px',
            borderRadius: 999,
            boxShadow: '0 5px 0 #f2d06b',
            fontFamily: 'var(--font-display)',
            fontSize: '1.35rem',
            fontWeight: 700,
          }}
        >
          <span>⭐ +{starsEarned} Stars!</span>
        </div>

        {unlockedWord && (
          <div
            style={{
              background: unlockedWord.bgTint,
              border: `4px solid ${unlockedWord.color}`,
              borderRadius: 26,
              padding: '12px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span style={{ fontSize: '3.2rem' }} className="anim-bounce">
              {unlockedWord.emoji}
            </span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4a6280' }}>NEW TOY!</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>
                {unlockedWord.word}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
          <button type="button" id="party-continue-btn" className="toy-btn toy-btn-meadow" onClick={onContinue}>
            ▶ Play More!
          </button>
          <button type="button" id="party-toybox-btn" className="toy-btn toy-btn-sunny" onClick={onOpenToybox}>
            🧸 Toybox
          </button>
        </div>
      </div>
    </div>
  );
};
