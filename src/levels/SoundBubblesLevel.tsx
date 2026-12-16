import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { PHONICS_ITEMS, type PhonicItem, PRAISE_PHRASES, type WordItem, CVC_WORDS } from '../data/curriculum';
import { PipMascot, type PipMood } from '../components/PipMascot';
import { soundEngine } from '../audio/soundEngine';

interface SoundBubblesLevelProps {
  phonicsOrder: 'uk' | 'az';
  choiceCount: 2 | 3;
  onEarnStar: (word?: WordItem) => void;
  onRoundComplete: (unlockedWord: WordItem) => void;
  onBack: () => void;
}

const ROUND_SIZE = 4;

export const SoundBubblesLevel: React.FC<SoundBubblesLevelProps> = ({
  phonicsOrder,
  choiceCount,
  onEarnStar,
  onRoundComplete,
  onBack,
}) => {
  const orderedPhonics = useMemo(() => {
    const copy = [...PHONICS_ITEMS];
    return phonicsOrder === 'uk'
      ? copy.sort((a, b) => a.ukOrder - b.ukOrder)
      : copy.sort((a, b) => a.letter.localeCompare(b.letter));
  }, [phonicsOrder]);

  const [targetIdx, setTargetIdx] = useState(0);
  const [stepInRound, setStepInRound] = useState(0);
  const [fadedLetters, setFadedLetters] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [popped, setPopped] = useState(false);
  const [pipMood, setPipMood] = useState<PipMood>('happy');

  const target = orderedPhonics[targetIdx % orderedPhonics.length];

  const bubbles = useMemo<PhonicItem[]>(() => {
    const others = orderedPhonics.filter((p) => p.letter !== target.letter);
    // Deterministic-friendly shuffle seeded by targetIdx
    const picked: PhonicItem[] = [target];
    let cursor = (targetIdx * 3 + 2) % others.length;
    while (picked.length < choiceCount && others.length > 0) {
      const candidate = others[cursor % others.length];
      if (!picked.some((p) => p.letter === candidate.letter)) {
        picked.push(candidate);
      }
      cursor += 5;
    }
    // Rotate order so target isn't always first
    const shift = targetIdx % picked.length;
    return [...picked.slice(shift), ...picked.slice(0, shift)];
  }, [orderedPhonics, target, targetIdx, choiceCount]);

  const askForSound = useCallback((item: PhonicItem) => {
    setPipMood('listening');
    soundEngine.playVoiceClip(
      `bubble_${item.letter}`,
      `Pop the ${item.spokenPhoneme} bubble! ${item.spokenPhoneme}, for ${item.anchorWord}!`
    );
  }, []);

  useEffect(() => {
    setFadedLetters([]);
    setShowHint(false);
    setPopped(false);
    const t = window.setTimeout(() => askForSound(target), 260);
    return () => window.clearTimeout(t);
  }, [target, askForSound]);

  const handleBubbleTap = (item: PhonicItem) => {
    if (popped) return;

    if (item.letter === target.letter) {
      setPopped(true);
      setPipMood('cheering');
      soundEngine.playPop();
      window.setTimeout(() => soundEngine.playSuccess(), 120);
      const praiseIdx = targetIdx % PRAISE_PHRASES.length;
      window.setTimeout(() => {
        soundEngine.playClipSequence([
          { key: `praise_${praiseIdx}`, fallback: PRAISE_PHRASES[praiseIdx] },
          { key: `phoneme_${item.letter}`, fallback: item.spokenPhoneme },
        ]);
      }, 240);

      const matchingWord = CVC_WORDS.find((w) => w.word === item.anchorWord) || CVC_WORDS[targetIdx % CVC_WORDS.length];
      onEarnStar(matchingWord);

      const nextStep = stepInRound + 1;
      setStepInRound(nextStep);

      window.setTimeout(() => {
        if (nextStep >= ROUND_SIZE) {
          setStepInRound(0);
          onRoundComplete(matchingWord);
        }
        setTargetIdx((i) => (i + 1) % orderedPhonics.length);
      }, 2100);
    } else {
      // Errorless gentle redirect: teach the tapped sound & softly glow the target!
      soundEngine.playGentleNudge();
      soundEngine.playClipSequence([
        { key: `phoneme_${item.letter}`, fallback: item.spokenPhoneme },
        { key: `bubble_${target.letter}`, fallback: `Pop the ${target.spokenPhoneme} bubble!` },
      ]);
      setFadedLetters((prev) => (prev.includes(item.letter) ? prev : [...prev, item.letter]));
      setShowHint(true);
    }
  };

  return (
    <div className="game-panel">
      <div className="game-header-row">
        <button type="button" id="level2-back-btn" className="icon-pill-btn" onClick={onBack}>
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
          id="level2-hear-btn"
          className="toy-btn toy-btn-sky"
          style={{ padding: '10px 18px', fontSize: '1.05rem' }}
          onClick={() => askForSound(target)}
        >
          🔊 Hear Sound
        </button>
      </div>

      <div className="pip-host-row">
        <PipMascot mood={pipMood} size={102} onClick={() => askForSound(target)} />
        <div className="speech-bubble">
          <span>
            Pop <strong style={{ color: target.color, fontSize: '1.3em' }}>"{target.soundText}"</strong> like{' '}
            {target.emoji} {target.anchorWord}!
          </span>
        </div>
      </div>

      <div className="bubble-sky">
        {bubbles.map((b, i) => {
          const isTarget = b.letter === target.letter;
          const isFaded = fadedLetters.includes(b.letter);
          const isPoppedTarget = popped && isTarget;

          return (
            <button
              key={b.letter}
              type="button"
              id={`bubble-${b.letter}`}
              className={`sound-bubble ${isFaded ? 'faded' : ''} ${showHint && isTarget ? 'hint-glow' : ''} ${
                isPoppedTarget ? 'anim-bounce' : ''
              }`}
              style={
                {
                  '--bubble-color': b.color,
                  animationDelay: `${i * 0.45}s`,
                  transform: isPoppedTarget ? 'scale(1.22)' : undefined,
                } as React.CSSProperties
              }
              onClick={() => handleBubbleTap(b)}
            >
              <span className="bubble-letter">{isPoppedTarget ? '✨' : b.letter}</span>
              <span className="bubble-anchor" role="img" aria-label={b.anchorWord}>
                {b.emoji}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
