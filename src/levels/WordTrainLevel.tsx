import React, { useEffect, useState, useCallback } from 'react';
import type { WordItem } from '../data/curriculum';
import { TeacherHost, type TeacherMood, type TeacherProfile } from '../components/TeacherHost';
import { soundEngine } from '../audio/soundEngine';

interface WordTrainLevelProps {
  teacherProfile: TeacherProfile;
  words: WordItem[];
  onEarnStar: (word: WordItem) => void;
  onRoundComplete: (unlockedWord: WordItem) => void;
}

const ROUND_SIZE = 4;
const CARRIAGE_NOTES = [523.25, 587.33, 659.25];

export const WordTrainLevel: React.FC<WordTrainLevelProps> = ({
  teacherProfile,
  words,
  onEarnStar,
  onRoundComplete,
}) => {
  const cvcOnly = words.filter((w) => w.letters.length === 3);
  const [wordIdx, setWordIdx] = useState(0);
  const [stepInRound, setStepInRound] = useState(0);
  const [tappedCount, setTappedCount] = useState(0);
  const [blended, setBlended] = useState(false);
  const [teacherMood, setTeacherMood] = useState<TeacherMood>('happy');

  const currentWord = cvcOnly[wordIdx % cvcOnly.length];

  const announceStart = useCallback(() => {
    setTeacherMood('happy');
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

    if (idx <= tappedCount) {
      soundEngine.playNote(CARRIAGE_NOTES[idx % CARRIAGE_NOTES.length], 0.28, 0, 'triangle', 0.22);
      const letter = currentWord.letters[idx];
      soundEngine.playVoiceClip(`phoneme_${letter}`, currentWord.phoneticParts[idx] || letter);

      if (idx === tappedCount) {
        const nextCount = tappedCount + 1;
        setTappedCount(nextCount);
        if (nextCount === currentWord.letters.length) {
          setTeacherMood('excited');
          window.setTimeout(() => {
            soundEngine.playVoiceClip('train_blend', 'All aboard! Tap Choo Choo to blend the word!');
          }, 620);
        }
      }
    } else {
      soundEngine.playGentleNudge();
    }
  };

  const handleBlend = () => {
    if (blended) return;
    setBlended(true);
    setTeacherMood('cheering');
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
    <div className="lesson-stage">
      <div className="teacher-stage-top">
        <TeacherHost
          profile={teacherProfile}
          mood={teacherMood}
          size={138}
          onClick={() => soundEngine.playVoiceClip(`word_${currentWord.id}`, currentWord.word)}
        />
        <div className="teacher-prompt-pill">
          <span>
            {blended
              ? `🚂 ${currentWord.word.toUpperCase()}!`
              : readyToBlend
              ? 'Tap Choo-Choo!'
              : 'Tap the glowing letter!'}
          </span>
          <button
            type="button"
            id="level3-hear-word-btn"
            aria-label="Hear word"
            className="toy-btn toy-btn-sky"
            style={{ padding: '6px 14px', fontSize: '1.05rem', borderRadius: 16 }}
            onClick={() => soundEngine.playVoiceClip(`word_${currentWord.id}`, currentWord.word)}
          >
            🔊
          </button>
        </div>
      </div>

      <div className="train-track-stage">
        <div
          className={blended ? 'anim-dance' : ''}
          style={{
            fontSize: blended ? '5.8rem' : '3.6rem',
            lineHeight: 1,
            opacity: blended ? 1 : 0.45,
            transition: 'all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
          role="img"
          aria-label={currentWord.word}
        >
          {currentWord.emoji}
        </div>

        <div className={`train-row ${blended ? 'coupled' : ''}`}>
          <div className="train-engine" aria-hidden="true">
            <div className="train-chimney" />
            <span>🚂</span>
            <div className="carriage-wheels">
              <span className="wheel" />
              <span className="wheel" />
            </div>
          </div>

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

        <div style={{ minHeight: 72, display: 'flex', alignItems: 'center', marginTop: 10 }}>
          {readyToBlend && !blended && (
            <button
              type="button"
              id="train-blend-btn"
              className="toy-btn toy-btn-coral"
              style={{ fontSize: '1.45rem', padding: '16px 32px', animation: 'gentlePulse 1.2s ease-in-out infinite' }}
              onClick={handleBlend}
            >
              🚂 CHOO-CHOO! BLEND!
            </button>
          )}
          {blended && (
            <div
              className="show-word-big anim-bounce"
              style={{ fontSize: '3rem', padding: '8px 34px', border: `4px solid ${currentWord.color}` }}
            >
              {currentWord.word}
            </div>
          )}
        </div>
      </div>

      <div className="lesson-subbar">
        <div className="round-dots" aria-label={`Progress: ${stepInRound} of ${ROUND_SIZE}`}>
          {Array.from({ length: ROUND_SIZE }).map((_, idx) => (
            <span key={idx} className={`round-dot ${idx < stepInRound ? 'filled' : ''}`}>
              {idx < stepInRound ? '⭐' : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
