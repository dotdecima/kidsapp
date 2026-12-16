import React, { useState } from 'react';
import type { WordItem } from '../data/curriculum';
import { TeacherHost, type TeacherProfile } from './TeacherHost';
import { soundEngine } from '../audio/soundEngine';

interface ToyboxRoomProps {
  teacherProfile: TeacherProfile;
  allWords: WordItem[];
  unlockedIds: string[];
}

export const ToyboxRoom: React.FC<ToyboxRoomProps> = ({ teacherProfile, allWords, unlockedIds }) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleToyTap = (item: WordItem) => {
    setActiveId(item.id);
    soundEngine.playCue(item.soundCue);
    window.setTimeout(() => {
      if (item.isCustom) {
        soundEngine.playVoiceClip(`word_${item.id}`, item.funPhrase, item.customAudioDataUrl);
      } else {
        soundEngine.playClipSequence([
          { key: `word_${item.id}`, fallback: item.word },
          { key: `phrase_${item.id}`, fallback: item.funPhrase },
        ]);
      }
    }, 220);
    window.setTimeout(() => {
      setActiveId((prev) => (prev === item.id ? null : prev));
    }, 1100);
  };

  return (
    <div className="lesson-stage">
      <div className="teacher-stage-top">
        <TeacherHost profile={teacherProfile} mood={activeId ? 'cheering' : 'happy'} size={126} />
        <div className="teacher-prompt-pill">
          <span>🧸 My Toybox ({unlockedIds.length} / {allWords.length})</span>
        </div>
      </div>

      <div className="toybox-grid">
        {allWords.map((item) => {
          const isUnlocked = unlockedIds.includes(item.id);
          const isBouncing = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              id={`toy-${item.id}`}
              disabled={!isUnlocked}
              className={`toy-shelf-item ${!isUnlocked ? 'locked' : ''} ${isBouncing ? 'anim-bounce' : ''}`}
              style={
                isUnlocked
                  ? {
                      background: item.bgTint,
                      border: `4px solid ${item.color}`,
                    }
                  : undefined
              }
              onClick={() => isUnlocked && handleToyTap(item)}
            >
              <span
                style={{ fontSize: '3.6rem', lineHeight: 1 }}
                className={isBouncing ? 'anim-dance' : ''}
                role="img"
                aria-label={isUnlocked ? item.word : 'Locked toy'}
              >
                {isUnlocked ? item.emoji : '🎁'}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.45rem',
                  fontWeight: 700,
                  color: 'var(--ink-primary)',
                }}
              >
                {isUnlocked ? item.word : '???'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
