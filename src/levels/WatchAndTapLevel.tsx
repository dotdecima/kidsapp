import React, { useEffect, useState, useCallback } from 'react';
import type { WordItem } from '../data/curriculum';
import { PipMascot, type PipMood } from '../components/PipMascot';
import { soundEngine } from '../audio/soundEngine';

interface WatchAndTapLevelProps {
  words: WordItem[];
  onEarnStar: (word: WordItem) => void;
  onRoundComplete: (unlockedWord: WordItem) => void;
  onBack: () => void;
}

const ROUND_SIZE = 4;

export const WatchAndTapLevel: React.FC<WatchAndTapLevelProps> = ({
  words,
  onEarnStar,
  onRoundComplete,
  onBack,
}) => {
  const [index, setIndex] = useState(0);
  const [stepInRound, setStepInRound] = useState(0);
  const [alive, setAlive] = useState(false);
  const [autoShow, setAutoShow] = useState(true);
  const [pipMood, setPipMood] = useState<PipMood>('happy');

  const currentWord = words[index % words.length];

  const introduceWord = useCallback((item: WordItem) => {
    setPipMood('happy');
    soundEngine.playNote(523.25, 0.2, 0, 'triangle', 0.16);
    if (item.isCustom) {
      soundEngine.playVoiceClip(`word_${item.id}`, `Look! ${item.word}! Tap ${item.word}!`, item.customAudioDataUrl);
    } else {
      soundEngine.playVoiceClip(`intro_${item.id}`, `Look! ${item.word}! Tap ${item.word}!`);
    }
  }, []);

  useEffect(() => {
    setAlive(false);
    const t = window.setTimeout(() => {
      introduceWord(currentWord);
    }, 280);
    return () => window.clearTimeout(t);
  }, [currentWord, introduceWord]);

  // Gentle auto-show nudge if child watches passively like YouTube Kids
  useEffect(() => {
    if (!autoShow || alive) return;
    const nudge = window.setTimeout(() => {
      if (currentWord.isCustom) {
        soundEngine.playVoiceClip(`word_${currentWord.id}`, `Tap ${currentWord.word}!`, currentWord.customAudioDataUrl);
      } else {
        soundEngine.playVoiceClip(`intro_${currentWord.id}`, `Tap ${currentWord.word}!`);
      }
    }, 6800);
    return () => window.clearTimeout(nudge);
  }, [autoShow, alive, currentWord]);

  const handleCardTap = () => {
    if (alive) {
      // Replay the silly joy animation when tapped again
      soundEngine.playCue(currentWord.soundCue);
      if (currentWord.isCustom) {
        soundEngine.playVoiceClip(`word_${currentWord.id}`, currentWord.funPhrase, currentWord.customAudioDataUrl);
      } else {
        soundEngine.playVoiceClip(`phrase_${currentWord.id}`, currentWord.funPhrase);
      }
      return;
    }

    setAlive(true);
    setPipMood('cheering');
    soundEngine.playCue(currentWord.soundCue);
    window.setTimeout(() => {
      if (currentWord.isCustom) {
        soundEngine.playVoiceClip(`word_${currentWord.id}`, currentWord.funPhrase, currentWord.customAudioDataUrl);
      } else {
        soundEngine.playClipSequence([
          { key: `word_${currentWord.id}`, fallback: currentWord.word },
          { key: `phrase_${currentWord.id}`, fallback: currentWord.funPhrase },
        ]);
      }
    }, 260);
    onEarnStar(currentWord);

    const nextStep = stepInRound + 1;
    setStepInRound(nextStep);

    if (autoShow) {
      window.setTimeout(() => {
        if (nextStep >= ROUND_SIZE) {
          setStepInRound(0);
          onRoundComplete(currentWord);
          setIndex((i) => (i + 1) % words.length);
        } else {
          setIndex((i) => (i + 1) % words.length);
        }
      }, 2700);
    }
  };

  const handleNextManual = () => {
    if (stepInRound >= ROUND_SIZE) {
      setStepInRound(0);
      onRoundComplete(currentWord);
    }
    setIndex((i) => (i + 1) % words.length);
  };

  return (
    <div className="game-panel">
      <div className="game-header-row">
        <button type="button" id="level1-back-btn" className="icon-pill-btn" onClick={onBack}>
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
          id="autoshow-toggle-btn"
          className="icon-pill-btn"
          onClick={() => setAutoShow((v) => !v)}
          style={{
            background: autoShow ? '#e6f9f6' : '#ffffff',
            color: autoShow ? '#0f766e' : 'var(--ink-secondary)',
          }}
        >
          📺 Show Mode: {autoShow ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="pip-host-row">
        <PipMascot mood={pipMood} size={102} onClick={() => introduceWord(currentWord)} />
        <div className="speech-bubble">
          <span>{alive ? currentWord.funPhrase : `Look! Tap "${currentWord.word}"!`}</span>
          <button
            type="button"
            id="level1-hear-btn"
            aria-label="Hear again"
            className="toy-btn toy-btn-sky"
            style={{ padding: '8px 14px', fontSize: '1.1rem', borderRadius: 16 }}
            onClick={() =>
              soundEngine.playVoiceClip(
                `word_${currentWord.id}`,
                currentWord.word,
                currentWord.isCustom ? currentWord.customAudioDataUrl : undefined
              )
            }
          >
            🔊
          </button>
        </div>
      </div>

      {/* Giant Visual-First Whole Word Show Card */}
      <button
        type="button"
        id="watch-tap-main-card"
        className={`show-stage-card ${alive ? 'anim-bounce' : ''}`}
        style={{
          background: currentWord.bgTint,
          border: `5px solid ${currentWord.color}`,
        }}
        onClick={handleCardTap}
      >
        <div className={`show-emoji-stage ${alive ? 'anim-dance' : ''}`} role="img" aria-label={currentWord.word}>
          {currentWord.emoji}
        </div>

        <div className="show-word-big">{currentWord.word}</div>

        {!alive ? (
          <div className="tap-invite-pill">👆 Tap to wake up {currentWord.word}!</div>
        ) : (
          <div
            className="tap-invite-pill"
            style={{ background: '#2ec4b6', color: '#ffffff', boxShadow: '0 5px 0 #1d9a8e' }}
          >
            ✨ {currentWord.actionLabel} ✨
          </div>
        )}
      </button>

      {!autoShow && alive && (
        <button type="button" id="level1-next-btn" className="toy-btn toy-btn-sunny" onClick={handleNextManual}>
          Next Word ➡
        </button>
      )}
    </div>
  );
};
