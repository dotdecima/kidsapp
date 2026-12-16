import React, { useState } from 'react';
import type { WordItem } from '../data/curriculum';
import { PipMascot } from './PipMascot';
import { soundEngine } from '../audio/soundEngine';

interface ToyboxRoomProps {
  allWords: WordItem[];
  unlockedIds: string[];
  onBack: () => void;
}

export const ToyboxRoom: React.FC<ToyboxRoomProps> = ({ allWords, unlockedIds, onBack }) => {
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
    <div className="game-panel">
      <div className="game-header-row">
        <button type="button" id="toybox-back-btn" className="icon-pill-btn" onClick={onBack}>
          ⬅ Home
        </button>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--ink-primary)',
          }}
        >
          🧸 My Toybox ({unlockedIds.length} / {allWords.length})
        </div>
        <div style={{ width: 90 }} />
      </div>

      <div className="pip-host-row">
        <PipMascot mood={activeId ? 'cheering' : 'happy'} size={94} />
        <div className="speech-bubble">
          <span>Tap your toys to make them dance and sing!</span>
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
