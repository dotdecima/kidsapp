import React, { useEffect, useState, useCallback } from 'react';
import type { WordItem } from '../data/curriculum';
import { PipMascot, type PipMood } from '../components/PipMascot';
import { soundEngine } from '../audio/soundEngine';

interface WordTrainLevelProps {
  words: WordItem[];
  onEarnStar: (word: WordItem) => void;
  onRoundComplete: (unlockedWord: WordItem) => void;
  onBack: () => void;
}

const ROUND_SIZE = 4;
const CARRIAGE_NOTES = [523.25, 587.33, 659.25];

export const WordTrainLevel: React.FC<WordTrainLevelProps> = ({
  words,
  onEarnStar,
  onRoundComplete,
  onBack,
}) => {
  const cvcOnly = words.filter((w) => w.letters.length === 3);
  const [wordIdx, setWordIdx] = useState(0);
  const [stepInRound, setStepInRound] = useState(0);
  const [tappedCount, setTappedCount] = useState(0);
  const [blended, setBlended] = useState(false);
  const [pipMood, setPipMood] = useState<PipMood>('happy');

  const currentWord = cvcOnly[wordIdx % cvcOnly.length];

  const announceStart = useCallback(() => {
    setPipMood('happy');
    soundEngine.playNote(440, 0.16, 0, 'triangle', 0.14);
    soundEngine.playVoiceClip('train_tap', 'Tap each train carriage to hear the sounds!');
  }, []);

  useEffect(() => {
    setTappedCount(0);
    setBlended(false);
    const t = window.setTimeout(announceStart, 260);
    return () => window.clearTimeout(t);
  }, [wordIdx, announceStart]);

  const handleCarriageTap = (idx: number) => {
    if (blended) return;

    // Allow tapping the next glowing carriage (or re-tapping an already tapped carriage)
    if (idx <= tappedCount) {
      soundEngine.playNote(CARRIAGE_NOTES[idx % CARRIAGE_NOTES.length], 0.28, 0, 'triangle', 0.22);
      const letter = currentWord.letters[idx];
      soundEngine.playVoiceClip(`phoneme_${letter}`, currentWord.phoneticParts[idx] || letter);

      if (idx === tappedCount) {
        const nextCount = tappedCount + 1;
        setTappedCount(nextCount);
        if (nextCount === currentWord.letters.length) {
          setPipMood('excited');
          window.setTimeout(() => {
            soundEngine.playVoiceClip('train_blend', 'All aboard! Tap Choo Choo to blend the word!');
          }, 620);
        }
      }
    } else {
      // Gentle nudge toward the glowing carriage
      soundEngine.playGentleNudge();
    }
  };

  const handleBlend = () => {
    if (blended) return;
    setBlended(true);
    setPipMood('cheering');
    soundEngine.playTrainWhistle();
    window.setTimeout(() => {
      soundEngine.playCue(currentWord.soundCue);
      soundEngine.playClipSequence([
        { key: `word_${currentWord.id}`, fallback: currentWord.word },
        { key: `phrase_${currentWord.id}`, fallback: currentWord.funPhrase },
      ]);
    }, 520);

    onEarnStar(currentWord);

    const nextStep = stepInRound + 1;
    setStepInRound(nextStep);

    window.setTimeout(() => {
      if (nextStep >= ROUND_SIZE) {
        setStepInRound(0);
        onRoundComplete(currentWord);
      }
      setWordIdx((i) => (i + 1) % cvcOnly.length);
    }, 2800);
  };

  const readyToBlend = tappedCount >= currentWord.letters.length;

  return (
    <div className="game-panel">
      <div className="game-header-row">
        <button type="button" id="level3-back-btn" className="icon-pill-btn" onClick={onBack}>
          ⬅ Home
        </button>

        <div className="round-dots" aria-label={`Progress: ${stepInRound} of ${ROUND_SIZE}`}>
          {Array.from({ length: ROUND_SIZE }).map((_, idx) => (
            <span key={idx} className={`round-dot ${idx < stepInRound ? 'filled' : ''}`}>
              {idx < stepInRound ? '⭐' : ''}
            </span>
          ))}
        </div>

        <button
          type="button"
          id="level3-hear-word-btn"
          className="toy-btn toy-btn-sky"
          style={{ padding: '10px 18px', fontSize: '1.05rem' }}
          onClick={() => soundEngine.playVoiceClip(`word_${currentWord.id}`, currentWord.word)}
        >
          🔊 Hear Word
        </button>
      </div>

      <div className="pip-host-row">
        <PipMascot
          mood={pipMood}
          size={102}
          onClick={() => soundEngine.playVoiceClip(`word_${currentWord.id}`, currentWord.word)}
        />
        <div className="speech-bubble">
          <span>
            {blended
              ? `🚂 ${currentWord.word.toUpperCase()}! ${currentWord.funPhrase}`
              : readyToBlend
              ? 'All aboard! Tap Choo-Choo to blend!'
              : 'Tap the glowing carriage!'}
          </span>
        </div>
      </div>

      {/* Animated Train Track Stage */}
      <div className="train-track-stage">
        {/* Visual Preview Pops Out When Blended (and soft peek before to anchor meaning!) */}
        <div
          className={blended ? 'anim-dance' : ''}
          style={{
            fontSize: blended ? '6.2rem' : '3.8rem',
            lineHeight: 1,
            opacity: blended ? 1 : 0.45,
            transition: 'all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
            filter: blended ? 'drop-shadow(0 12px 16px rgba(29, 53, 87, 0.18))' : 'none',
          }}
          role="img"
          aria-label={currentWord.word}
        >
          {currentWord.emoji}
        </div>

        <div className={`train-row ${blended ? 'coupled' : ''}`}>
          {/* Red Locomotive Engine */}
          <div className="train-engine" aria-hidden="true">
            <div className="train-chimney" />
            <span>🚂</span>
            <div className="carriage-wheels">
              <span className="wheel" />
              <span className="wheel" />
            </div>
          </div>

          {/* 3 Letter Carriages */}
          {currentWord.letters.map((letter, idx) => {
            const isTapped = idx < tappedCount;
            const isNext = idx === tappedCount && !blended;

            return (
              <button
                key={`${currentWord.id}-${idx}`}
                type="button"
                id={`train-carriage-${idx}`}
                className={`train-carriage ${isNext ? 'active-next' : ''} ${isTapped || blended ? 'tapped' : ''}`}
                onClick={() => handleCarriageTap(idx)}
              >
                <span className="carriage-letter">{letter}</span>
                <div className="carriage-wheels" aria-hidden="true">
                  <span className="wheel" />
                  <span className="wheel" />
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ minHeight: 74, display: 'flex', alignItems: 'center', marginTop: 14 }}>
          {readyToBlend && !blended && (
            <button
              type="button"
              id="train-blend-btn"
              className="toy-btn toy-btn-coral"
              style={{ fontSize: '1.5rem', padding: '18px 34px', animation: 'gentlePulse 1.2s ease-in-out infinite' }}
              onClick={handleBlend}
            >
              🚂 CHOO-CHOO! BLEND!
            </button>
          )}
          {blended && (
            <div
              className="show-word-big anim-bounce"
              style={{ fontSize: '3.2rem', padding: '8px 34px', border: `4px solid ${currentWord.color}` }}
            >
              {currentWord.word}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
